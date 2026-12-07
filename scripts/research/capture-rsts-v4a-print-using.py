"""Verify synthetic PRINT USING delimiter and branch probes on RSTS V4A-12 MA2."""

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
    quote = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    reference = json.loads(
        (DOCS / 'rsts-v4a-ma2-print-using-reference.json').read_text(encoding='ascii')
    )
    if (
        reference['schemaVersion'] != 1
        or reference['system'] != build['bootIdentification']
        or reference['simulatorCommit'] != build['simulator']['commit']
        or reference['diskSha256'] != quote['reproducedDiskSha256']
        or not reference['probes']
    ):
        raise RuntimeError('Unexpected V4A PRINT USING reference provenance')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}')

    terminal = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    framing = runpy.run_path(str(HERE / 'capture-rsts-v4a-continuation.py'))
    with tempfile.TemporaryDirectory(prefix='rsts-v4a-print-using-') as directory:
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
            for probe in reference['probes']:
                framing['verify_probe'](console, probe, terminal['READY'])

    count = len(reference['probes'])
    print(f'Verified {count} PRINT USING delimiter and branch probes on {reference["system"]}')


if __name__ == '__main__':
    main()
