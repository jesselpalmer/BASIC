"""Replay SYNONM on archived RSTS BASIC-PLUS."""
import argparse
import json
from pathlib import Path
import re
import runpy
import shutil
import tempfile

import pexpect

FIXTURES = Path(__file__).resolve().parents[1] / 'package/fixtures/classic'
PINNED_SHA256 = '81e0671eda626980ff0e80f59cb81d82426c46ffac1bbcd60e7cce6a6da1747e'
V4B_DISK_SHA256 = '653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f'


def capture_pinned(console, enter, ready, source, groups):
    prompt_prefix = '     WHAT IS A SYNONYM OF '
    prompt_suffix = '? '
    opening_lines = []
    for line in source:
        number, statement = line.split(' ', 1)
        if 70 <= int(number) <= 145:
            opening_lines.extend(re.findall(r'(?:^|:)PRINT(?: "([^"]*)")?(?=:|$)', statement))
    opening = '\n'.join(opening_lines) + '\n\n\n'
    praise_line = next(line for line in source if line.startswith('20 '))
    praises = re.findall(r'R\$\(\d+\)="([^"]+)"', praise_line)
    ending = '\n\nSYNONYM DRILL COMPLETED.\nSTOP at line 420 \n\n'
    chunks = []
    turns = []

    def read_response(answer=None, *, finished=False):
        if answer is not None:
            turns.append({'prompt': '', 'answer': answer})
            enter(console, answer)
            assert not console.before, repr(console.before)
        console.expect_exact([prompt_suffix, ready])
        assert console.after == (ready if finished else prompt_suffix), repr(console.before)
        response = console.before.replace('\r\n', '\n')
        chunks.append(response + ('' if finished else prompt_suffix))
        return response

    def prompt_word(response, prefix):
        match = re.fullmatch(re.escape(prefix + prompt_prefix) + r'([A-Z]+)', response)
        assert match and match[1] in groups, repr(response)
        return match[1]

    next_word = prompt_word(read_response(), opening)
    prompt = prompt_prefix + next_word
    response = read_response('NOTAWORD')
    assert response == '     TRY AGAIN.\n' + prompt, repr(response)
    hints = {f'**** A SYNONYM OF {next_word} IS {synonym}.\n\n{prompt}' for synonym in groups[next_word]}
    for _ in range(2):
        response = read_response('HELP')
        assert response in hints, repr(response)
        hints.remove(response)

    completed_words = []
    for index in range(10):
        word = next_word
        assert word not in completed_words, word
        finished = index == 9
        response = read_response(groups[word][0], finished=finished)
        if finished:
            assert response in {praise + ending for praise in praises}, repr(response)
        else:
            praise, _, next_prompt = response.partition('\n')
            assert praise in praises, repr(response)
            next_word = prompt_word(next_prompt, '\n\n')
        completed_words.append(word)
    return {'completedWords': completed_words, 'turns': turns, 'output': ''.join(chunks)[:-1]}


