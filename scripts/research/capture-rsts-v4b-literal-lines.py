"""Capture authored PRINT literal and terminal line probes on RSTS V04B-17."""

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
REFERENCE = HERE.parents[1] / 'docs/rsts-v4b-literal-lines-reference.json'
READY = 'Ready\r\n'


def enter(console, keys):
    console.send(keys)
    # Both terminal keys echo CR LF. LIST distinguishes a continued row.
    console.expect_exact(keys[:-1] + '\r\n')
    return console.before


def read_frame(console, title):
    console.expect_exact(READY)
    header = re.match(rf'{title} +\d{{2}}:\d{{2}} +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n\r\n'):
        raise RuntimeError(f'Unexpected {title} monitor frame: {console.before!r}')
    return console.before[header.end():-2]


def capture(console, title, probe):
    response = enter(console, f'NEW {title}\r')
    console.expect_exact(READY)
    if response != '\n' or console.before != '\r\n':
        raise RuntimeError(f'Unexpected {title} NEW response: {response!r}, {console.before!r}')

    rows = probe['keys']
    responses = []
    for index, keys in enumerate([*rows, 'LIST\r']):
        response = enter(console, keys)
        if index == 0:
            if response != '\n':
                raise RuntimeError(f'Unexpected response before {title} source: {response!r}')
        elif response:
            responses.append({'afterRow': index, 'text': response})
    listing = read_frame(console, title)
    response = enter(console, 'RUN\r')
    if response != '\n':
        raise RuntimeError(f'Unexpected response before {title} RUN: {response!r}')
    return {
        'name': probe['name'],
        'keys': rows,
        'entryResponses': responses,
        'listing': listing,
        'output': read_frame(console, title),
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, help='Write the capture to a new file')
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if not reference['probes']:
        raise RuntimeError('Literal line reference has no probes')
    monitor = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    disk_bytes = args.disk.read_bytes()
    disk_hash = monitor['digest'](disk_bytes)
    if disk_hash != monitor['DISK_SHA256']:
        raise RuntimeError(f'Unexpected V04B RK05 SHA-256: {disk_hash}')

    boot = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))['BOOT']
    if boot.count('boot rk0\n') != 1:
        raise RuntimeError('Unexpected SIMH boot configuration')
    boot = boot.replace('boot rk0\n', 'set xq disabled\nset xu disabled\nboot rk0\n')

    # SIMH looks up simh.ini before the supplied boot file.
    clean_env = {
        key: value for key, value in environ.items()
        if key not in {'HOME', 'HOMEPATH', 'HOMEDRIVE'}
    }
    probes = []
    with tempfile.TemporaryDirectory(prefix='rsts-v4b-literal-lines-') as temporary:
        scratch = Path(temporary)
        (scratch / 'simh.ini').touch()
        (scratch / 'working.dsk').write_bytes(disk_bytes)
        (scratch / 'boot.ini').write_text(boot, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch, env=clean_env,
            encoding='ascii', timeout=25,
        ) as console:
            startup = StringIO()
            console.logfile_read = startup
            monitor['boot'](console)
            console.logfile_read = None
            commit = monitor['SIMULATOR'][:8]
            banner = rf'(?m)^PDP-11 simulator[^\r\n]*[ \t]simh git commit id: {commit}[ \t]*\r?$'
            if not re.search(banner, startup.getvalue()):
                raise RuntimeError(f'Expected a clean SIMH build reporting commit {commit}')
            console.expect_exact('\r\n')
            for index, probe in enumerate(reference['probes'], 1):
                probes.append(capture(console, f'LIT{index:02}', probe))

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
        for key in ('schemaVersion', 'system', 'simulatorCommit', 'diskSha256'):
            if observed[key] != reference[key]:
                raise RuntimeError(f'Literal line reference provenance differs at {key}')
        for actual, expected in zip(probes, reference['probes']):
            for key, value in actual.items():
                if value != expected[key]:
                    raise RuntimeError(
                        f"{actual['name']} {key}: expected {expected[key]!r}, got {value!r}"
                    )
        print(f'Verified {len(probes)} literal line probes on {observed["system"]}')


if __name__ == '__main__':
    main()
