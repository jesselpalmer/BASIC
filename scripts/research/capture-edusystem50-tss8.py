"""Replay synthetic BASIC probes on the pinned local TSS/8.24 sample kit."""

import argparse
from contextlib import contextmanager
import hashlib
from io import BytesIO
import json
from pathlib import Path
import re
import socket
import tempfile
import time
from zipfile import ZipFile

import pexpect


REFERENCE = Path(__file__).resolve().parents[2] / 'docs/edusystem50-tss8-reference.json'
READY = 'READY\r\n\r\n'


def require_media(data, artifact, name):
    if len(data) != artifact['bytes'] or hashlib.sha256(data).hexdigest() != artifact['sha256']:
        raise RuntimeError(f'Unexpected TSS/8 sample media for {name}')
    return data


def read_kit(kit_path, kit):
    with kit_path.open('rb') as source:
        archive = require_media(source.read(kit['bytes'] + 1), kit, kit_path.name)
    with ZipFile(BytesIO(archive)) as source:
        return tuple(
            require_media(source.read(name), kit['members'][name], name)
            for name in ('tss8_init.bin', 'tss8_rf.dsk')
        )


@contextmanager
def local_console(simulator, reference, bootstrap, disk):
    with socket.socket() as available:
        available.bind(('127.0.0.1', 0))
        port = available.getsockname()[1]

    with tempfile.TemporaryDirectory(prefix='basic-edusystem50-') as directory:
        scratch = Path(directory)
        (scratch / 'simh.ini').touch()
        (scratch / 'tss8_init.bin').write_bytes(bootstrap)
        (scratch / 'working.dsk').write_bytes(disk)
        commands = (
            'show version\nset cpu 32k\nset df disabled\nset rf enabled\n'
            'load tss8_init.bin\nattach rf working.dsk\n'
            f'attach ttix 127.0.0.1:{port}\nrun 24200\n'
        )
        (scratch / 'boot.ini').write_text(commands, encoding='ascii')
        with pexpect.spawn(
            str(simulator.resolve()), ['boot.ini'], cwd=scratch,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
            encoding='ascii', timeout=15,
        ) as console:
            commit = reference['simulator']['commit'][:8]
            console.expect(r'PDP-8 simulator [^\r\n]+simh git commit id: ' + re.escape(commit))
            console.expect_exact('no Ethernet')
            console.expect_exact(f'Listening on port 127.0.0.1:{port}\r\n')
            console.expect_exact('LOAD, DUMP, START, ETC? ')
            console.send('START\r')
            console.expect_exact('MONTH-DAY-YEAR: ')
            console.send('04:01:76\r')
            console.expect_exact('HR:MIN - ')
            console.send('12:00\r')
            console.send('\r')
            console.expect_exact('\r\n.')
            yield console


def login(console, system, command, account):
    console.send(command + '\r')
    prefix = f'{system}\x07  JOB 01  [{account}]  K00    '
    console.expect(re.escape(prefix) + r'\d{2}:\d{2}:\d{2}\r\n')
    console.expect_exact('\r\n.')


def guest_line(console, line):
    # The guest drops some characters sent in bursts. Pace and verify the echo.
    console.delaybeforesend = None
    for character in line + '\r':
        console.send(character)
        time.sleep(0.02)
    console.expect_exact(line + '\r\r\n')
    if console.before:
        raise RuntimeError(f'Unexpected preceding terminal output for {line!r}: {console.before!r}')


def capture_probe(console, probe):
    guest_line(console, 'NEW')
    console.expect_exact('NEW PROGRAM NAME--')
    guest_line(console, probe['name'])
    console.expect_exact(READY)
    for line in probe['source']:
        guest_line(console, line)
    guest_line(console, 'LIST')
    console.expect_exact(READY)
    listing = console.before

    runs = []
    for run in probe['runs']:
        guest_line(console, 'RUN')
        prompts = []
        for line in run['inputs']:
            if console.expect_exact(['? ', READY]) != 0:
                raise RuntimeError(f'{probe["name"]} completed before expected input {line!r}')
            prompts.append(console.before + console.after)
            guest_line(console, line)
        if console.expect_exact(['? ', READY]) != 1:
            raise RuntimeError(f'{probe["name"]} requested unexpected input: {console.before!r}')
        runs.append({**run, 'prompts': prompts, 'output': console.before})
    return {**probe, 'listing': listing, 'runs': runs}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--kit', type=Path, required=True)
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if reference['schemaVersion'] != 1 or reference['system'] != 'TSS/8.24' or not reference['probes']:
        raise RuntimeError('Unexpected EduSystem 50 reference provenance')
    bootstrap, disk = read_kit(args.kit, reference['kit'])

    # Both accounts are defaults published with this specific, hash-checked kit.
    # These sessions use distinct disposable disk copies.
    with local_console(args.simulator, reference, bootstrap, disk) as console:
        login(console, reference['system'], 'LOGIN 2 LXHE', '00,02')
        console.send('R CAT\r')
        console.expect_exact('R CAT\r\n')
        console.expect(r'\r\n(BASIC +\.SAV[^\r\n]+)\r\n')
        catalog = console.match.group(1)
        if catalog != reference['basicCatalogEntry']:
            raise RuntimeError(f'Unexpected TSS/8 BASIC catalog entry: {catalog!r}')

    with local_console(args.simulator, reference, bootstrap, disk) as console:
        login(console, reference['system'], 'LOGIN 1,10 WBCN', '01,10')
        console.send('R BASIC\r')
        console.expect_exact('R BASIC\r\n\r\nNEW OR OLD--')
        for probe in reference['probes']:
            observed = capture_probe(console, probe)
            for field in ['listing', 'runs']:
                if observed[field] != probe[field]:
                    raise RuntimeError(
                        f'{probe["name"]} {field} mismatch: expected {probe[field]!r}, '
                        f'got {observed[field]!r}',
                    )

    print(f'Verified {len(reference["probes"])} EduSystem 50 probes on {reference["system"]}')


if __name__ == '__main__':
    main()
