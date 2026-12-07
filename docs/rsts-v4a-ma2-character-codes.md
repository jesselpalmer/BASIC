# Character-code conversions on archived RSTS V4A-12 MA2

Twelve authored BASIC-PLUS programs ran on the reconstructed `RSTS V4A-12
V4A12MA2` image. The terminal reference records exact source keystrokes, entry
responses, LIST output, and two identical RUN bodies for each program.
[Terminal reference](rsts-v4a-ma2-character-codes-reference.json) ·
[V4A build](rsts-v4a-build.md) ·
[String compatibility #59](https://github.com/jesselpalmer/BASIC/issues/59) ·
[Numeric compatibility #123](https://github.com/jesselpalmer/BASIC/issues/123)

## CHR$ conversion and range

| Probe    | Archived observation                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------------------ |
| `CHRSIM` | `LEN(CHR$(0))` returns 1. `ASCII(CHR$(0))`, `ASCII(CHR$(127))` and `ASCII(CHR$(255))` return 0, 127 and 255.       |
| `CHRWRP` | Inputs 256, 321, -1 and -256 round-trip through `ASCII(CHR$(…))` as 0, 65, 255 and 0.                              |
| `CHRFRC` | Inputs 65.9, -63.75, 255.75 and .75 round-trip as 65, 193, 255 and 0.                                              |
| `CHRLIM` | Inputs 32767 and -32768 round-trip as 255 and 0. Input 32768 enters the handler with `ERR=51` and `ERL=30`.        |
| `CHRNEG` | Inputs 32767.75 and -32768.75 round-trip as 255 and 0. Input -32769 enters the handler with `ERR=51` and `ERL=40`. |

These observations are consistent with truncation toward zero, a signed 16-bit
range check on the truncated value, and extraction of its low byte. Both error
probes use `ON ERROR GOTO 100` and `RESUME 50`.
[Signed-word conversion](rsts-v4a-ma2-word-scalars.md#arithmetic-and-error-paths) ·
[Archived error handlers](rsts-v4a-ma2-errors.md)

## ASCII, LEN and PRINT

| Probe    | Archived observation                                                                                                                                                                                                  |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ASCEMP` | `ASCII("AB")` returns 65 and `LEN(CHR$(0)+"X")` returns 2. `ASCII("")` returns 0 with no handler output.                                                                                                              |
| `ASCWOR` | `ASCII("A")/2` prints 32 and `ASCII("A")+.5` prints 65.5. `ASCII("A")+3/2` prints 66, while `3/2+ASCII("A")` prints 66.5.                                                                                             |
| `CHRADJ` | `PRINT "["CHR$(65%)"]"` prints `[A]` followed by CR LF. `PRINT "A";CHR$(7%);"B"` emits A, BEL (byte 7), B, and CR LF.                                                                                                 |
| `LENWOR` | LEN returns a word, counts trailing spaces and accepts the empty string. Its argument also uses word mode.                                                                                                            |
| `CHRCOL` | `ASCII(CHR$(135))` returns 135. Between A and B on the console, that string emits BEL. A subsequent `TAB(3)` inserts one space before C.                                                                              |
| `CHRPAR` | Printing every value from 160 through 254 emits printable ASCII bytes 32 through 126 in order.                                                                                                                        |
| `CHRBND` | A typed numeric DEF formal works inside `CHR$` and a string-array subscript. Concatenation and equality preserve high and zero bytes. A numeric comparison beginning with `ASCII(CHR$(1))` equals `3/2` in word mode. |

`ASCII` and `LEN` return signed words and switch bare whole literals to word
mode from the function name, including inside nested arguments. The operand
order in `ASCWOR` and `LENWOR` demonstrates the change. `LEN("ABC")/2`
returns 1, `LEN("ABC")+3/2` returns 4, and `3/2+LEN("ABC")` returns 4.5.
`ASCII(CHR$(3/2*2))` and `LEN(MID("ABCDE",1,3/2*2))` both return 2. `CHRADJ`,
`CHRCOL` and `CHRPAR` record terminal bytes directly.
[Signed-word literal mode](rsts-v4a-ma2-word-scalars.md#literal-mode-and-comparisons)

## Selected interpreter behavior

Choose `basic-plus-v4a12-ma2` to run these numbered programs. `CHR$` accepts
one numeric expression and preserves the low byte after signed-word
conversion. `ASCII` and `LEN` accept one selected string expression.
`ASCII` reads the first byte or returns zero for an empty string, and `LEN`
counts all bytes. These operations support selected scalars, array elements,
concatenation and slice expressions according to their existing operand rules.

A `CHR$` range failure enters an armed error handler with `ERR=51` and the
faulting numbered line in `ERL`. Without a handler, execution reports
`MA2_INTEGER_CONVERSION` at the numeric argument. A failed assignment keeps
the previous value, and a failed PRINT writes no part of its item list.

Ordinary PRINT displays the verified printable bytes and BEL, including the
high-bit forms captured by the archive. It strips that parity bit at the
terminal boundary. Stored strings, equality, length and character-code
inspection preserve every byte. Other controls and DEL are outside the
selected PRINT domain. The host API uses LF for logical newlines.
[Language reference](language-v1.md#selected-basic-plus-character-codes) ·
[Selected error handling](rsts-v4a-ma2-errors.md#selected-interpreter-behavior) ·
[Terminal text domain](print-layout-conformance.md#closed-implementation-subset)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-character-codes.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The replay verifies the image and build identification, boots a private disk
copy with Ethernet disabled, and compares entry responses, LIST output, and both
RUN bodies with terminal control bytes, line endings, and spaces intact.
