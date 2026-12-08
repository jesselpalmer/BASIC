# QUEEN source review

The March 1975 third printing describes QUEEN on printed/PDF page 178. Its
source note identifies neither an author nor an originating source. The
listing and sample on page 179 give no interpreter or revision. The pinned
upstream index also leaves the dialect unknown and calls out label `99999`.
[Scan imprint][imprint] · [Book credit][credit] · [Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `queen.bas` matches the corresponding member of the upstream
archive. It has 4,303 bytes and 167 physical lines. Its SHA-256 is
`0e943c3da6547ae5a888fcdfc4848f3e466c907245655642bc36e141f06c7ed3`
and its Git blob is `28cea3499a9b4be715446daa2db57ed60adf5d53`.
[Pinned source][source]

## Selected transcription differences

| Label      | Printed and pinned source                                                                                                                                         |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 30         | The print calls `GOSUB 5150` after a `NO` answer to the instructions prompt, entering at the board display. The pin calls `5100`, partway through the directions. |
| 320        | The print compares `T1-T` against `2*P` when checking a player's move. The pin compares `T1+T`.                                                                   |
| 2110       | The print updates `U` with `U+K` before the next candidate square test. The pin assigns `T1-K` to `T`, changing the coordinate tested.                            |
| 3330, 3340 | The print gives the two messages following the congratulations labels `3330` and `3340`. The pin uses `3340` for both. The following `3350` appears in both.      |
| 3510       | The print accepts machine candidate square `158`. The pin tests `150`.                                                                                            |
| 5000       | The print and sample end the first instruction sentence with a period. The pin ends it with a comma.                                                              |

The description on page 178 calls the lower-left square 150. The printed
listing places 158 there in the board data, tests it in the winning paths
and shows it as the machine's winning square in both sample games.
[Description][credit] · [Listing and sample][listing] · [Pinned source][source]

## Interpreter and sample run

The print and pin each end with `99999 END`. DECsystem-10 BASIC §1.2 documents
one- through five-digit program line numbers, and Appendix B gives 99999 as
the upper limit for `RESEQUENCE`. The March 1979 OS/8 manual also allows
program lines through 99999. The October 1972 BASIC-PLUS manual §2.2 limits
line numbers to 32767. These ranges establish compatibility boundaries for
the printed label. The interpreter used by the book remains unidentified.
[DECsystem-10 §1.2][dec10] · [DECsystem-10 Appendix B][dec10-limit] · [OS/8 §1.1.1][os8] · [BASIC-PLUS §2.2][plus]

At BASIC project revision `a69d0c8`, public `parseProgram` reports the
following first diagnostics on the exact pinned bytes. Physical lines and
columns are one-based. Character offsets are zero-based.

| Profile                   | Code                       | Source location                                      |
| ------------------------- | -------------------------- | ---------------------------------------------------- |
| Native and `edusystem-30` | `INVALID_LABEL`            | `99999`, line 167, column 1, offset 4293             |
| `basic-plus-v4a12-ma2`    | `UNSUPPORTED_LEXICAL_FORM` | `GO SUB` at label 200, line 36, column 5, offset 976 |
| `altair-8k-4.0`           | `UNSUPPORTED_LEXICAL_FORM` | `GO TO` at label 29, line 22, column 4, offset 645   |

The isolated line `99999 END` also produces `INVALID_LABEL` in the selected
MA2 profile, with the limit of 32767 reported at line 1, column 1, offset 0.
[Native inventory](classic-games-inventory.md) · [Pinned source][source]

The listing loads 64 board positions into `S` via indexed `READ`. The sample
shows eight rows assembled with semicolon-ended numeric output, along with
replies on the same line as the instruction, move and replay prompts.
The move report uses adjacent string and numeric items at label 210.

The sample first shows an opening at 81 and an immediate machine win at 158.
It accepts replay, rejects 158 as a starting square, then starts at 44.
The machine replies 55, 75, 126 and 158 to the player's 44, 65, 86 and 148.
The final replay response is `NO`. Tracing the listing, the first opening
depends on the candidate-square calculations at 2110 and 3510. The second
opening reaches the random-move subroutine at 3000 and requires a draw
greater than .6 to yield 55. The sample provides output checkpoints for these
two machine wins. The player-win, forfeit and remaining retry paths still
need execution evidence on an identified interpreter.
[Listing and sample][listing] · [Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=178
[listing]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=179
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L95
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/queen.bas
[dec10]: https://www.bitsavers.org/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf#page=12
[dec10-limit]: https://www.bitsavers.org/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf#page=141
[os8]: https://www.bitsavers.org/pdf/dec/pdp8/os8/AA-H609A-TA_OS8_Language_Reference_Manual_Mar79.pdf#page=12
[plus]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=18
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
