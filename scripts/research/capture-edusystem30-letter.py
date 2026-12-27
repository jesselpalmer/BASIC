"""Capture three LETTER wins on stock EDU30.SV using the pinned and reviewed listings."""

import argparse
import json
import runpy
from pathlib import Path


PINNED_SHA256 = 'cd8b98f301030f3dacde48a8315861befcd113fe8cfe9bcaf318b35db1015568'
CORPUS_COMMIT = '45f75052be3f436f2e575f58d4aa611484268227'
LOW = 'TOO LOW. TRY A HIGHER LETTER.'
HIGH = 'TOO HIGH. TRY A LOWER LETTER.'
ROUNDS = [('@AZD', [LOW, LOW, HIGH]), ('AAAAAW', [LOW] * 5), ('[M', [HIGH])]
RESTART = "LET'S PLAY AGAIN....."
NEW_ROUND = 'OK, I HAVE A LETTER.  START GUESSING.'
SLOW_WIN = "BUT IT SHOULDN'T TAKE MORE THAN 5 GUESSES!"
OPENING = (
    'LETTER GUESSING GAME\n\n'
    "I'LL THINK OF A LETTER OF THE ALPHABET, A TO Z.\n"
    "TRY TO GUESS MY LETTER AND I'LL GIVE YOU CLUES\n"
    "AS TO HOW CLOSE YOU'RE GETTING TO MY LETTER.\n\n"
    f'{NEW_ROUND}\n\n'
)


def verify_rounds(gameplay, prompt, *, guess_suffix, quick_win):
    *responses, tail = gameplay.split(prompt)
    assert not tail, repr(tail)
    assert len(responses) == sum(len(guesses) for guesses, _ in ROUNDS), repr(gameplay)

    rounds, offset = [], 0
    for guesses, clues in ROUNDS:
        count = len(guesses)
        round_responses = responses[offset:offset + count]
        assert round_responses[:-1] == [f'\n{clue}\n\n' for clue in clues], round_responses
        win = round_responses[-1]
        reward = f'{quick_win}\n' + '\x07' * 15 if count <= 5 else f'{SLOW_WIN}\n'
        assert win == (
            f'\n\nYOU GOT IT IN {count} {guess_suffix}\n{reward}\n'
            f'{RESTART}\n\n{NEW_ROUND}\n\n'
        ), repr(win)
        rounds.append({'keys': guesses, 'winningLetter': guesses[-1], 'guesses': count,
                       'bells': win.count('\x07')})
        offset += count
    return rounds


def capture(simulator, tape, fixture, sha256, shared, *, reviewed):
    digest = shared['digest']
    source = fixture.read_bytes()
    assert digest(source) == sha256, fixture
    with shared['edu30'](simulator, tape, space_parity=True) as console:
        shared['start_letter_run'](console, source.decode('ascii'))
        transcript = shared['capture_letter_guesses'](console, ''.join(keys for keys, _ in ROUNDS))
        # The BASIC character input treats Ctrl-C as another guess. Stop SIMH instead.
        console.sendcontrol('e')
        console.expect_exact('sim> ')

    prompt = shared['LETTER_PROMPT']
    opening, first_prompt, gameplay = transcript.partition(prompt)
    assert first_prompt and opening == OPENING, f'unexpected LETTER opening: {opening!r}'

    guess_suffix = 'GUESSES!!' if reviewed else 'GUESSES!!!'
    quick_win = 'GOOD JOB  !!!!' if reviewed else 'GOOD JOB !!!!'
    rounds = verify_rounds(gameplay, prompt, guess_suffix=guess_suffix, quick_win=quick_win)
    return {
        'fixtureSha256': sha256,
        'rounds': rounds,
        'waitingAtRound': len(rounds) + 1,
        'outputSha256': digest(transcript.encode('ascii')),
        'transcript': transcript,
    }


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--tape', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if not __debug__:
        parser.error('the LETTER capture requires Python assertions to be enabled')

    shared = runpy.run_path(str(Path(__file__).with_name('capture-edusystem30.py')))
    simulator, tape = args.simulator.resolve(), args.tape.resolve()
    assert shared['digest'](tape.read_bytes()) == shared['TAPE_SHA256']
    root = Path(__file__).resolve().parents[2]
    pinned = capture(simulator, tape, root / 'scripts/package/fixtures/classic/letter.bas',
                     PINNED_SHA256, shared, reviewed=False)
    reviewed = capture(simulator, tape, root / shared['LETTER_FIXTURE'],
                       shared['LETTER_FIXTURE_SHA256'], shared, reviewed=True)
    assert pinned['transcript'].replace('GUESSES!!!', 'GUESSES!!').replace(
        'GOOD JOB !!!!', 'GOOD JOB  !!!!'
    ) == reviewed['transcript']

    evidence = {
        'simulatorCommit': shared['SIMULATOR'],
        'tapeSha256': shared['TAPE_SHA256'],
        'corpusCommit': CORPUS_COMMIT,
        'terminalInput': {'bits': 7, 'parity': 'space'},
        'clockWordOctal': format(shared['LETTER_CLOCK_WORD'], '04o'),
        'pinned': pinned,
        'reviewed': reviewed,
    }
    args.output.write_text(json.dumps(evidence, indent=2) + '\n', encoding='ascii')


if __name__ == '__main__':
    main()
