"""Verify synthetic terminal continuation probes on RSTS V4A-12 MA2."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'


def enter(console, keys):
    console.send(keys)
    # RETURN and LINE FEED both echo CR LF before the next row.
    console.expect_exact(keys[:-1] + '\r\n')
    return console.before


def read_frame(console, name, ready):
    console.expect_exact(ready)
    header = re.match(rf'{re.escape(name)} +\d{{2}}:\d{{2}} [AP]M +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n\r\n'):
        raise RuntimeError(f'Unexpected {name} monitor frame: {console.before!r}')
    return console.before[header.end():-2]


def verify_probe(console, probe, ready):
    name = probe['name']
    prefix = enter(console, f'NEW {name}\r')
    console.expect_exact(ready)
    if prefix != '\n' or console.before != '\r\n':
        raise RuntimeError(f'Unexpected {name} NEW framing: {prefix!r}, {console.before!r}')

    entries = []
    for index, keys in enumerate([*probe['keys'], 'LIST\r']):
        response = enter(console, keys)
        if index == 0:
            if response != '\n':
                raise RuntimeError(f'Unexpected response before {name} source: {response!r}')
        elif response:
            entries.append({'afterRow': index, 'text': response})

    listing = read_frame(console, name, ready)
    runs = []
    for _ in range(2):
        response = enter(console, 'RUN\r')
        if response != '\n':
            raise RuntimeError(f'Unexpected response before {name} RUN: {response!r}')
        runs.append(read_frame(console, name, ready))

    for field, actual in [('entryResponses', entries), ('listing', listing), ('runs', runs)]:
        if actual != probe[field]:
            raise RuntimeError(f'{name} {field}: expected {probe[field]!r}, got {actual!r}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    boot_helper = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    quote = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    reference = json.loads(
        (DOCS / 'rsts-v4a-ma2-continuation-reference.json').read_text(encoding='ascii')
    )
    if (
        reference['schemaVersion'] != 1
        or reference['system'] != build['bootIdentification']
        or reference['simulatorCommit'] != build['simulator']['commit']
        or reference['diskSha256'] != quote['reproducedDiskSha256']
        or not reference['probes']
    ):
        raise RuntimeError('Unexpected V4A terminal continuation reference provenance')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(
            f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}'
        )

    with tempfile.TemporaryDirectory(prefix='rsts-v4a-continuation-') as directory:
        scratch = Path(directory)
        # SIMH attempts to load simh.ini before the supplied boot file.
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(boot_helper['BOOT'], encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=20,
        ) as console:
            boot_helper['boot'](console, build)
            for probe in reference['probes']:
                verify_probe(console, probe, boot_helper['READY'])

    print(
        f'Verified {len(reference["probes"])} terminal continuation probes on {reference["system"]}'
    )


if __name__ == '__main__':
    main()