def capture(console, boot, shared, source, *, pinned=False):
    boot(console)
    enter, ready = shared['enter'], shared['READY']
    enter(console, 'NEW SYNONM')
    console.expect_exact(ready)
    for line in source:
        enter(console, line)
        assert not console.before.strip(), repr(console.before)
    enter(console, 'LIST')
    console.expect_exact(ready)
    title = re.search(r'SYNONM +[^\r\n]*\r\n', console.before)
    assert title
    expected = ''.join('\r\n'.join(line[i:i+72] for i in range(0, len(line), 72)) + '\r\n' for line in source)
    assert console.before[title.end():] == expected + '\r\n', repr(console.before[title.end():])
    enter(console, 'RUN')
    console.expect(r'SYNONM +[^\r\n]*\r\n')
    groups = {}
    for line in source:
        if re.match(r'5[1-9]0 DATA|600 DATA', line):
            words = re.findall(r'"([^"]*)"', line)
            groups[words[0]] = words[1:]
    if pinned:
        return capture_pinned(console, enter, ready, source, groups)

    console.expect_exact('? ')
    chunks = [console.before + console.after]
    turns = []
    while True:
        output = ''.join(chunks)
        word = re.findall(r'WHAT IS A SYNONYM OF ([A-Z]+)', output)[-1]
        answer = 'NOTAWORD' if len(turns) == 0 else 'HELP' if len(turns) in (1, 2) else groups[word][0]
        turns.append({'prompt': '', 'answer': answer})
        enter(console, answer)
        match = console.expect_exact(['? ', ready])
        chunks.append(console.before + (console.after if match == 0 else ''))
        if match == 1:
            break
        assert len(turns) < 30
    output = ''.join(chunks).replace('\r\n', '\n')
    assert 'TRY AGAIN.' in output and output.count('**** A SYNONYM') == 2
    assert 'SYNONYM DRILL COMPLETED.' in output
    # The reviewed/adapted oracle excludes the monitor's STOP notice.
    output = re.sub(r'STOP at line 420 *\n', '', output)
    return {'turns': turns, 'output': output[:-1]}


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    mode = parser.add_mutually_exclusive_group(required=True)
    mode.add_argument('--v4a-disk', type=Path)
    mode.add_argument('--pinned-v4b', action='store_true')
    parser.add_argument('--v4b-disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if args.pinned_v4b and not __debug__:
        parser.error('the pinned replay requires Python assertions')
    directory = Path(__file__).resolve().parent
    v4b = runpy.run_path(str(directory / 'capture-nicoma-rsts.py'))
    shared = runpy.run_path(str(directory / 'capture-fipfop-rsts.py'))
    digest = v4b['digest']
    assert digest(args.v4b_disk.read_bytes()) == V4B_DISK_SHA256
    raw = (FIXTURES / 'synonm.bas').read_bytes()
    reviewed = (FIXTURES / 'synonm-mar75-text.bas').read_bytes()
    portable = (FIXTURES / 'synonm-ma2.bas').read_bytes()
    assert digest(raw) == PINNED_SHA256

    def replay(disk, boot, source, *, pinned=False):
        text = source.decode('ascii')
        if not pinned:
            # The existing reviewed/adapted comparison uses the default stream.
            text = text.replace('RANDOMIZE:', '')
        lines = text.splitlines()
        with tempfile.TemporaryDirectory(prefix='synonm-rsts-') as temporary:
            path = Path(temporary)
            working_disk = path / 'working.dsk'
            shutil.copyfile(disk, working_disk)
            if pinned and digest(working_disk.read_bytes()) != V4B_DISK_SHA256:
                raise ValueError('the working RSTS V04B-17 disk does not match the pinned checksum')
            (path / 'boot.ini').write_text(shared['BOOT'], encoding='ascii')
            console = pexpect.spawn(str(args.simulator.resolve()), ['boot.ini'], cwd=path, encoding='ascii', timeout=25)
            try:
                return capture(console, boot, shared, lines, pinned=pinned)
            finally:
                console.close(force=True)

    if args.pinned_v4b:
        captured = replay(args.v4b_disk, v4b['boot'], raw, pinned=True)
        args.output.write_text(json.dumps({
            'simulatorCommit': v4b['SIMULATOR'],
            'system': v4b['BUILD'],
            'v4bDiskSha256': V4B_DISK_SHA256,
            'pinnedFixtureSha256': PINNED_SHA256,
            **captured,
        }, indent=2) + '\n', encoding='ascii')
        return

    v4a = runpy.run_path(str(directory / 'capture-life2-rsts.py'))
    captured = replay(args.v4a_disk, v4a['boot'], reviewed)
    for disk, boot, source in ((args.v4a_disk, v4a['boot'], portable),
                               (args.v4b_disk, v4b['boot'], reviewed),
                               (args.v4b_disk, v4b['boot'], portable)):
        assert replay(disk, boot, source) == captured
    args.output.write_text(json.dumps({
        'simulatorCommit': v4a['SIMH_COMMIT'], 'systems': [v4a['BUILD'], v4b['BUILD']],
        'v4aDiskSha256': digest(args.v4a_disk.read_bytes()), 'v4bDiskSha256': V4B_DISK_SHA256,
        'pinnedFixtureSha256': PINNED_SHA256, 'reviewedFixtureSha256': digest(reviewed),
        'portableFixtureSha256': digest(portable), **captured,
    }, indent=2) + '\n', encoding='ascii')


if __name__ == '__main__':
    main()
