"""Verify synthetic quote probes on the selected RSTS V4A-12 MA2 build."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import tempfile

import pexpect


DOCS = Path(__file__).resolve().parents[2] / 'docs'
READY = 'Ready\r\n'
BOOT = '''SET CPU 11/05
SET CPU 64K
SET CLK 60HZ
SET XQ DISABLED
SET XQB DISABLED
SET XU DISABLED
SET XUB DISABLED
SHOW VERSION
SET RK ENABLED
ATTACH RK0 working.dsk
BOOT RK0
'''


def reply(console, prompt, answer):
    console.expect_exact(prompt)
    console.send(answer + '\r')


def boot(console, build):
    commit = re.escape(build['simulator']['commit'][:8])
    console.expect(r'(?m)^PDP-11 simulator[^\r\n]*\r\n')
    if not re.fullmatch(
        rf'PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit}[ \t]*\r\n',
        console.after,
    ):
        raise RuntimeError(f'Expected a clean SIMH build reporting commit {commit}')
    console.expect(r'(?m)^[ \t]*no Ethernet[ \t]*\r\n')
    identity = rf'(?m)^{re.escape(build["bootIdentification"])}\r\n'
    console.expect(identity)
    for prompt, answer in [
        ('OPTION? ', 'REFRESH'),
        ('SURE? ', 'YES'),
        ('DD-MON-YY? ', '12-DEC-72'),
        ('HH:MM? ', '12:34'),
        ('CRASH.SYS(Y OR N), OVER.SYS(O), ERRM.SYS(E) FILES WANTED? ', 'Y'),
        ('PACK SERIAL ID, CLUSTER SIZE? ', 'V4AMA2,1'),
        ('MANAGER PASSWORD, MFD CLUSTER? ', 'MNGR,1'),
        ('LIBRARY PASSWORD, UFD CLUSTER? ', 'LIBR,4'),
        ('BAD BLOCK FILE? ', 'IGNORE'),
    ]:
        reply(console, prompt, answer)
    console.expect_exact('IGNORE\r\n')
    # REFRESH waits for clock interrupts at the documented startup step.
    console.expect(pexpect.TIMEOUT, timeout=0.75)
    console.sendcontrol('e')
    reply(console, 'sim> ', 'DEPOSIT CLK CSR 100')
    reply(console, 'sim> ', 'CONTINUE')
    console.expect(identity)
    for prompt, answer in [
        ('OPTION? ', 'START'),
        ('DD-MON-YY? ', '12-DEC-72'),
        ('HH:MM? ', '12:34'),
        ('ENABLE CRASH DUMP? ', 'N'),
    ]:
        reply(console, prompt, answer)
    console.expect_exact("CAN'T FIND FILE OR ACCOUNT")
    console.expect_exact(READY)


def enter(console, line):
    console.send(line + '\r')
    console.expect_exact(line + '\r\n')
    if console.before not in ('', '\n'):
        raise RuntimeError(f'Unexpected output before echo of {line!r}: {console.before!r}')


def frame(console, name):
    console.expect_exact(READY)
    header = re.match(rf'{name} +\d{{2}}:\d{{2}} [AP]M +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n\r\n'):
        raise RuntimeError(f'Unexpected {name} response framing: {console.before!r}')
    return console.before[header.end():-2].replace('\r\n', '\n')


def verify_probe(console, probe):
    name, source = probe['name'], probe['source']
    enter(console, f'NEW {name}')
    console.expect_exact(READY)
    if console.before != '\r\n':
        raise RuntimeError(f'Unexpected {name} NEW response: {console.before!r}')
    for line in source:
        enter(console, line)
    enter(console, 'LIST')
    listing = frame(console, name)
    if listing != '\n'.join(source) + '\n':
        raise RuntimeError(f'{name} LIST differs from submitted source: {listing!r}')
    for _ in range(2):
        enter(console, 'RUN')
        output = frame(console, name)
        if output != probe['output']:
            raise RuntimeError(f'{name} RUN differs from reference: {output!r}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    reference = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    if (build['bootIdentification'], build['simulator']['commit']) != (
        reference['system'], reference['simulatorCommit']
    ):
        raise RuntimeError('Unexpected V4A build provenance')
    reconstruction = build['reconstruction']
    size = reconstruction['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash not in {
        reconstruction['rawUnrefreshedDiskSha256'], reference['reproducedDiskSha256']
    }:
        raise RuntimeError(f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}')

    with tempfile.TemporaryDirectory(prefix='rsts-v4a-quotes-') as directory:
        scratch = Path(directory)
        # SIMH attempts to load simh.ini before the supplied boot file.
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(BOOT, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=20,
        ) as console:
            boot(console, build)
            for probe in reference['probes']:
                verify_probe(console, probe)

    print(f'Verified {len(reference["probes"])} quote probes on {reference["system"]}')


if __name__ == '__main__':
    main()
