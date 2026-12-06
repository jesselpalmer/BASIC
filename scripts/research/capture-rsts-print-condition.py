"""Capture authored PRINT IF and PRINT UNLESS probes on pinned RSTS disks."""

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
REFERENCE = DOCS / 'rsts-print-condition-reference.json'
READY = 'Ready\r\n'


def capture_probe(console, probe, enter, frame):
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
    enter(console, 'RUN')
    first = frame(console, name)
    enter(console, 'RUN')
    second = frame(console, name)
    if second != first:
        raise RuntimeError(f'{name} RUNs differ: {first!r} and {second!r}')
    return first


def capture(simulator, media, boot_commands, start, enter, frame, probes):
    with tempfile.TemporaryDirectory(prefix='rsts-print-condition-') as directory:
        scratch = Path(directory)
        # SIMH looks for simh.ini before it loads the requested command file.
        (scratch / 'simh.ini').touch()
        (scratch / 'boot.ini').write_text(boot_commands, encoding='ascii')
        (scratch / 'working.dsk').write_bytes(media)
        with pexpect.spawn(
            str(simulator), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=25,
        ) as console:
            start(console)
            return [capture_probe(console, probe, enter, frame) for probe in probes]


def read_disk(path, size, expected_hash, system):
    with path.open('rb') as disk:
        media = disk.read(size + 1)
    actual_hash = hashlib.sha256(media).hexdigest()
    if len(media) != size or actual_hash != expected_hash:
        raise RuntimeError(f'Unexpected {system} raw RK05 image: {len(media)} bytes, {actual_hash}')
    return media


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--v4a-disk', type=Path, required=True)
    parser.add_argument('--v4b-disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, help='Write both captures to a new file')
    args = parser.parse_args()

    build = json.loads((DOCS / 'rsts-v4a-build.json').read_text(encoding='ascii'))
    v4a_pin = json.loads((DOCS / 'rsts-v4a-ma2-quote-reference.json').read_text(encoding='ascii'))
    v4a = runpy.run_path(str(HERE / 'capture-rsts-v4a-quotes.py'))
    v4b = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    v4b_frames = runpy.run_path(str(HERE / 'capture-rsts-v4b-separators.py'))
    v4b_commands = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))['BOOT']
    commit = build['simulator']['commit']
    if commit != v4b['SIMULATOR'] or commit != v4a_pin['simulatorCommit']:
        raise RuntimeError('Expected the same pinned SIMH revision for both disks')
    if build['bootIdentification'] != v4a_pin['system']:
        raise RuntimeError('Unexpected V4A build identity')
    systems = {
        'v4a': {'system': build['bootIdentification'], 'diskSha256': v4a_pin['reproducedDiskSha256']},
        'v4b': {'system': v4b['BUILD'], 'diskSha256': v4b['DISK_SHA256']},
    }
    size = build['reconstruction']['rawUnrefreshedDiskBytes']
    media = {
        key: read_disk(path, size, systems[key]['diskSha256'], systems[key]['system'])
        for key, path in [('v4a', args.v4a_disk), ('v4b', args.v4b_disk)]
    }

    def start_v4b(console):
        startup = StringIO()
        console.logfile_read = startup
        v4b['boot'](console)
        console.expect_exact('\r\n')
        console.logfile_read = None
        banner = rf'^PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit[:8]}[ \t]*\r$'
        for expected in [banner, r'^[ \t]*no Ethernet[ \t]*\r$', rf'^{re.escape(v4b["BUILD"])}\r$']:
            if not re.search(expected, startup.getvalue(), re.MULTILINE):
                raise RuntimeError(f'Unexpected V4B startup, missing pattern {expected!r}')

    v4b_commands = (
        'set xq disabled\nset xqb disabled\nset xu disabled\nset xub disabled\n'
        'show version\n' + v4b_commands
    )
    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    probes = reference['probes']
    if not probes:
        raise RuntimeError('PRINT condition reference has no probes')
    simulator = args.simulator.resolve(strict=True)
    v4a_outputs = capture(
        simulator, media['v4a'], v4a['BOOT'], lambda console: v4a['boot'](console, build),
        v4a['enter'], v4a['frame'], probes,
    )
    v4b_outputs = capture(
        simulator, media['v4b'], v4b_commands, start_v4b,
        v4b_frames['enter'], v4b_frames['read_frame'], probes,
    )
    observed = {
        'schemaVersion': 1,
        'simulatorCommit': commit,
        'systems': systems,
        'probes': [
            {'name': probe['name'], 'source': probe['source'], 'outputs': {'v4a': a, 'v4b': b}}
            for probe, a, b in zip(probes, v4a_outputs, v4b_outputs)
        ],
    }
    if args.output:
        with args.output.open('x', encoding='ascii') as output:
            json.dump(observed, output, indent=2)
            output.write('\n')
    else:
        for key in ('schemaVersion', 'simulatorCommit', 'systems'):
            if observed[key] != reference[key]:
                raise RuntimeError(f'PRINT condition reference provenance differs at {key}')
        for actual, expected in zip(observed['probes'], probes):
            if actual != expected:
                raise RuntimeError(
                    f"{actual['name']}: expected {expected['outputs']!r}, got {actual['outputs']!r}"
                )
        print(f'Verified {len(probes)} PRINT condition probes on both RSTS installations')


if __name__ == '__main__':
    main()
