# SPLAT source review

The third printing of _101 BASIC Computer Games_, dated March 1975 on
printed/PDF page 2, indexes SPLAT on page 5. The description and author
credit are on printed/PDF page 205. It credits John F. Yegge of Oak Ridge
Associated Universities, Oak Ridge, Tennessee. The complete numbered listing
(30–9999) and the sample are on printed/PDF page 206. The description, listing,
and sample give no explicit computer, interpreter, or version. The upstream
README's `EduSystem ?` remains a tentative hint.
[Imprint][imprint] · [Contents][contents] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
Its `splat.bas` member has 4,918 bytes and 122 numbered physical lines,
each ending in LF. The member's SHA-256 is
`94d5d9057ecb2b7eaf34662846f73ff4164461acad25bce04220add47f550c99`
and its Git blob is `ece68bd0b796d3cc95218cc5fd8344132ac0879c`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels        | Printed and pinned source                                                                                                                                                                                                                                                    |
| ------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 95, 119       | The printed welcome encloses `SPLAT` in apostrophes. The pin has `ISPLAT!`. The leading space before `SELECT` in the printed prompt appears after its `S` in the pin.                                                                                                        |
| 118           | The printed altitude expression places `+1000` inside `INT`. The pin places it after the closing parenthesis.                                                                                                                                                                |
| 125, 131, 145 | The printed velocity and acceleration assignments add one random adjustment and subtract another. The pin uses multiplication for the first adjustment in all three lines, replaces the subtraction with `=` at 125 and 131, and spells the velocity assignment `V#` at 131. |
| 150           | The printed planet selector runs directly into the computed `GOTO` with its ten targets. The pin inserts a backslash before `GOTO`.                                                                                                                                          |
| 219           | The printed table rules consist of equals signs, as in the sample. The pin uses asterisks.                                                                                                                                                                                   |
| 310, 405      | The printed transition to the terminal-velocity branch tests `I>V/A`. The pin includes equality. The printed second loop starts with `FOR I=I`, carrying over the current value of `I`. The pin starts from `1`.                                                             |
| 510, 650–690  | The print initializes `K` with `K=0` and ranks using `K-K1` against each threshold. The pin shows `K#0` and substitutes `K=K1` in all five comparisons.                                                                                                                      |
| 1010, 2000    | The print separates the impact time and `SPLAT` with a comma at 1010. The pin uses a period. The pin also inserts a question mark inside the replay prompt at 2000. The printed sample shows a question mark after the prompt.                                               |

The scan confirms channel `1%` in the opening, file-backed dimension, and
closing statements at 30, 40, and 2046. The backslashes separating other
statements and the `ELSE IF` forms at 120 and 140 also appear in print. The
comparison identifies specific differences and leaves the original machine
file and exact terminal spacing open. [Listing and sample][listing] ·
[Pinned source][source]

## Public preparation diagnostics

On BASIC revision `c7bb9af84f36f15010ccf51ad776ff4399f2c1e4`, the exported
`parseProgram(source, {dialect})` and `Basic.reset(source)` produce the same
first `BasicSyntaxError` for the exact archive member in each profile.
Physical lines and columns are one-based. Offsets are zero-based.

| Profile                | Code                       | Message                                    | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ------------------------------------------ | ----------: | ---: | -----: | -----: |
| `native`               | `UNEXPECTED_CHARACTER`     | `Unexpected character "%"`                 |          30 |    1 |     31 |     30 |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` | `Unsupported or misplaced historical word` |          30 |    1 |      4 |      3 |
| `edusystem-30`         | `UNEXPECTED_CHARACTER`     | `Unexpected character "%"`                 |          30 |    1 |     31 |     30 |
| `edusystem-30-mark`    | `UNEXPECTED_CHARACTER`     | `Unexpected character "%"`                 |          30 |    1 |     31 |     30 |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `Unsupported or misplaced historical word` |          30 |    1 |      4 |      3 |

All five profiles reject the program during preparation. The reset probe
observed zero host calls for output, input, random numbers, and program loads.
The native result matches the earlier inventory baseline at label 30.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay requirements

The printed sample declines manual velocity and gravity on three jumps. The
first sets an 8-second timer above Mercury at 9,297 feet. At 8 seconds the
table shows 8,905.09 feet remaining, the chute opens, and the output reports
rank 9 among 14 prior successful jumps. The second sets an 80-second timer
above Mercury at 5,884 feet and reports impact at 31.6066 seconds. The third
sets an 18-second timer above Neptune at 5,189 feet and reports impact at
16.2678 seconds. Both impacts show different messages and another chance.
All three answers to the replay prompt are `YES`. The sample ends at the
third answer. [Listing and sample][listing]

The source opens `PARACH.UTE` on channel `1%` and binds `A(4000)` to it at
label 40. It scans earlier entries, writes the successful jump's remaining
distance at 620, and closes the file at 2046 on exit. The pinned archive
contains no `PARACH.UTE` member. Reproducing the printed rank requires evidence
for the initial history, file-backed `DIM` storage, and persistence on the
original system. The repository's archived sequential-channel probes cover
explicit input and output modes. SPLAT's mode-less `OPEN` and file-backed
array still need verification. [Description][credit] · [Listing][listing] ·
[Pinned archive][archive] · [Sequential file probes](rsts-v4a-ma2-file-channels.md)

Historical replay also needs the interpreter's `RANDOMIZE` and `RND(1)` /
`RND(0)` behavior, numeric formatting and comma print zones, and prompt echo.
The visible sample gives checks for the automatic choices, successful chute
opening, and impacts. The manual choices, transition to terminal velocity,
file updates across runs, and the replay exit still require behavior evidence.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[contents]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=5
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=205
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=206
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L108
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/splat.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
