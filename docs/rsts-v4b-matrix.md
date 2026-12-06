# Matrix probes on archived RSTS V04B-17

Nine authored BASIC-PLUS programs ran on the archived RSTS V04B-17 RK05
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

The capture describes the tested indices and values. Further probes are needed
for the maximum implicit bounds, zero positions after two-dimensional resize,
error continuation and partial effects, and typed MAT READ and INPUT. BATTLE's
six-across printed result still needs an interpreter that reproduces that layout.
[Matrix inventory](classic-mat-inventory.md)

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

The runner checks the disk digest and boot identifiers, isolates SIMH's startup
configuration, disables guest Ethernet devices, and uses a temporary disk copy.
It checks LIST against the complete submitted program before each RUN and
compares exact output after removing the monitor title and final separator.
Terminal columns and trailing spaces are preserved. Use
`--output /path/to/new-reference.json` to save a separate observation for review.
The output path must be new.

[install]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS4B-Install.htm
[matrix]: https://github.com/jesselpalmer/BASIC/issues/127
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
