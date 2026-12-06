"""Capture synthetic ON dispatch probes on the pinned RSTS V04B-17 RK05 image."""

import argparse
import json
from os import environ
from pathlib import Path
import re
import runpy
import tempfile

import pexpect


HERE = Path(__file__).resolve().parent
REFERENCE = HERE.parents[1] / 'docs/rsts-ma2-dispatch-reference.json'
READY = 'Ready\r\n'
GOTO_TAIL = ['20 PRINT "FALL":END', '30 PRINT "FIRST":END', '40 PRINT "SECOND":END']
PROBES = {
    'GOTWO': ['10 ON 2 GOTO 30,40', *GOTO_TAIL],
    'FRAC': ['10 ON 1.9 GOTO 30,40', *GOTO_TAIL],
    'ZERO': ['10 ON 0 GOTO 30,40', *GOTO_TAIL],
    'HIGH': ['10 ON 3 GOTO 30,40', *GOTO_TAIL],
    'NEG': ['10 ON -.5 GOTO 30,40', *GOTO_TAIL],
    'CALL': [
        '10 ON 1+1 GOSUB 40,50:PRINT "TAIL"',
        '20 END', '40 PRINT "FIRST":RETURN', '50 PRINT "SECOND":RETURN',
    ],
    'CLLOW': [
        '10 ON 0 GOSUB 40,50:PRINT "TAIL"',
        '20 END', '40 PRINT "FIRST":RETURN', '50 PRINT "SECOND":RETURN',
    ],
    'UNSEL': ['10 ON 1 GOTO 30,99', *GOTO_TAIL[:2]],
}


def require_equal(actual, expected, context):
    if actual != expected:
        raise RuntimeError(f'{context}: expected {expected!r}, got {actual!r}')


def frame(console, name):
    console.expect_exact(READY)
    header = re.match(rf'{name} +\d{{2}}:\d{{2}} +12-Dec-72\r\n', console.before)
    if not header or not console.before.endswith('\r\n'):
        raise RuntimeError(f'Unexpected {name} monitor framing: {console.before!r}')
    return console.before[header.end():-2].replace('\r\n', '\n')


def main():
    parser = argparse.ArgumentParser(description=__doc__)
    parser.add_argument('--simulator', type=Path, required=True)
    parser.add_argument('--disk', type=Path, required=True)
    parser.add_argument('--output', type=Path, help='Write a new reference instead of verifying')
    args = parser.parse_args()

    archived = runpy.run_path(str(HERE / 'capture-nicoma-rsts.py'))
    shared = runpy.run_path(str(HERE / 'capture-fipfop-rsts.py'))
    disk_bytes = args.disk.read_bytes()
    disk_hash = archived['digest'](disk_bytes)
    require_equal(disk_hash, archived['DISK_SHA256'], 'V4B RK05 SHA-256')
    config = 'set xq disabled\nset xu disabled\n' + shared['BOOT']
    clean_env = {
        key: value for key, value in environ.items()
        if key not in {'HOME', 'HOMEPATH', 'HOMEDRIVE'}
    }

    probes = []
    with tempfile.TemporaryDirectory(prefix='dispatch-rsts-v4b-') as temporary:
        scratch = Path(temporary)
        (scratch / 'working.dsk').write_bytes(disk_bytes)
        (scratch / 'simh.ini').touch()
        (scratch / 'boot.ini').write_text(config, encoding='ascii')
        with pexpect.spawn(
            str(args.simulator.resolve()), ['boot.ini'], cwd=scratch, env=clean_env,
            encoding='ascii', timeout=25,
        ) as console:
            archived['boot'](console)
            for name, source in PROBES.items():
                shared['enter'](console, f'NEW {name}')
                console.expect_exact(READY)
                for line in source:
                    shared['enter'](console, line)
                    require_equal(console.before.strip(), '', f'{name} entry for {line}')
                shared['enter'](console, 'LIST')
                require_equal(frame(console, name), '\n'.join(source) + '\n', f'{name} LIST')
                shared['enter'](console, 'RUN')
                probes.append({'name': name, 'source': source, 'output': frame(console, name)})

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
        reference = json.loads(REFERENCE.read_text(encoding='ascii'))
        require_equal(observed, reference, 'Dispatch reference')
        print(f'Verified {len(probes)} dispatch probes on {archived["BUILD"]}')


if __name__ == '__main__':
    main()
