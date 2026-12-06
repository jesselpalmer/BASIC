"""Capture authored DEF FN probes on the pinned RSTS V04B-17 RK05 image."""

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
REFERENCE = HERE.parents[1] / 'docs/rsts-v4b-def-fn-reference.json'


def capture(console, terminal, title, probe):
    enter = terminal['enter']
    read_frame = terminal['read_frame']
    enter(console, f'NEW {title}')
    console.expect_exact(terminal['READY'])
    if console.before != '\r\n':
        raise RuntimeError(f'Unexpected {title} NEW response: {console.before!r}')

    source = probe['source']
    for line in source:
        enter(console, line)
    enter(console, 'LIST')
    listing = read_frame(console, title)
    if listing != '\n'.join(source) + '\n':
        raise RuntimeError(f'{title} LIST differs from the submitted source: {listing!r}')
    enter(console, 'RUN')
    return {
        'name': probe['name'],
        'source': source,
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
        raise RuntimeError('DEF FN reference has no probes')
    terminal = runpy.run_path(str(HERE / 'capture-rsts-v4b-separators.py'))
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
    with tempfile.TemporaryDirectory(prefix='rsts-v4b-def-fn-') as temporary:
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
                probes.append(capture(console, terminal, f'FUN{index:02}', probe))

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
                raise RuntimeError(f'DEF FN reference provenance differs at {key}')
        for actual, expected in zip(probes, reference['probes']):
            if actual != expected:
                raise RuntimeError(
                    f"{actual['name']}: expected {expected!r}, got {actual!r}"
                )
        print(f'Verified {len(probes)} DEF FN probes on {observed["system"]}')


if __name__ == '__main__':
    main()
