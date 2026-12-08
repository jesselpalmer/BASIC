# MNOPLY and its file builder source review

The March 1975 third printing credits David Barker of Southeastern State
College in Durant, Oklahoma, on printed/PDF page 153. Its computer limitations
identify DIGITAL RSTS-11 or RSTS/E and require two virtual memory files made
by the file-building program. The game listing's opening comments credit
David Ahl of Digital with modifications. The builder occupies the left column
of page 154. The game starts in the right column and continues on page 155
alongside the sample. The book identifies the system family for this pair.
The exact interpreter revision remains open.
[Scan imprint][imprint] · [Credit and computer limitations][credit] ·
[Both listings][listing] · [Continuation and sample][sample]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The bytes below match the two members of the upstream archive at the pinned
commit. [Pinned builder][builder] · [Pinned game][game]

| File         | Bytes | Physical lines | SHA-256                                                            | Git blob                                   |
| ------------ | ----: | -------------: | ------------------------------------------------------------------ | ------------------------------------------ |
| `mnopfl.bas` | 3,919 |            104 | `5d3e6957d28e52c3cc705d1b2718409a5949b38678c609cd032e8bcc00bc3b0b` | `9f2e5ceec72d1ae7f9ba40818601b11dd15f8f9e` |
| `mnoply.bas` | 8,015 |            158 | `91e158274c3b57c62531e80de8e9a8582e48e67aa62e4bcb1175115ad163f2a8` | `692256f103d569538c3980d244d96e94499fcfc6` |

## File-building listing mnopfl.bas

The printed builder opens `PRPRTY` as channel 1 at label 20 and `MESAJ`
as channel 3 at label 30. Its `DIM #1` declaration maps property names
`G$`, ownership flags `L%`, prices `P`, and rents `R`. Label 42
fills those arrays from `DATA` at indices 1 through 40. The channel 3
arrays `M$`, `C$`, and `Z$` receive 20 instruction entries and ten
entries for each deck at labels 52, 62, and 72. Label 300 closes both
channels and ends. The builder uses no terminal INPUT.
[Printed builder][listing] · [Pinned builder][builder]

At label 20 the pin declares `Q$` where the print declares `G$`.
Its label 42 still reads property names into `G$`, leaving those writes
without the printed declaration's file backing. At label 154 the printed
Water Works rent is 35. The pin stores 10.
[Printed builder][listing] · [Pinned builder][builder]

## Game listing mnoply.bas

The printed game reopens the two named files with the same declarations at
labels 7 and 10. It resets player balances and positions at label 3 and
clears ownership flags and local house counters at label 8. Gameplay reads
the property and message arrays by index, changes owners on purchases or
sales, and keeps balances in `M`. After a `QUIT` reply at label 225,
labels 30000–30013 report both players' holdings and balances, close the
channels, and end. The listings establish shared disk data and a fresh-game
initialization path. Resuming a saved match is outside the printed flow.
[Printed game][listing] · [Ending][sample]

| Labels                             | Selected differences in the pin                                                                                                                                                                  |
| ---------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 7                                  | Replaces the printed file-backed floating arrays `P` and `R` with `P%` and `H%`. The later price and rent expressions still use `P` and `R`. The listing already declares local `H%` at label 3. |
| 100, 200                           | Replaces the first player's apostrophe with a semicolon inside the turn heading. Replaces the second player's `N$(2)` with `NS(2)`.                                                              |
| 1000                               | Inserts `!` after the roll input where the print has a statement separator. The following randomization and two dice draws now follow the comment marker.                                        |
| 1016                               | Subtracts 200 when a move wraps the board index past 40. The print adds 200 in that branch.                                                                                                      |
| 2010–2012                          | Moves the first `!` before the printed `RETURN` in the jail and luxury-tax rows and before the index reset and `RETURN` in the GO row.                                                           |
| 2127, 2128                         | Omits one closing parenthesis from the second player's rent transfer and one from the corresponding rent display.                                                                                |
| 3170, 3212                         | Inserts a colon before `=0` in the property counters' initialization and drops the leading `G` from `GOSUB 3262` in the North Carolina group house branch.                                       |
| 4108, 4114, 4116, 4118, 4402, 4414 | Adds the card charges to the player's balance where the print deducts them, including the Chance jail charge at 4414.                                                                            |
| 4406                               | Moves the token forward three spaces for a card instructing it to move back three.                                                                                                               |

