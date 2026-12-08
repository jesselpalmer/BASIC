# Exponentiation on archived RSTS V4A-12 MA2

Twenty authored BASIC-PLUS programs ran on the reconstructed `RSTS V4A-12
V4A12MA2` image. The reference preserves source keystrokes, entry responses,
LIST output, and two identical RUN bodies from each program.
[Terminal reference](rsts-v4a-ma2-power-reference.json) ·
[V4A build](rsts-v4a-build.md) ·
[Numeric compatibility #123](https://github.com/jesselpalmer/BASIC/issues/123)

## Spelling and grouping

| Probe    | Archived observation                                                                                                                                                                   |
| -------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SPELL`  | `2^3`, `2**3`, `2* *3`, `2*  *3` and `2 ^  3` each print 8. LIST preserves the operator spellings and spaces.                                                                          |
| `BADPOW` | Entering `2^^3` reports `ILLEGAL EXPRESSION`. LIST marks the row with `?`. RUN prints the preceding marker, then ends with `ILLEGAL STATEMENT` at that row.                            |
| `ASSOC`  | `2^3^2` and `2^(3^2)` print 512. `(2^3)^2` prints 64. Power binds before multiplication and addition. `-2^2`, `(-2)^2` and `-(2^2)` print -4, 4 and -4. `2^-2` and `2^(-2)` print .25. |
| `MIXOP`  | `2**3**2`, `2**3^2` and `2^3**2` also print 512. `2**-2`, `-2**2` and `(-2)**2` print .25, -4 and 4.                                                                                   |

## Operand kinds and numeric results

| Probe            | Archived observation                                                                                                                                                                                                |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `KINDS`, `WCAST` | `2%^15%` prints and stores -32768. `32767%^2%` prints 1 and `(32767%+1%)^2%` prints 0. Dividing `(2%^3%)` by a subsequent bare 3 prints 2. Dividing `(2^3)` by 3 prints 2.66667.                                    |
| `WNEG`           | Word powers with negative exponents returned zero for the tested bases 0, 1, -1 and 2. The program reaches the next statement with `ERR=0` and `ERL=0`. `0%^0%` prints 1. `(-2%)^3%` and `(-2%)^2%` print -8 and 4. |
| `PROMOT`         | `2%^(-3)` prints 0. Each of `2%^(-3.)`, `2.^(-3%)` and `2^(-3%)` prints .125. The same distinction holds with assigned word and floating scalars. `(2^3%)/3` and `(2%^3)/3` print 2.66667 and 2.                    |
| `FRAC`           | Positive floating bases accept fractional and negative exponents. The tested examples include `9^.5` (3), `16^(-.25)` (.5), `.5^(-3)` (8) and `2^0` (1).                                                            |
| `SIGN`, `ZERO`   | For floating powers, `(-2)^3`, `(-2)^2` and `(-2)^(-3)` print -8, 4 and -.125. `0^0` prints 1, and `0^2` and `0^.5` print zero.                                                                                     |

After assigning 1.1 to `B`, power `B^3` produces `CVTF$` bytes
`[94, 54, 64, 170]`, while `(B*B)*B` produces `[94, 53, 64, 170]`.
Likewise, `2^.5` produces `[4, 242, 64, 181]` and `SQR(2)` produces
`[4, 243, 64, 181]`. The program prints the four conversion-string bytes
in guest order. [Probe `BYTES`](rsts-v4a-ma2-power-reference.json) ·
[Conversion-string layout](rsts-v4a-build.md#authored-probe-and-captured-observations) ·
[Signed-word literal mode](rsts-v4a-ma2-word-scalars.md#literal-mode-and-comparisons)

## Diagnostics and continuation

| Expression or probe                    | Untrapped behavior                                                                                                        | Trapped behavior                                           |
| -------------------------------------- | ------------------------------------------------------------------------------------------------------------------------- | ---------------------------------------------------------- |
| `(-2)^.5`, `(-2)^1.5` and `(-2)^(-.5)` | `ILLEGAL ARGUMENT IN LOG`, followed by .367879, .497871E-1 and 2.71828 respectively. Each statement and the RUN continue. | `TRNEG` sees `ERR=53` and `ERL=30` for `(-2)^.5`.          |
| `0^(-1)`                               | `DIVISION BY 0`, followed by zero and further execution.                                                                  | `TRZERO` sees `ERR=61` and `ERL=30`.                       |
| `0^(-.5)`                              | `ILLEGAL ARGUMENT IN LOG`, followed by zero and further execution.                                                        | `TRZFR` sees `ERR=53` and `ERL=30`.                        |
| `2^128` and `2^(-130)`                 | `ARGUMENT TOO LARGE IN EXP` for each. Each prints zero and the RUN continues.                                             | `RANGE` sees `ERR=49` at both faulting labels (30 and 50). |

The trapped assignments preserve their previous value 7. The single-fault
probes skip the marker after the failing assignment and enter the explicit
`RESUME 40` target. These observations characterize the captured execution
paths. Exact floating calculation, intermediate operations and range boundaries
still require machine-level evidence.
[MA2 expression scope](ma2-expression-parser.md) ·
[Archived error handlers](rsts-v4a-ma2-errors.md)

## Selected signed-word execution

The selected profile accepts `^`, `**`, and two stars separated by horizontal
whitespace within a row. It requires two signed-word operands. Repeated powers
group from right to left. Power binds before multiplication and addition,
and a leading sign applies after power on that side of the expression.
`2%^-2%^2%` returns 0, while `2%^(-2%)^2%` returns 16.

The result stays a signed word. A positive exponent keeps the low 16 bits of
each product, a negative exponent returns 0, and a zero exponent returns 1,
including for a zero base. `ROLWRD` covers powers with the extreme signed-word
values −32,768 and 32,767, `SGNWRD` compares signs and operator spelling, and
`EDGWRD` covers literal mode, `ASCII` and `LEN` operands, and downstream
integer division. The runtime reproduces both runs of these three probes and
of `WCAST` and `WNEG`. Floating and mixed powers report a located
`UNSUPPORTED_OPERATOR` during execution preflight.
[Selected language behavior](language-v1.md#selected-basic-plus-signed-word-power)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-power.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The runner verifies the image and build identification, boots a private disk
copy with Ethernet disabled, and compares entry responses, LIST and both RUN
bodies with terminal line endings and spaces intact.
