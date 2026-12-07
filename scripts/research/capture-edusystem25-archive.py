"""Replay authored input probes on the pinned EDU25F DECtape."""

import argparse
from contextlib import contextmanager
import hashlib
import json
from pathlib import Path
import re
import socket
import tempfile
import time

import pexpect


REFERENCE = Path(__file__).resolve().parents[2] / 'docs/edusystem25-archive-reference.json'
READY = 'READY\r\n'


def read_media(path, artifact):
    with path.open('rb') as source:
        data = source.read(artifact['bytes'] + 1)
    if len(data) != artifact['bytes'] or hashlib.sha256(data).hexdigest() != artifact['sha256']:
        raise RuntimeError('Unexpected EduSystem 25 DECtape')
    return data


def send_line(console, line):
    # Pace the emulated teletype and require the exact echo for each line.
    for character in line + '\r':
        console.send(character)
        time.sleep(0.10)
    console.expect_exact(line + '\r\n')
    if console.before:
        raise RuntimeError(f'Unexpected terminal output before echo of {line!r}: {console.before!r}')


@contextmanager
def boot(simulator, reference, tape):
    with socket.socket() as available:
        available.bind(('127.0.0.1', 0))
        port = available.getsockname()[1]

    with tempfile.TemporaryDirectory(prefix='basic-edu25-') as folder:
        scratch = Path(folder)
        (scratch / 'simh.ini').touch()
        (scratch / 'working.tu55').write_bytes(tape)
        commands = (
            'show version\nset cpu 32k\nset dt enabled\n'
            f'attach ttix 127.0.0.1:{port}\nattach dt0 working.tu55\nboot dt0\n'
        )
        (scratch / 'boot.ini').write_text(commands, encoding='ascii')
        with pexpect.spawn(
            str(simulator.resolve()), ['boot.ini'], cwd=scratch, encoding='ascii', timeout=15,
            env={'PATH': '/usr/bin:/bin', 'TERM': 'dumb', 'LC_ALL': 'C'},
        ) as console:
            console.delaybeforesend = None
            commit = reference['simulator']['commit'][:8]
            console.expect(r'PDP-8 simulator [^\r\n]+simh git commit id: ' + re.escape(commit))
            console.expect_exact('no Ethernet')
            console.expect_exact(f'Listening on port 127.0.0.1:{port}\r\n')
            console.expect_exact('DT0: 12b format, buffering file in memory\r\n')
            console.expect_exact('\r\n.')
            send_line(console, 'R EDU25F')
            console.expect_exact('\r\n' + reference['system'] + '\r\n')
            for prompt, answer in reference['startup']:
                console.expect_exact(prompt)
                # Configuration takes a single keystroke without Return.
                console.send(answer)
                console.expect_exact(answer + '\r\n')
                if console.before:
                    raise RuntimeError(f'Unexpected startup output for {prompt!r}: {console.before!r}')
            console.expect_exact('\r\nEND OF DIALOGUE\r\n\r\n' + READY)
            yield console


def replay(console, probe):
    for line in probe['source']:
        send_line(console, line)
    send_line(console, 'LIST')
    console.expect_exact(READY)
    if console.before != probe['listing']:
        raise RuntimeError(f'{probe["name"]} LIST mismatch: {console.before!r}')

    for run in probe['runs']:
        send_line(console, 'RUN')
        for entry in run['inputs']:
            if console.expect_exact(['? ', READY]) != 0:
                raise RuntimeError(f'{probe["name"]} completed before input {entry["line"]!r}')
            prompt = console.before + console.after
            if prompt != entry['prompt']:
                raise RuntimeError(f'{probe["name"]} prompt mismatch: {prompt!r}')
            send_line(console, entry['line'])
        console.expect_exact(READY)
        if console.before != run['output']:
            raise RuntimeError(f'{probe["name"]} RUN mismatch: {console.before!r}')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--tape', type=Path, required=True)
    args = parser.parse_args()

    reference = json.loads(REFERENCE.read_text(encoding='ascii'))
    if reference['schemaVersion'] != 1 or reference['system'] != 'EDUSYSTEM 25-F BASIC':
        raise RuntimeError('Unexpected EduSystem 25 reference provenance')
    tape = read_media(args.tape, reference['tape'])
    for probe in reference['probes']:
        with boot(args.simulator, reference, tape) as console:
            replay(console, probe)
    print(f'Verified {len(reference["probes"])} probes on {reference["system"]}')


if __name__ == '__main__':
    main()
