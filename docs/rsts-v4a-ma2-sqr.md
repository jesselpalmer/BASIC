# `SQR` on the selected RSTS V4A-12 MA2 build

The selected two-word software MA2 build, `RSTS V4A-12 V4A12MA2`, ran all five
[programs authored for V04B-17](rsts-v4b-sqr-reference.json) without source
changes. Every LIST matched the submitted lines. Two RUNs per program agreed,
and all five complete RUN bodies matched the archived V04B-17 results byte
for byte after removing the monitor header and footer and normalizing CRLF to
LF. The [V4A reference](rsts-v4a-ma2-sqr-reference.json) records those RUN
bodies, including terminal spacing, and hashes each LIST body with LF line
endings and a final newline.

## Printed values and conversion bytes

The four-byte `CVTF$` strings matched for the calibration values, zero, and all
five exact squares. For the three neighboring nonsquares, PRINT displayed
each input as `2` and each root as `1.41421`. The result words are reconstructed
from the conversion strings using the same calibrated ordering as V04B.
[V04B word ordering and exact squares](rsts-v4b-sqr.md#printed-results-and-stored-words)

| Exact input | Input words     | Result words    |
| ----------- | --------------- | --------------- |
| `2 - 2^-23` | `040377 177777` | `040265 002363` |
| `2`         | `040400 000000` | `040265 002363` |
| `2 + 2^-22` | `040400 000001` | `040265 002364` |

## Negative arguments

- Without a handler, `SQR(-4.)` printed `IMAGINARY SQUARE ROOTS at line 20` and
  assigned 2 (`040400 000000`). `1.+SQR(-4.)` printed the same diagnostic for
  line 50 and assigned 3 (`040500 000000`). The final `AFTER` marker printed.
- With `ON ERROR GOTO 100` installed, the addition at line 40 transferred to
  the handler with `ERR=54`, `ERL=40`, and the pre-assignment value 7.
  `RESUME 60` skipped line 50 and printed 7 (`040740 000000`). The complete
  output contained neither the default diagnostic nor the `FELL THROUGH` marker.

These observations cover the three tested nonsquares, six zero and
exact-square results, and the two caller contexts for the same negative
radicand. Accuracy across the full input range and other handler paths
remain untested.

## Selected interpreter behavior

The selected interpreter evaluates `SQR(X)` on the stored MA2 operand and
rounds the result to the nearest 24-bit significand. An integer square root and
an exact squared-midpoint comparison determine the rounding. The six recorded
zero and exact-square results and the three adjacent nonsquares match both
archive fixtures at stored word precision. The remaining rounding tests check
the interpreter's results against exact mathematical bounds.

A negative argument produces numeric event 54 with the square root of the
magnitude as its internal continuation value. The selected program runner
reports `MA2_NUMERIC_EVENT` at the function name and stops before committing the
failing assignment. The archive continued with the replacement value by default
and transferred control to an installed handler. `ON ERROR` and `RESUME` are
outside the selected interpreter's supported statement set.

## Replay

Use the raw pre-REFRESH RK05 image identified by the reference and the SIMH
revision pinned in the [V4A build record](rsts-v4a-build.json). Run the
verifier with Python 3 and `pexpect` 4.9.0.

```sh
python3 scripts/research/capture-rsts-v4a-sqr.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw.dsk
```

The replay uses the [verified V4A reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)
and the quote runner's boot procedure. It hash-checks the raw disk, boots a
private copy with an isolated SIMH configuration, verifies the SIMH revision
and RSTS identification, and compares each LIST and both RUN bodies.
REFRESH used the documented manual clock enable. BASIC ran in the initial
context reached after START reported the missing INIT program.
[Build and startup limitations](rsts-v4a-build.md#boot-and-startup-limitations)
