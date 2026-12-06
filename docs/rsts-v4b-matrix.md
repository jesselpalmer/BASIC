# Matrix probes on archived RSTS V04B-17

Twenty-one authored BASIC-PLUS programs ran on the archived RSTS V04B-17 RK05
installation. Its build log selects standard two-word math, links MA2 and MX,
and enables MAT. The checked capture records each submitted program and its
terminal output. [Installation log][install] · [Probe reference](rsts-v4b-matrix-reference.json)

The [RSTS V4A-12 MA2 reconstruction](rsts-v4a-build.md) selects `Matrix: N`.
These V04B-17 observations establish a candidate for [issue #127][matrix].
The selected `basic-plus-v4a12-ma2` interpreter and the original dialect
attributions for the six affected listings are separate checkpoints.

## Observations

| Probe                            | Observed behavior                                                                                                                                                                                                                               |
| -------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Declared vector fill             | With `DIM A(3)`, `ZER` sets positions 1–3 to zero and `CON` sets them to one. The value 7 at position zero survives both.                                                                                                                       |
| Declared matrix fill             | With `DIM M(2,3)`, the seeded positive-index corner becomes zero then one, and the row printed after `CON` contains three ones. Sentinels at `M(0,0)`, `M(0,3)` and `M(2,0)` survive both operations.                                           |
| Implicit fill                    | The corresponding vector and matrix forms run without `DIM`. Position 10 and cell `(10,10)` participate in the fill. The tested zero positions survive.                                                                                         |
| Same-array scalar multiplication | For `MAT A=(3)*A` on the declared 2-by-3 interior, ones become threes, −2 becomes −6 and zero remains zero. The three sentinels on zero-index edges survive.                                                                                    |
| Explicit vector bounds           | After `ZER(2)` on `DIM A(4)`, reading position 3 raises `SUBSCRIPT OUT OF RANGE`. A separate run re-expands to four with `CON(4)`, fills all four positions, and preserves position zero. `CON(5)` raises the range error at the MAT statement. |
| Non-square transpose and output  | Transposing a 2-by-3 source into a declared 3-by-2 destination produces rows (1, 4), (2, 5) and (3, 6). The destination's `B(0,1)` retains its sentinel. Plain `MAT PRINT` emits the six elements in row order, one per line.                   |

## Explicit matrix bounds

On `DIM M(3,4)`, `MAT M=ZER(2,2)` zeroes the four active positive-index
cells. In a separate run with `CON(2,2)`, reads of `M(3,1)` and `M(1,3)` both
raise error 55 (`SUBSCRIPT OUT OF RANGE`).

The zero-edge sentinels show how the column bound changes row spacing. With
the column bound reduced from four to two, `M(1,0)` reads 13 from the old
`M(0,3)` position and `M(2,0)` reads 21 from the old `M(1,1)` position. After
`CON(3,4)`, all twelve positive-index cells contain ones. The original
`M(0,4)` and `M(1,0)` sentinels now read zero because those positions were
inside the earlier 2-by-2 fill.

On the same declaration, `CON(4,3)` and `CON(2,5)` each fill their requested
corner. Including index zero, those shapes use 20 and 18 slots respectively
within the declared 20 slots.

## Capacity errors

On `DIM M(2,3)`, both `ZER(3,3)` and `ZER(2,4)` raise error 55 at the MAT
statement. In each run, an `ON ERROR GOTO` handler reads the matrix and
`RESUME` continues on a later line.

- After `ZER(3,3)` fails, both original positive-index rows read as zero,
  including the corner seeded with 23. The three sampled edge values retain
  their original values 13, 10, and 20.
- After `ZER(2,4)` fails, row one reads as four zeros and `M(2,1)` reads
  zero. The two sampled column-zero cells now read 1, consistent with the
  requested row spacing. The sampled row-zero value stays 13.

## Implicit bounds and explicit rank

A fill without `DIM` or explicit bounds reaches `A(10)` and `M(10,10)`.
Reads of `A(11)`, `M(11,1)` and `M(1,11)` each raise error 55. With explicit
bounds on otherwise implicit arrays, `CON(11,1)` succeeds and fills
`M(11,1)`, while the vector form `CON(11)` raises the range error.

On `DIM M(2,3)`, `CON(2)` makes `MAT PRINT M` emit two values and a
subsequent `M(1,1)` read raises error 55. `CON(2,3)` then restores the matrix
shape. On `DIM A(8)`, `CON(2,2)` makes `MAT PRINT A` emit four values.
The subsequent single-subscript reads of `A(0)`, `A(1)` and `A(2)` yield
20, 23 and 0, with the value 23 previously assigned to `A(3)`.

## MAT READ

The October 1972 BASIC-PLUS manual describes reading `DATA` into a matrix
row by row, with the second subscript advancing fastest. An operand without
bounds uses the entire current shape. Explicit bounds redimension the
operand within its dimensioned size, and a statement can list multiple
operands. The manual identifies error 57 as `OUT OF DATA`. The PDF scan has SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
[Printed pp. 7-2–7-3][mat-read] · [Printed p. 8-9][out-of-data]

- **Numeric vector and shared `DATA` position.** With `DIM A(3)`, a scalar
  `READ` takes `101`, `MAT READ A` fills positions 1–3 with `11`, `22`, and
  `33` across two `DATA` statements, and the next scalar `READ` takes `202`.
  `A(0)` retains `91`.
- **Numeric matrix order.** `MAT READ M` on `DIM M(2,3)` fills row one with
  `11`, `12`, `13` and row two with `21`, `22`, `23`. The sampled zero-index
  cells `M(0,0)`, `M(0,3)`, and `M(2,0)` retain their sentinels.
- **Numeric vector shortage.** `MAT READ A` on `DIM A(4)` with two available
  values transfers to `ON ERROR GOTO` with `ERR=57` and `ERL=50`. The handler
  sees `A(0)` through `A(4)` as `90`, `11`, `22`, `93`, and `94`. `RESUME 70`
  reaches a scalar `READ`, which also raises error 57, and a second `RESUME`
  reaches the final `PRINT`.
- **String vector admission.** With `DATA "MINT","PLUM"`, `MAT READ S$(2)`
  fills both positions without a `DIM` statement. The two indexed reads print
  `MINT/PLUM`.

These four probes establish behavior for the tested inputs on V04B-17. Numeric
redimensioning, comma-separated operands, `%` destinations, matrix and string
shortages, mixed-type `DATA` positions, and `RESTORE` interactions remain
untested. The string probe checks one quoted form only. BINGO and CAN-AM need
evidence from their own interpreters. [Matrix inventory](classic-mat-inventory.md)

Separate [MAT INPUT and NUM probes](rsts-v4b-mat-input.md) cover V04B-17 terminal
vectors and numeric matrices. BATTLE's six-across printed result still needs
an interpreter that reproduces that layout.

## Reproduce

Download the [finished V04B-17 RK05 disk][disk] and the [pinned SIMH source
archive][simh]. Verify the disk's SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f` and the
source archive's SHA-256
`5f4ef171c1d5e9458b9eb5c7fbccbc872f615663a2c140c1aa499cdff798db8f`.
Use Python with `pexpect` 4.9.0. The local macOS build used:

```sh
make pdp11 BUILD_SEPARATE=0 NETWORK_USEFUL= USE_NETWORK= \
  USE_READER_THREAD=0 USEFUL_PACKAGES= OPTIONAL_PACKAGES= QUIET=1
```

From the BASIC checkout, run:

```sh
python3 scripts/research/capture-rsts-v4b-matrix.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner checks the disk digest, SIMH commit in the banner, and RSTS boot
identity. It isolates SIMH's startup configuration, disables guest Ethernet
devices, and uses a temporary disk copy. It checks LIST against the complete
submitted program before each RUN and compares exact output after removing the
monitor title and final separator. Terminal columns and trailing spaces are
preserved. Use
`--output /path/to/new-reference.json` to save a separate observation for review.
The output path must be new.

[install]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS4B-Install.htm
[matrix]: https://github.com/jesselpalmer/BASIC/issues/127
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
[mat-read]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=87
[out-of-data]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=101
