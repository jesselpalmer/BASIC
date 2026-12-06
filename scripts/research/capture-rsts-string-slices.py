"""Capture authored string slices on pinned RSTS V4A-12 MA2 and V04B-17 media."""

import argparse
import hashlib
from io import StringIO
import json
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'
REFERENCE = DOCS / 'rsts-string-slices-reference.json'
READY = 'Ready\r\n'
V4A_BOOT = (
    'set cpu 11/05\nset cpu 64k\nset clk 60hz\nset rk enabled\n'
    'attach rk0 working.dsk\nboot rk0\n'
)
SIMH_GUARDS = (
    'set xq disabled\nset xqb disabled\nset xu disabled\nset xub disabled\n'
    'show version\n'
)


def configure(revision):
    if revision == 'v4a':
        build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
        historical_boot = runpy.run_path(str(HERE / 'capture-life2-rsts.py'))
        return (
            build['bootIdentification'],
            build['simulator']['commit'],
            historical_boot['boot'],
            V4A_BOOT,
            'fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4',
        )
    monitor = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    v4b_boot = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))['BOOT']
    return monitor['BUILD'], monitor['SIMULATOR'], monitor['boot'], v4b_boot, monitor['DISK_SHA256']


def read_frame(console, name, clock_suffix):
    console.expect_exact(READY)
    header = re.match(rf'{name} +\d{{2}}:\d{{2}}{clock_suffix} +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n\r\n'):
        raise RuntimeError(f'Unexpected {name} monitor framing: {console.before!r}')
    return console.before[header.end():-2].replace('\r\n', '\n')


def capture(console, enter, clock_suffix, probe):
    name, source = probe['name'], probe['source']
    enter(console, f'NEW {name}')
    console.expect_exact(READY)
    if console.before != '\r\n':
        raise RuntimeError(f'Unexpected {name} NEW response: {console.before!r}')

    entry_diagnostics = {}
    listing_lines = []
    for line in source:
        enter(console, line)
        number, _ = line.split(' ', 1)
        if number in probe['entryDiagnostics']:
            console.expect_exact(READY)
            diagnostic = re.fullmatch(r'([^\r\n]+)\r\n\r\n', console.before)
            if not diagnostic:
                raise RuntimeError(f'Unexpected {name} entry response: {console.before!r}')
            entry_diagnostics[number] = diagnostic[1]
            console.expect_exact('\n')
            if console.before:
                raise RuntimeError(f'Unexpected {name} entry separator: {console.before!r}')
            line = '?' + line
        listing_lines.append(line + '\n')

    enter(console, 'LIST')
    listing = read_frame(console, name, clock_suffix)
    if listing != ''.join(listing_lines):
        raise RuntimeError(f'{name} LIST differs from the submitted source: {listing!r}')
    enter(console, 'RUN')
    return {
        'name': name, 'source': source, 'entryDiagnostics': entry_diagnostics,
        'listing': listing, 'output': read_frame(console, name, clock_suffix),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--system', required=True, choices=('v4a', 'v4b'))
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, help='Write the capture to a new file')
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if not reference['probes']:
        raise RuntimeError('String-slice reference has no probes')
    identity, commit, boot, config, expected_hash = configure(args.system)
    expected = reference['systems'][args.system]
    if (
        identity != expected['system']
        or commit != reference['simulatorCommit']
        or expected['diskSha256'] != expected_hash
        or reference['schemaVersion'] != 1
    ):
        raise RuntimeError('Unexpected string-slice reference provenance')
    size = 2494464
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != expected_hash:
        raise RuntimeError(f'Unexpected {args.system} RK05 image: {len(media)} bytes, {disk_hash}')

    enter = runpy.run_path(str(HERE / 'capture-rsts-v4b-separators.py'))['enter']
    clock_suffix = ' [AP]M' if args.system == 'v4a' else ''
    with tempfile.TemporaryDirectory(prefix='rsts-string-slices-') as directory:
        scratch = Path(directory)
        # SIMH attempts to load simh.ini before the supplied boot file.
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(SIMH_GUARDS + config, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=25,
        ) as console:
            startup = StringIO()
            console.logfile_read = startup
            boot(console)
            console.expect_exact('\r\n')
            console.logfile_read = None
            boot_output = startup.getvalue()
            patterns = (
                rf'^PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit[:8]}[ \t]*\r$',
                r'^[ \t]*no Ethernet[ \t]*\r$',
                rf'^{re.escape(identity)}[ \t]*\r$',
            )
            for pattern in patterns:
                if not re.search(pattern, boot_output, re.MULTILINE):
                    raise RuntimeError(f'Unexpected SIMH or RSTS boot output for {pattern}: {boot_output!r}')
            probes = [
                capture(console, enter, clock_suffix, probe) for probe in reference['probes']
            ]

    observed = {
        'schemaVersion': 1, 'system': identity, 'simulatorCommit': commit,
        'diskSha256': disk_hash, 'probes': probes,
    }
    if args.output:
        with args.output.open('x', encoding='ascii') as output:
            json.dump(observed, output, indent=2)
            output.write('\n')
    else:
        for actual, probe in zip(probes, reference['probes']):
            for field in ('entryDiagnostics', 'listing', 'output'):
                if actual[field] != probe[field]:
                    raise RuntimeError(
                        f"{actual['name']} {field}: expected {probe[field]!r}, got {actual[field]!r}"
                    )
        print(f'Verified {len(probes)} string-slice probes on {identity} ({disk_hash})')


if __name__ == '__main__':
    main()
