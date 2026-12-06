# MAT INPUT on archived RSTS V04B-17

Eleven authored terminal probes ran on a MAT-enabled RSTS V04B-17 installation.
The capture records the submitted BASIC source, input keystrokes, and terminal
prompts, echoes, and output. [Archive matrix probes][matrix] · [Terminal capture][reference]

## Vectors

The numeric and string probes use implicit vectors with sentinels at positions
0–3. Each `MAT INPUT` statement starts writing at position 1. The tested
replies preserve position zero and any seeded positions beyond the fields received.

| Reply                                               | Observed behavior                                                                                                                                                          |
| --------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `7` or `7,-2.5`, then Return                        | The numeric vector stores one or two fields. `NUM` is 1 or 2, respectively. `NUM2` is 0 in both runs.                                                                      |
| `ALPHA,BETA` or `"ALPHA,B","BETA"`, then Return     | The string vector stores two fields. Quotes preserve the comma in `ALPHA,B` as part of the first field. `NUM` is 2, `NUM2` is 0, and `A$(NUM)` prints `BETA` in both runs. |
| Return with no characters                           | The numeric vector stores 0 at position 1. The string vector stores an empty string at position 1. Both runs give `NUM=1` and `NUM2=0`.                                    |
| `7` then Line Feed, followed by `-2.5` then Return  | The terminal prints a second `? ` prompt. The numeric vector stores `7` and `-2.5`, and the counters match the two-field Return case.                                      |
| `7,` then Line Feed, followed by `-2.5` then Return | The numeric vector stores `7`, `0`, and `-2.5`. The trailing comma contributes an empty numeric field before the continuation. `NUM` is 3 and `NUM2` is 0.                 |

## Two-dimensional input

With `DIM M(2,3)`, input fills the positive-index cells in row order. The
sampled row-zero and column-zero cells retain their sentinels. Short input also
preserves the seeded cells beyond the last value.

| Terminal reply                                          | `NUM` | `NUM2` |
| ------------------------------------------------------- | ----- | ------ |
| `1,2` then Return                                       | 1     | 2      |
| `1,2,3,4,5` then Return                                 | 2     | 2      |
| `1,2,3` then Line Feed, followed by `4,5,6` then Return | 2     | 3      |

In these runs, `NUM` reports the number of array rows reached and `NUM2`
reports how many values went into the final array row. The October 1972
manual assigns those meanings to `NUM2` and `NUM`, respectively. The one-line
five-field reply puts three values in the first array row and two in the
second. [BASIC-PLUS Language Manual, §7.4][manual]

CAN-AM uses the two vector forms and bare `NUM`. Dialect attribution for the
original listing is still open. The probes leave cancellation, Escape, malformed
or excess fields, integer targets, and multiple targets in one statement open.
[Corpus inventory][inventory]

## Reproduce

Use the disk and pinned SIMH build listed in the [matrix reproduction
instructions][matrix-boot] and Python with `pexpect` 4.9.0.

```sh
python3 scripts/research/capture-rsts-v4b-mat-input.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner checks the disk digest and both boot identifiers, uses a private
startup configuration and disk copy, and disables the guest Ethernet
devices. Before each RUN it matches the complete LIST output against the
submitted source. Each reply is sent after the expected prompt and checked
against its exact echo. In the capture, `\r` denotes the Return key and `\n`
denotes Line Feed. The terminal echoes either key as CR LF. The captured
terminal text omits the monitor title and final separator before `Ready`.
Pass `--output /path/to/new-reference.json` to write a separate capture to a
new file.

[inventory]: classic-mat-inventory.md
[manual]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=89
[matrix]: rsts-v4b-matrix.md
[matrix-boot]: rsts-v4b-matrix.md#reproduce
[reference]: rsts-v4b-mat-input-reference.json
