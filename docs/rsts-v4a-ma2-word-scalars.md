# Signed-word scalars on archived RSTS V4A-12 MA2

Ten authored programs exercised numbered BASIC-PLUS source on the reconstructed
`RSTS V4A-12 V4A12MA2` image. Their [terminal reference](rsts-v4a-ma2-word-scalars-reference.json)
preserves submitted keystrokes, entry diagnostics, LIST, and two exact RUN
bodies per program. Both RUNs agreed within each probe.
[V4A build](rsts-v4a-build.md) · [Issue #124](https://github.com/jesselpalmer/BASIC/issues/124)

## Storage and assignment

| Probe    | Archived observation                                                                                                                                                                                                                                                                                    |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NAMES`  | `A%`, `A`, `A1%`, `A1`, and `Z9%` initially print zero. Independent writes produce `5`, `2.5`, `7`, `-3.5`, and `9` in those variables. Unwritten `A2%` and `Z%` still print zero.                                                                                                                      |
| `BADNAM` | `A1%` is accepted, while entering `LET AB%=3` reports `ILLEGAL VERB`. LIST marks the rejected row with `?`, and RUN stops there with `ILLEGAL STATEMENT`.                                                                                                                                               |
| `CAST`   | Assigning `2.875` and `-2.875` to words stores `2` and `-2`. The tested values `32767.75` and `-32768.75` truncate to the signed endpoints. Both `-.99` and `.99` store zero. Copying the first two words to unsuffixed scalars preserves their values, and the later floating expression prints `.25`. |

## Literal mode and comparisons

A word assignment target leaves the right-hand expression in its initial
floating literal mode. Both `A%=3/2*2` and `LET B%=3/2*2` store `3`. In
the same program `D%=3%/2*2` stores `2`, while `E%=3/2%*2` stores `3`.
An explicit word or a word read can switch subsequent in-range bare whole
literals to word mode. When `I%=3`, `I%/2` returns `1`. Both `I%/2.` and
`I%/2E0` return `1.5`. The group `(3/2)` is evaluated before the following
word read. `(3/2)*I%` returns `4.5` and `(I%/2)*3` returns `3`.
[Probe `MODE`](rsts-v4a-ma2-word-scalars-reference.json) ·
[Typed function observations](rsts-v4a-ma2-def-fn.md)

With `I%=1`, `IF I%=3/2` takes the branch and `IF 3/2=I%` falls through.
`IF I%>=.5` takes the branch. The assignment modifier follows the same
comparison direction. `LET J%=3/2*2 IF I%=3/2` stores `3` and a guarded
unsuffixed assignment still stores `1.5`. The false reverse comparison leaves
seeded targets intact, including one with a word read in its assignment
expression. A false guard also skips the out-of-range assignment to `N%`
without printing an error. [Probes `CMP` and `GUARD`](rsts-v4a-ma2-word-scalars-reference.json) ·
[Selected assignment modifier evidence](selected-ma2-assignment-if.md)

## Arithmetic and error paths

| Probe    | Archived observation                                                                                                                                                                                                                                                                                  |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WRAP`   | Adding 2 to a stored word of 32767 gives `-32767`. Subtracting 1 from a stored word of -32768 gives `32767`. Multiplying a stored word of 300 by 300 gives `24464`. Dividing a stored word of -199 by 100 gives `-1`. Negating the minimum word and dividing it by `-1` each return the minimum word. |
| `OVER`   | Assigning `32768` and `-32769` to seeded words reports `INTEGER ERROR` at each assignment. Each target becomes zero, other scalars retain their previous values, and execution continues.                                                                                                             |
| `TRAP`   | An installed handler sees `ERR=51`, `ERL=30`, the offending target already zero, and the other seeded word still `9`. `RESUME 50` skips the intervening marker and prints both values again.                                                                                                          |
| `DIVZER` | Dividing word `19` by zero reports `DIVISION BY 0`, puts `19` in the destination, and continues. The destination began at `7`.                                                                                                                                                                        |

## Selected interpreter behavior

The selected MA2 profile supports these short word scalar assignments and
reads, arithmetic and comparisons, and guarded assignments. The six successful
programs replay with matching output after newline normalization. The profile
stops on out-of-range assignment conversion and division by zero with the
previous destination unchanged. These diagnostics use the source expression
and division operator, respectively. Word array storage and word targets in
`INPUT`, `READ` and `FOR` are outside the selected subset. Historical
continuation through these arithmetic events is tracked separately.
[Selected signed-word scalar syntax](language-v1.md#selected-basic-plus-signed-word-scalars)
[Selected numeric function syntax](language-v1.md#selected-basic-plus-numeric-functions) ·
[V4A error handlers](rsts-v4a-ma2-errors.md) ·
[V04B integer arrays](rsts-v4b-integer-arrays.md)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the reconstructed
raw pre-REFRESH RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-word-scalars.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The runner verifies the build and media, boots a private disk copy with
Ethernet disabled, then checks exact entry responses, LIST, and both RUN
bodies. The reference keeps CRLF and terminal column spacing.
