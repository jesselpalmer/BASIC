# FOOTBAL source review

The March 1975 third printing of _101 BASIC Computer Games_ heads the
numbered listing **FOTBAL** on printed/PDF page 104. Its opening remarks
credit Raymond W. Miseyka, a senior at Butler Senior High School in Butler,
Pennsylvania, and give the date January 30, 1973. They name William Ellis for
computer supervision and Albert Stewert for computer topics instruction.
Page 105 contains the sample, with the Ramis Enterprises N.F.U. Football
banner from label 140. The pinned upstream index calls this game **FOOTBAL**
and leaves the dialect column blank. The listing and sample leave the
computer system and BASIC revision unidentified. The PDP-11 BASIC
demonstration on page 103 is the separate [FOOTBL listing][footbl-review].
[Scan imprint][imprint] · [FOOTBL sample][footbl] · [FOTBAL listing][listing] ·
[FOTBAL sample][sample] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The extracted `fotbal.bas` matches its archive member byte for byte. It has
7,211 bytes and 181 physical lines, with one blank line before label 898 and
181 line feeds including the final newline. Its SHA-256 is
`8727a43082b4a914da0be60759d4ed3eecbcd826009ad2219ac6b9ca0530be46`
and its Git blob is `e520e9d97dff3b5c031a9db0f7420d7d4cb81527`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels     | Printed listing and pinned source                                                                                                                                                                                                                     |
| ---------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 160        | For replies other than `NO`, the printed test repeats the prompt if the reply differs from `YES`. The pin repeats it for `YES` itself.                                                                                                                |
| 520, 600   | At 520 the print closes the `C(10+L)` lookup and separates it from `TAB(6)` with a semicolon. The pin has `;,` in place of `);`. The pin omits the half-back option at 600. Both printed sample charts show that option.                              |
| 830, 940   | The printed runback and play prompts end their `PRINT` statements with semicolons. The pin drops both semicolons and puts a colon inside the play prompt. In the sample, the input question mark and reply follow each prompt on the same output row. |
| 895        | The printed goal-distance test multiplies `Y(T)` by 10 inside the parentheses and uses `>=` against `X(T)`. The pin adds 10 there and tests equality.                                                                                                 |
| 1000       | The printed yardage formula takes the difference between `A(P1)` and `B(P2)`. The pin looks up both values in `R`, which the pin has not declared as an array.                                                                                        |
| 1110, 1190 | The printed goal-line test goes to the touchdown at 1320. The pin targets absent label 1330. The pin also repeats the entire punt line at 1190. The print has one 1190.                                                                               |
| 1440       | The print computes `R` from field position and `RND(0)`, dividing by the random divisor `K` set at 1430 before updating the position at 1460. The pin skips label 1440.                                                                               |
| 1780       | The fifteenth Team 2 data value is `9` in print and `3` in the pin. The pin repeats `3` and omits `9`. The sample chart uses `9` for Left Curl and `3` for Bomb.                                                                                      |

[Listing][listing] · [Sample][sample] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw the same first
`BasicSyntaxError` within each profile on the unmodified pin. Physical lines
and columns are one-based. Offsets are zero-based.

| Profile                                 | Code                       | Message                                         | BASIC label | Line | Column | Offset |
| --------------------------------------- | -------------------------- | ----------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`                                | `UNEXPECTED_CHARACTER`     | `Unexpected character "\\"`                     | 145         | 15   | 10     | 585    |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0` | `UNSUPPORTED_LEXICAL_FORM` | This historical lexical form is not implemented | 145         | 15   | 10     | 585    |
| `edusystem-30`, `edusystem-30-mark`     | `INVALID_NUMBER`           | `Invalid decimal literal ".35THEN1735"`         | 1690        | 158  | 11     | 6307   |

The diagnostics at 145 flag the backslash between two `PRINT`
statements. Both sources use that separator. The EduSystem profiles flag
the compact decimal and branch keyword at 1690. The print also runs those
characters together. The native result matches the original inventory
entry. [Listing][listing] · [Pinned source][source] · [Native inventory][inventory]

## Printed sample and replay limits

The player first answers `YES` to instructions. The transcript shows
`STOP AT LINE 280`, `READY` and the `RUNNH` command. The player then answers
`NO` and sets a score limit of 28. The game prints both teams' play charts. Team 2
receives a 53-yard kickoff on the 93, accepts the runback and gains 10 yards
to the 83. The first three offensive and defensive input pairs are `19,11`,
`3,8` and `8,10`. The sample shows a four-yard completion, an incompletion
and an eight-yard run. It ends with Team 2 still in its opening possession
after three incompletions from the 49. Page 106 begins FURS.
[Sample][sample] · [Next page][next]

A historical replay needs evidence for the behavior of `RANDOMIZE` and
`RND(0)`, same-line flow with backslashes and implicit assignments, and the
`READ` loop and indexed assignments that build the play maps. It also needs
line and column positioning for `TAB`, adjacent `PRINT` items and input echo,
including the yard marker and the runback prompt. Score-limit termination,
kicking and scoring beyond the opening possession, and monitor behavior
after stopping still need original-interpreter evidence.
[Listing][listing] · [Sample][sample] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[footbl]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=103
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=104
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=105
[next]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=106
[footbl-review]: footbl-source-review.md
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L60
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/fotbal.bas
[inventory]: classic-games-inventory.md
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
