"""Verify authored DEF FN probes on the selected RSTS V4A-12 MA2 build."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'


def untyped_comparison_probes():
    reference = json.loads((DOCS / 'rsts-v4b-def-fn-reference.json').read_text(encoding='ascii'))
    if not reference['probes']:
        raise RuntimeError('Missing V04B comparison probes')
    return [
        {
            'name': f'NUM{index:02}',
            'keys': [line + '\r' for line in probe['source']],
            'entryResponses': [],
            # The V04B reference normalizes these ordinary numbered-row endings.
            'listing': probe['listing'].replace('\n', '\r\n'),
            'runs': [probe['output'].replace('\n', '\r\n')] * 2,
        }
        for index, probe in enumerate(reference['probes'], 1)
    ]


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    quote = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    reference = json.loads((DOCS / 'rsts-v4a-ma2-def-fn-reference.json').read_text(encoding='ascii'))
    if (
        reference['schemaVersion'] != 1
        or reference['system'] != build['bootIdentification']
        or reference['simulatorCommit'] != build['simulator']['commit']
        or reference['diskSha256'] != quote['reproducedDiskSha256']
        or not reference['probes']
    ):
        raise RuntimeError('Unexpected V4A DEF FN reference provenance')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(
            f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}'
        )

    probes = [*reference['probes'], *untyped_comparison_probes()]
    boot = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    verifier = runpy.run_path(str(HERE / 'capture-rsts-v4a-continuation.py'))
    with tempfile.TemporaryDirectory(prefix='rsts-v4a-def-fn-') as directory:
        scratch = Path(directory)
        # SIMH attempts to load simh.ini before the supplied boot file.
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(media)
        (scratch / 'boot.ini').write_text(boot['BOOT'], encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=20,
        ) as console:
            boot['boot'](console, build)
            for probe in probes:
                verifier['verify_probe'](console, probe, boot['READY'])

    print(f'Verified {len(probes)} DEF FN probes on {reference["system"]}')


if __name__ == '__main__':
    main()
