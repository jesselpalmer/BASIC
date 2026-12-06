"""Verify authored SQR probes on the selected RSTS V4A-12 MA2 build."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    reference = json.loads((DOCS / 'rsts-v4a-ma2-sqr-reference.json').read_text(encoding='ascii'))
    v4b = json.loads((DOCS / 'rsts-v4b-sqr-reference.json').read_text(encoding='ascii'))
    if (build['bootIdentification'], build['simulator']['commit']) != (
        reference['system'], reference['simulatorCommit']
    ):
        raise RuntimeError('Unexpected V4A build provenance')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}')

    probes, authored_probes = reference['probes'], v4b['probes']
    if not probes or len(probes) != len(authored_probes):
        raise RuntimeError('V4A and V04B probe counts differ or are empty')

    programs = []
    for index, (probe, authored) in enumerate(zip(probes, authored_probes), 1):
        source = authored['source']
        listing = ('\n'.join(source) + '\n').encode('ascii')
        listing_hash = hashlib.sha256(listing).hexdigest()
        if probe['name'] != authored['name'] or listing_hash != probe['listingSha256']:
            raise RuntimeError(f"Source differs for {probe['name']}")
        if probe['output'] != authored['output']:
            raise RuntimeError(f"V4A and V04B reference output differs for {probe['name']}")
        programs.append({'name': f'SQR{index:02}', 'source': source, 'output': probe['output']})

    terminal = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    with tempfile.TemporaryDirectory(prefix='rsts-v4a-sqr-') as directory:
        scratch = Path(directory)
        # SIMH attempts to load simh.ini before the supplied boot file.
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(terminal['BOOT'], encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=20,
        ) as console:
            terminal['boot'](console, build)
            for probe in programs:
                terminal['verify_probe'](console, probe)

    print(f'Verified {len(programs)} SQR probes on {reference["system"]}')


if __name__ == '__main__':
    main()
