"""Verify synthetic indexed numeric INPUT probes on RSTS V4A-12 MA2."""

import argparse
import hashlib
import json
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


SCRIPTS = Path(__file__).resolve().parent
DOCS = SCRIPTS.parents[1] / 'docs'


def verify_probe(console, probe, enter, ready):
    name = probe['name']
    header = rf'{re.escape(name)} +\d{{2}}:\d{{2}} [AP]M +12-Dec-72\r\n'
    enter(console, f'NEW {name}')
    console.expect_exact(ready)
    if console.before != '\r\n':
        raise RuntimeError(f'{name} NEW framing differs: {console.before!r}')
    for line in probe['source']:
        enter(console, line)
    enter(console, 'LIST')
    console.expect(header)
    if console.before:
        raise RuntimeError(f'{name} unexpected text before LIST header: {console.before!r}')
    console.expect_exact(ready)
    if console.before != probe['listing']:
        raise RuntimeError(f'{name} LIST differs: {console.before!r}')

    runs = []
    for _ in range(2):
        enter(console, 'RUN')
        console.expect(header)
        if console.before:
            raise RuntimeError(f'{name} unexpected text before RUN header: {console.before!r}')
        chunks = []
        for answer in probe['answers']:
            if console.expect_exact(['? ', ready]) != 0:
                raise RuntimeError(f'{name} ended before response {answer!r}: {console.before!r}')
            chunks.append(console.before + console.after)
            enter(console, answer)
        if console.expect_exact([ready, '? ']) != 0:
            raise RuntimeError(f'{name} requested an extra response: {console.before!r}')
        chunks.append(console.before)
        runs.append(chunks)
    if runs != probe['runs']:
        raise RuntimeError(f'{name} RUN differs: expected {probe["runs"]!r}, got {runs!r}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    terminal = runpy.run_path(str(SCRIPTS / 'capture-rsts-v4a-quotes.py'))
    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    quote = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    reference = json.loads(
        (DOCS / 'rsts-v4a-ma2-indexed-input-reference.json').read_text(encoding='ascii')
    )
    if (
        reference['schemaVersion'] != 1
        or reference['system'] != build['bootIdentification']
        or reference['simulatorCommit'] != build['simulator']['commit']
        or reference['diskSha256'] != quote['reproducedDiskSha256']
        or not reference['probes']
    ):
        raise RuntimeError('Unexpected V4A indexed INPUT provenance')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(
            f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}'
        )

    with tempfile.TemporaryDirectory(prefix='rsts-v4a-indexed-input-') as directory:
        scratch = Path(directory)
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(terminal['BOOT'], encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=20,
        ) as console:
            terminal['boot'](console, build)
            for probe in reference['probes']:
                verify_probe(console, probe, terminal['enter'], terminal['READY'])

    print(f'Verified {len(reference["probes"])} indexed INPUT probes on {reference["system"]}')


if __name__ == '__main__':
    main()
