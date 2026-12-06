"""Capture conditional assignment behavior on archived RSTS BASIC-PLUS."""

import argparse
import json
from os import environ
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


PROBES = {
    'NUM': [
        '10 A=4',
        '20 LET A=6 IF A=4',
        '30 A=9 IF A=4',
        '40 PRINT A',
        '50 END',
    ],
    'TEXT': [
        '10 A$="OPEN"',
        '20 A$="CLOSED" IF A$<>"DONE"',
        '30 A$="WRONG" IF A$="OPEN"',
        '40 PRINT A$',
        '50 END',
    ],
    'COLON': [
        '10 GOTO 30',
        '20 END',
        '30A=3IF1=0:B=5',
        '40 PRINT A;B',
        '50 END',
    ],
    'LAZY': [
        '10 DIM A(2)',
        '20 A(1)=7',
        '30 A(-1)=A(9) IF 1=0',
        '40 PRINT A(1)',
        '50 END',
    ],
}


def capture(simulator, disk_bytes, terminal, monitor):
    enter, ready = terminal['enter'], terminal['READY']
    # SIMH loads simh.ini before the specified boot script.
    clean_env = {
        key: value for key, value in environ.items()
        if key not in {'HOME', 'HOMEPATH', 'HOMEDRIVE'}
    }
    cases = []
    with tempfile.TemporaryDirectory(prefix='ma2-assignment-if-') as scratch:
        path = Path(scratch)
        (path / 'working.dsk').write_bytes(disk_bytes)
        boot = 'set xq disabled\nset xu disabled\n' + terminal['BOOT']
        (path / 'simh.ini').touch()
        (path / 'boot.ini').write_text(boot, encoding='ascii')
        console = pexpect.spawn(
            str(simulator.resolve()), ['boot.ini'], cwd=scratch, env=clean_env,
            encoding='ascii', timeout=20,
        )
        try:
            monitor['boot'](console)
            for name, source in PROBES.items():
                enter(console, 'NEW ' + name)
                console.expect_exact(ready)
                for line in source:
                    enter(console, line)
                    if console.before.strip():
                        raise RuntimeError(f'{name} rejected {line!r}: {console.before!r}')
                enter(console, 'RUN')
                console.expect(re.compile(name + r' +[^\r\n]*\r\n'))
                console.expect_exact(ready)
                output = console.before.replace('\r\n', '\n')
                # Drop the blank line before the monitor's Ready prompt.
                if not output.endswith('\n\n'):
                    raise RuntimeError(f'{name} missing monitor separator: {output!r}')
                cases.append({'name': name, 'source': source, 'output': output[:-1]})
        finally:
            console.close(force=True)
    return cases


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', required=True, type=Path)
    parser.add_argument('--v4b-disk', required=True, type=Path)
    parser.add_argument('--output', required=True, type=Path)
    args = parser.parse_args()
    directory = Path(__file__).resolve().parent
    terminal = runpy.run_path(str(directory / 'capture-fipfop-rsts.py'))
    monitor = runpy.run_path(str(directory / 'capture-nicoma-rsts.py'))
    disk_bytes = args.v4b_disk.read_bytes()
    disk_sha256 = monitor['digest'](disk_bytes)
    if disk_sha256 != monitor['DISK_SHA256']:
        raise RuntimeError(f'Unexpected V4B RK05 SHA-256: {disk_sha256}')
    cases = capture(args.simulator, disk_bytes, terminal, monitor)
    with args.output.open('x', encoding='ascii') as output:
        output.write(json.dumps({
            'simulatorCommit': monitor['SIMULATOR'],
            'system': monitor['BUILD'],
            'diskSha256': disk_sha256,
            'probes': cases,
        }, indent=2) + '\n')


if __name__ == '__main__':
    main()
