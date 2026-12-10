"""Verify synthetic stacked modifier probes on RSTS V4A-12 MA2."""

import argparse
import hashlib
import json
from pathlib import Path
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
DOCS = HERE.parents[1] / 'docs'
ACCEPTED_PROBE_NAMES = {
    'PRIFOR', 'PRFORI', 'PRUNFR', 'PRFRUN', 'LTIFOR', 'LTFORI',
    'ORDINF', 'ORDOUT', 'EMPTRY', 'LETSTP',
}
REJECTED_PROBE_NAMES = {'BADIF', 'BADREV'}
# Hash the compact, sorted ASCII JSON mapping of group and name to submitted keys.
PROBE_KEYS_SHA256 = '71bb28ac3e217b1eec6fedb1e94bcbc190190f1b36c7252234428fbd2489689d'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    args = parser.parse_args()

    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    quote = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    reference = json.loads(
        (DOCS / 'rsts-v4a-ma2-stacked-modifiers-reference.json').read_text(encoding='ascii')
    )
    if (
        type(reference['schemaVersion']) is not int
        or reference['schemaVersion'] != 1
        or reference['system'] != build['bootIdentification']
        or reference['simulatorCommit'] != build['simulator']['commit']
        or reference['diskSha256'] != quote['reproducedDiskSha256']
    ):
        raise RuntimeError('Unexpected V4A stacked modifier reference provenance')

    accepted = reference['acceptedProbes']
    rejected = reference['rejectedProbes']
    manifest = {}
    for group, probes, expected_names in (
        ('acceptedProbes', accepted, ACCEPTED_PROBE_NAMES),
        ('rejectedProbes', rejected, REJECTED_PROBE_NAMES),
    ):
        names = [probe['name'] for probe in probes]
        if len(names) != len(expected_names) or set(names) != expected_names:
            raise RuntimeError(
                f'Unexpected stacked modifier probe names in {group}: '
                f'expected {sorted(expected_names)!r}, got {names!r}'
            )
        manifest[group] = {probe['name']: probe['keys'] for probe in probes}
    manifest_bytes = json.dumps(
        manifest, sort_keys=True, separators=(',', ':'), ensure_ascii=True
    ).encode('ascii')
    if hashlib.sha256(manifest_bytes).hexdigest() != PROBE_KEYS_SHA256:
        raise RuntimeError('Unexpected submitted keys for V4A stacked modifier probes')

    for probe in [*accepted, *rejected]:
        responses = probe['entryResponses']
        if not isinstance(responses, list) or any(
            not isinstance(response, dict)
            or type(response.get('afterRow')) is not int
            or not 1 <= response['afterRow'] <= len(probe['keys'])
            or not isinstance(response.get('text'), str)
            or not response['text']
            for response in responses
        ):
            raise RuntimeError(f'Invalid entry responses for {probe["name"]}')
    if (
        any(probe['entryResponses'] for probe in accepted)
        or any(not probe['entryResponses'] for probe in rejected)
    ):
        raise RuntimeError('Expected separate accepted and rejected stacked modifier probes')

    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    with args.disk.open('rb') as disk:
        media = disk.read(size + 1)
    disk_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or disk_hash != reference['diskSha256']:
        raise RuntimeError(
            f'Unexpected raw pre-REFRESH V4A RK05 image: {len(media)} bytes, {disk_hash}'
        )

    terminal = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    framing = runpy.run_path(str(HERE / 'capture-rsts-v4a-continuation.py'))
    with tempfile.TemporaryDirectory(prefix='rsts-v4a-stacked-modifiers-') as directory:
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
            for probe in [*accepted, *rejected]:
                framing['verify_probe'](console, probe, terminal['READY'])

    print(
        f'Verified {len(accepted)} accepted and {len(rejected)} rejected '
        f'stacked modifier probes on {reference["system"]}'
    )


if __name__ == '__main__':
    main()
