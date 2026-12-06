"""Replay authored MAT INPUT terminal probes on the pinned RSTS V04B-17 disk."""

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
REFERENCE = HERE.parents[1] / 'docs/rsts-v4b-mat-input-reference.json'
READY = 'Ready\r\n'
PROMPT = '? '


def require_equal(actual, expected, context):
    if actual != expected:
        raise RuntimeError(f'{context}: expected {expected!r}, got {actual!r}')


def enter(console, line):
    console.send(line + '\r')
    console.expect_exact(line + '\r\n')
    # Ready can leave an extra LF ahead of the following command echo.
    if console.before not in ('', '\n'):
        raise RuntimeError(f'Unexpected response before {line!r}: {console.before!r}')


def read_title(console, title):
    console.expect(rf'{title} +\d{{2}}:\d{{2}} +12-Dec-72\r\n')
    require_equal(console.before, '', f'{title} response before monitor title')


def read_frame_end(console, title):
    console.expect_exact(READY)
    if not console.before.endswith('\r\n'):
        raise RuntimeError(f'Unexpected {title} response before Ready: {console.before!r}')
    return console.before[:-2]


def capture(console, title, probe):
    enter(console, f'NEW {title}')
    console.expect_exact(READY)
    require_equal(console.before, '\r\n', f'{title} NEW')
    for line in probe['source']:
        enter(console, line)
    enter(console, 'LIST')
    read_title(console, title)
    listing = read_frame_end(console, title)
    require_equal(listing, ''.join(line + '\r\n' for line in probe['source']), f'{title} LIST')

    enter(console, 'RUN')
    read_title(console, title)
    transcript = []
    for keys in probe['keys']:
        console.expect_exact(PROMPT)
        require_equal(console.before, '', f'{title} response before input prompt')
        console.send(keys)
        # Both Return and the Line Feed key echo CR LF.
        echo = keys[:-1] + '\r\n'
        console.expect_exact(echo)
        require_equal(console.before, '', f'{title} response before {keys!r} echo')
        transcript.extend((PROMPT, console.after))
    transcript.append(read_frame_end(console, title))
    return {
        'name': probe['name'],
        'source': probe['source'],
        'keys': probe['keys'],
        'terminal': ''.join(transcript),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, help='Write the capture to a new file')
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if not reference['probes']:
        raise RuntimeError('MAT INPUT reference has no probes')
    monitor = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    disk_bytes = args.disk.read_bytes()
    disk_hash = monitor['digest'](disk_bytes)
    require_equal(disk_hash, monitor['DISK_SHA256'], 'V4B RK05 SHA-256')

    boot = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))['BOOT']
    require_equal(boot.count('boot rk0\n'), 1, 'SIMH boot configuration')
    boot = boot.replace('boot rk0\n', 'set xq disabled\nset xu disabled\nboot rk0\n')
    # SIMH looks up simh.ini before the supplied boot file.
    clean_env = {
        key: value for key, value in environ.items()
        if key not in {'HOME', 'HOMEPATH', 'HOMEDRIVE'}
    }

    probes = []
    with tempfile.TemporaryDirectory(prefix='rsts-v4b-mat-input-') as temporary:
        scratch = Path(temporary)
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(disk_bytes)
        (scratch / 'boot.ini').write_text(boot, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch, env=clean_env,
            encoding='ascii', timeout=15,
        ) as console:
            startup = StringIO()
            console.logfile_read = startup
            monitor['boot'](console)
            console.logfile_read = None
            commit = monitor['SIMULATOR'][:8]
            banner = rf'(?m)^PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit}[ \t]*\r?$'
            if not re.search(banner, startup.getvalue()):
                raise RuntimeError(f'Expected a SIMH banner reporting commit {commit}')
            console.expect_exact('\r\n')
            for index, probe in enumerate(reference['probes'], 1):
                probes.append(capture(console, f'MIN{index:02}', probe))

    observed = {
        'schemaVersion': 1,
        'system': monitor['BUILD'],
        'simulatorCommit': monitor['SIMULATOR'],
        'diskSha256': disk_hash,
        'probes': probes,
    }
    if args.output:
        with args.output.open('x', encoding='ascii') as output:
            json.dump(observed, output, indent=2)
            output.write('\n')
    else:
        require_equal(
            {key: value for key, value in observed.items() if key != 'probes'},
            {key: value for key, value in reference.items() if key != 'probes'},
            'MAT INPUT reference provenance',
        )
        for actual, expected in zip(probes, reference['probes']):
            require_equal(actual, expected, actual['name'])
        print(f'Verified {len(probes)} MAT INPUT probes on {observed["system"]}')


if __name__ == '__main__':
    main()
