"""Capture authored MAT probes on the pinned RSTS V04B-17 RK05 image."""

import argparse
from io import StringIO
import json
from os import environ
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
REFERENCE = HERE.parents[1] / 'docs/rsts-v4b-matrix-reference.json'
READY = 'Ready\r\n'


def require_equal(actual, expected, context):
    if actual != expected:
        raise RuntimeError(f'{context}: expected {expected!r}, got {actual!r}')


def enter(console, line):
    console.send(line + '\r')
    console.expect_exact(line + '\r\n')
    # The monitor's Ready response can leave one extra LF before the echo.
    if console.before not in ('', '\n'):
        raise RuntimeError(f'Unexpected response before {line!r}: {console.before!r}')


def frame(console, name):
    console.expect_exact(READY)
    header = re.match(rf'{name} +\d{{2}}:\d{{2}} +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n'):
        raise RuntimeError(f'Unexpected {name} monitor framing: {console.before!r}')
    return console.before[header.end():-2].replace('\r\n', '\n')


def capture(console, name, source):
    enter(console, f'NEW {name}')
    console.expect_exact(READY)
    for line in source:
        enter(console, line)
    enter(console, 'LIST')
    require_equal(frame(console, name), '\n'.join(source) + '\n', f'{name} LIST')
    enter(console, 'RUN')
    return frame(console, name)


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    parser.add_argument(
        '--output', type=Path, help='Write a new capture instead of verifying the reference'
    )
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if not reference['probes']:
        raise RuntimeError('Matrix reference has no probes')
    archived = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    disk_bytes = args.disk.read_bytes()
    disk_hash = archived['digest'](disk_bytes)
    require_equal(disk_hash, archived['DISK_SHA256'], 'V4B RK05 SHA-256')

    config = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))['BOOT']
    require_equal(config.count('boot rk0\n'), 1, 'SIMH boot configuration')
    config = config.replace('boot rk0\n', 'set xq disabled\nset xu disabled\nboot rk0\n')
    # SIMH reads simh.ini before the supplied command file. Ignore host startup
    # settings and stop its fallback search in the private working directory.
    clean_env = {
        key: value for key, value in environ.items()
        if key not in {'HOME', 'HOMEPATH', 'HOMEDRIVE'}
    }

    probes = []
    with tempfile.TemporaryDirectory(prefix='matrix-rsts-v4b-') as temporary:
        scratch = Path(temporary)
        (scratch / 'working.dsk').write_bytes(disk_bytes)
        (scratch / 'simh.ini').touch()
        (scratch / 'boot.ini').write_text(config, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch, env=clean_env,
            encoding='ascii', timeout=25,
        ) as console:
            startup = StringIO()
            console.logfile_read = startup
            archived['boot'](console)
            console.logfile_read = None
            commit = archived['SIMULATOR'][:8]
            banner = rf'(?m)^PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit}[ \t]*\r?$'
            system = rf'(?m)^{re.escape(archived["BUILD"])}[ \t]*\r?$'
            boot_output = startup.getvalue()
            if not re.search(banner, boot_output):
                raise RuntimeError(f'Expected a clean SIMH build reporting commit {commit}')
            if not re.search(system, boot_output):
                raise RuntimeError(f'Expected the exact RSTS boot identity: {archived["BUILD"]}')
            console.expect_exact('\r\n')
            for index, probe in enumerate(reference['probes'], 1):
                name = f'MAT{index:02}'
                output = capture(console, name, probe['source'])
                probes.append({'name': probe['name'], 'source': probe['source'], 'output': output})

    observed = {
        'schemaVersion': 1,
        'system': archived['BUILD'],
        'simulatorCommit': archived['SIMULATOR'],
        'diskSha256': disk_hash,
        'probes': probes,
    }
    if args.output:
        with args.output.open('x', encoding='ascii') as output:
            output.write(json.dumps(observed, indent=2) + '\n')
    else:
        require_equal(
            {key: value for key, value in observed.items() if key != 'probes'},
            {key: value for key, value in reference.items() if key != 'probes'},
            'Reference provenance',
        )
        for actual, expected in zip(probes, reference['probes']):
            require_equal(actual, expected, actual['name'])
        print(f'Verified {len(probes)} matrix probes on {archived["BUILD"]}')


if __name__ == '__main__':
    main()