The opening terminal output reads the title and rules from `MESAJ` with
`&` at label 15. The sample on page 155 shows same-line name and roll input,
an Illinois Avenue purchase for 240 that leaves 1,260, doubles prompting
another roll, Chance movement, and rent. The sample ends during play, before
the printed quit report. A full replay needs evidence for randomization,
terminal input and layout, conditional scope, and both programs' interaction
with the same virtual files.
[Printed game][listing] · [Sample run][sample] · [Selected MA2 RNG](rsts-v4a-ma2-rng.md)

## Virtual files and selected runtime limits

The October 1972 BASIC-PLUS manual, §§9.6.1–9.6.3, describes random access
through arrays attached to a named disk file. Plain `OPEN … AS FILE` opens an
existing file or creates one. `DIM #` attaches the array declarations, and
later use of the file needs the same dimensions. The manual rounds requested
virtual string capacities up to a power of two, which gives storage widths
32 and 64 for the printed requests of 25 and 50. This path uses indexed array
access. The existing sequential `PRINT #` and `INPUT #` probes cover a
different file access method.
[Virtual DIM][virtual-dim] · [String storage][virtual-strings] ·
[Opening virtual files][virtual-open] · [Sequential file evidence](rsts-v4a-ma2-file-channels.md)

A narrow comparison on the archived V4A-12 MA2 build used the following two
programs in order on a private guest disk. Each LIST matched the entered source.
[Reconstructed build](rsts-v4a-build.md)

```basic
10 OPEN "QA3.DAT" AS FILE 1
20 DIM #1,A%(4),B(4),C$(4)=10
30 A%(1)=7%:B(1)=1.5:C$(1)="HELLO"
40 PRINT A%(1);B(1);C$(1)
50 CLOSE 1
60 END
```

```basic
10 OPEN "QA3.DAT" AS FILE 1
20 DIM #1,D%(4),E(4),F$(4)=10
30 PRINT D%(1);E(1);LEN(F$(1));"[";F$(1);"]"
40 CLOSE 1
50 END
```

Each program ran twice. The writer printed ` 7  1.5 HELLO` followed by CR LF.
The reader printed ` 7  1.5  5 [HELLO]` followed by CR LF, verifying a
synthetic reopen with matching layout on this build. The printed game and
builder still need replay on a suitable historical interpreter.
[Behavioral acceptance #129][behavior]

At `a69d0c8`, public `parseProgram` and `Basic.reset` reject both pins:

| Pin          | Native first diagnostic                                            | Selected `basic-plus-v4a12-ma2` first diagnostic                              |
| ------------ | ------------------------------------------------------------------ | ----------------------------------------------------------------------------- |
| `mnopfl.bas` | `UNEXPECTED_CHARACTER` at `!`, label 1, line 1, column 4, offset 3 | `UNSUPPORTED_LEXICAL_FORM` at `OPEN`, label 20, line 10, column 4, offset 522 |
| `mnoply.bas` | `UNEXPECTED_CHARACTER` at `!`, label 1, line 1, column 3, offset 2 | `UNSUPPORTED_LEXICAL_FORM` at `OPEN`, label 7, line 4, column 3, offset 188   |

A separate selected-profile parse rejects the `#` in an isolated virtual
`DIM #1` as `UNEXPECTED_CHARACTER`. The ledger records the printed system
family and both reviewed sources. Original-interpreter execution remains
pending for both listings.
[Native inventory](classic-games-inventory.md) · [Source audit #115][corpus] ·
[File service evidence #128][services] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=153
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=154
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=155
[builder]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mnopfl.bas
[game]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mnoply.bas
[virtual-dim]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=132
[virtual-strings]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=133
[virtual-open]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=134
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[services]: https://github.com/jesselpalmer/BASIC/issues/128
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
