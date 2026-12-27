"""Replay the exact pinned TRAP listing on archived EDU30.SV."""

import argparse
import json
import re
import runpy
from pathlib import Path


SOURCE_SHA256 = 'a7b881e91d474194732766ee4f6bc42ba6d6af76d8e4fb122fd2a1f9a1380b23'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--tape', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if not __debug__:
        parser.error('Run Python without optimization (-O or PYTHONOPTIMIZE).')

    shared = runpy.run_path(str(Path(__file__).with_name('capture-edusystem30.py')))
    tape = args.tape.resolve()
    digest = shared['digest']
    assert digest(tape.read_bytes()) == shared['TAPE_SHA256']
    fixture = Path(__file__).resolve().parents[1] / 'package/fixtures/classic/trap.bas'
    source = fixture.read_bytes()
    assert digest(source) == SOURCE_SHA256
    answers = shared['TRAP_ANSWERS']

    with shared['edu30'](args.simulator.resolve(), tape) as console:
        output = shared['capture_numeric_input_run'](
            console, source.decode('ascii').splitlines(), answers
        )

    assert output.startswith('WANT INSTRUCTIONS (1 FOR YES)?')
    assert 'GUESS # 1 ??BAD DATA-RETYPE FROM ERROR.\n?YOU HAVE TRAPPED MY NUMBER.' in output
    assert 'MY NUMBER IS SMALLER THAN YOUR TRAP NUMBERS.' in output
    assert 'MY NUMBER IS LARGER THAN YOUR TRAP NUMBERS.' in output
    assert re.findall(r'GUESS # (\d+) ', output) == list('123412345611')
    rounds = re.findall(r"YOU GOT IT!!!|SORRY\. THAT'S 6 GUESSES\. NUMBER WAS 27 ", output)
    assert rounds == ['YOU GOT IT!!!', "SORRY. THAT'S 6 GUESSES. NUMBER WAS 27 ", 'YOU GOT IT!!!']
    assert output.count('TRY AGAIN.') == 3

    evidence = {
        'simulatorCommit': shared['SIMULATOR'],
        'tapeSha256': shared['TAPE_SHA256'],
        'fixtureSha256': SOURCE_SHA256,
        'answers': answers,
        'roundOutcomes': [outcome.rstrip() for outcome in rounds],
        'outputSha256': digest(output.encode('ascii')),
    }
    args.output.write_text(json.dumps(evidence, indent=2) + '\n', encoding='ascii')


if __name__ == '__main__':
    main()
