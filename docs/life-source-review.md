# LIFE source review

The March 1975 third printing credits Clark Baker of Project DELTA in
Newport, Delaware, and identifies RSTS-11 as the system for this listing.
The description separately attributes the game to John Conway and mentions
his PDP-7 experiments. Page 143 introduces LIFE, page 144 gives the program
credit and system, and page 145 carries the listing and sample. The listing
header dates the program 3/72. The interpreter revision and sample terminal
model remain open. [Scan imprint][imprint] · [Description][description] ·
[Program credit and system][credit] · [Listing and sample][listing]

The reviewed scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned archive member `life.bas` is 1,779 bytes across 65 physical lines,
with SHA-256 `a3ae4a6be0b627b26a72b6b66c3809afad3b5e6efecc36d836c3cd5f6956f113`
and Git blob `77369f578fd0214fbea09518242bb39bcd853766`. A separate RSTS-11-13
archive includes a 1,839-byte `LIFE.BAS`, SHA-256
`dc93e4fa6b945de21713d7fa6aa61de8d1372f71551b7392066f329b169f9a0b`. Its
lines corroborate the print readings below. The collection's operating-system
entry applies to that archived package. [Pinned source][source] ·
[Archived DECUS listing][decus-source] · [Collection catalog][decus-catalog]

| Label                       | Printed listing and pinned transcription                                                                                                                                                                     |
| --------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2, 210                      | The pin removes the colon from the input prompt and adds a trailing PRINT semicolon at 2. It adds a leading space to the population caption at 210.                                                          |
| 3, 215                      | The pin turns `X1%,Y1%=1` into `X1%=1,Y1%=1` and drops the integer suffix from `X4%` in the shared initialization at 215.                                                                                    |
| 10, 253, 256, 260, 550, 580 | The print declares and reads the integer grid `A%`. The pin declares `AX` and uses that spelling in later tests while still writing cells to `A%`. The second comparison at 550 is one of the changed reads. |
| 50, 160                     | The pin adds a dollar suffix to `LEFT` and `MID`. At 160 it also substitutes `XX%` and `YY%` for the loop variables `X%` and `Y%` in the seed-cell coordinates.                                              |
| 298, 299                    | The screen-control statement printed at 298 is at 296 in the pin. At 299 the pin assigns `X4%` to `Y1%` instead of `X2%` and overwrites `Y1%` with `Y3%` in the next statement.                              |

[Listing and sample][listing] · [Archived DECUS listing][decus-source] ·
[Pinned source][source]

## Keyboard channel and screen output

Label 20 opens `KB:` as channel 1. The October 1972 BASIC-PLUS manual §9.2.5
identifies `KB:` as the user's terminal. The board and pattern rows live in
ordinary arrays declared at label 10. At 50, `INPUT LINE #1` reads a whole
pattern row into the string array, and `LEFT` drops two trailing characters.
Sections 5.3 and 10.3 describe how RETURN appends CR and LF to the line.
The book instructs the user to finish the pattern with Control-Z. The
`ON ERROR GO TO 80` at label 30 transfers from the input loop to pattern
initialization when that input ends. [Printed instructions][credit] ·
[Opening the user's terminal][keyboard] · [Terminal line terminators][line-ending] ·
[Channel line input][line-input]

This synthetic BASIC-PLUS probe isolates that input path on the reconstructed
RSTS V4A-12 MA2 image. Enter `A B` followed by RETURN, then send Control-Z
when it awaits the next line. Two runs printed length 5, final byte values
13 and 10, and the trimmed `[A B]`. The terminal echoed `^Z` and the handler
printed `ERR=11` and `ERL=30`. [Reconstructed build](rsts-v4a-build.md)

```basic
10 OPEN "KB:" AS FILE 1
20 ON ERROR GOTO 100
30 INPUT LINE #1,A$
40 PRINT LEN(A$);ASCII(MID(A$,LEN(A$)-1,1));ASCII(MID(A$,LEN(A$),1));
45 PRINT "[";LEFT(A$,LEN(A$)-2);"]"
50 GOTO 30
90 END
100 PRINT ERR;ERL
110 RESUME 90
```

The listing uses character codes 29, 30 and 31 for screen output, along
with line movement and `TAB` positioning for live cells. The DEC VT05 manual
assigns 29 to cursor home, 30 to erase through the end of the line, and 31
to erase through the end of the screen. On the reconstructed SIMH console,
a separate synthetic PRINT with those codes between `A` and `B` emitted only `AB` followed by CR/LF. The original display path and
cursor behavior still need historical replay evidence. The printed sample
gives the five-cell seed and six generation/population pairs
`0/5`, `1/6`, `2/7`, `20/32`, `21/27`, and `22/37`.
[VT05 control codes, table 3-4][terminal] · [Listing and sample][listing]

## Current preparation

At `2014719`, `parseProgram` and `Basic.reset` report these first diagnostics
on the exact pin. Physical lines and columns are one-based. Character offsets
are zero-based.

| Profile                   | Code                       | Location                                       |
| ------------------------- | -------------------------- | ---------------------------------------------- |
| Native and `edusystem-30` | `UNEXPECTED_CHARACTER`     | `%` at label 2, line 2, column 16, offset 50   |
| `basic-plus-v4a12-ma2`    | `UNSUPPORTED_LEXICAL_FORM` | `AX` at label 10, line 4, column 8, offset 134 |
| `altair-8k-4.0`           | `INVALID_NUMBER`           | `31%` at label 2, line 2, column 14, offset 48 |

Separate selected MA2 probes reject `OPEN "KB:" AS FILE 1` and
`INPUT LINE #1,A$` in preparation. PRINT with character codes 29, 30 and 31
raises `UNSUPPORTED_MA2_VALUE` with the `text-domain` reason and emits
nothing. Full LIFE replay, including the grid update and display, remains open.
[Native inventory](classic-games-inventory.md) ·
[Selected character-code output](rsts-v4a-ma2-character-codes.md#selected-interpreter-behavior) ·
[Source audit #115][corpus] · [Device and terminal services #128][services] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=143
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=144
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=145
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/life.bas
[decus-source]: https://pdp-11.trailing-edge.com/rsts11/rsts-11-013/LIFE.BAS
[decus-catalog]: https://pdp-11.trailing-edge.com/rsts11/rsts-11-013/index.html
[keyboard]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=128
[line-ending]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=76
[line-input]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=143
[terminal]: https://vt100.net/dec/dec-00-h4bd-d-vt05-maintenance-manual.pdf#page=27
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[services]: https://github.com/jesselpalmer/BASIC/issues/128
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
