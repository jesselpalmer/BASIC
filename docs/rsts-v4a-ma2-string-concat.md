# String concatenation on RSTS V4A-12 MA2

Eight authored BASIC-PLUS programs ran on the reconstructed
`RSTS V4A-12 V4A12MA2` image. The [terminal reference](rsts-v4a-ma2-string-concat-reference.json)
preserves the source entry, LIST, and two RUNs for each program. Both RUNs
agreed within each pair.

| Probe               | Archive observation                                                                                                                                |
| ------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ATOMS`             | A string scalar and array element concatenate in an assignment. Output preserves the two embedded spaces in `[LEFT  RIGHT]`.                       |
| `INLINE`            | `PRINT` concatenates three items with and without grouping and prints `[ABC]` in both cases.                                                       |
| `EMPTY`             | An unassigned string scalar and an explicit empty string join with `X` and print `[X]`.                                                            |
| `SLBASE`            | `LEFT` takes the concatenation `ABCDEF` as input and returns `ABCD`.                                                                               |
| `SLATOM`            | Left and right slices concatenate in an assignment and produce `ABYZ`.                                                                             |
| `GUARD`             | A comparison in `PRINT IF` succeeds when the concatenation equals `LR`. The corresponding `UNLESS` suppresses its output.                          |
| `MIXED` and `GUMIN` | The archive reports `ILLEGAL MODE MIXING` at entry for `+` with a numeric operand and for `-` with string operands. RUN rejects the affected line. |

The selected interpreter implements these string forms of `+` with byte
values and preserves operand order. Both operands must be strings. The
existing selected string limit is 32,767 bytes. A longer result reports
`MA2_STRING_LIMIT` at the expression before assigning the value or committing
its `PRINT`. The two mixed-mode cases fail the selected interpreter's
whole-source preflight. [Selected language guide](language-v1.md)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[V4A build](rsts-v4a-build.md) ·
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-string-concat.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```
