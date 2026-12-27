"""Replay the pinned MATHD drill on archived EDU30.SV."""

import argparse
import json
import runpy
from pathlib import Path


SOURCE_SHA256 = '0bd1003eeffa08a8d6dd35ef125de3e067611bcbee9c913c593f80e7217efe9e'


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--tape', type=Path, required=True)
    parser.add_argument('--output', type=Path, required=True)
    args = parser.parse_args()
    if not __debug__:
        parser.error('the pinned replay requires Python assertions')
    shared = runpy.run_path(str(Path(__file__).with_name('capture-edusystem30.py')))
    tape = args.tape.resolve()
    assert shared['digest'](tape.read_bytes()) == shared['TAPE_SHA256']
    fixture = Path(__file__).resolve().parents[1] / 'package/fixtures/classic/mathd.bas'
    raw = fixture.read_bytes()
    assert shared['digest'](raw) == SOURCE_SHA256

    with shared['edu30'](args.simulator.resolve(), tape) as console:
        evidence = shared['capture_mathd'](console, raw.decode('ascii'))
    args.output.write_text(json.dumps(evidence, indent=2) + '\n', encoding='ascii')


if __name__ == '__main__':
    main()
