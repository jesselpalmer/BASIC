# SPACWR source review

The March 1975 third printing of _101 BASIC Computer Games_ indexes SPACWR on
printed/PDF page 4 and points to the description on page 201. The description
credits Mike Mayfield of Centerline Engineering as the original author and
Mary Cole as the modifier. The listing credits Leo Laverdure, Ira Potel, Mary
Cole, and Dave Ahl of Digital for debugging and minor revisions. The printed
pages leave the machine, dialect, interpreter release, and terminal
configuration unidentified. BASIC-PLUS is the upstream index's dialect hint.
Its page 210 points to the STOCK listing in this printing. SPACWR's numbered
listing occupies pages 202–204, from label 100 through 6510, and page 204 also
contains the sample. The upstream filename is `spcwar.bas`. [Scan imprint][imprint] ·
[Printed index][index] · [Description and credit][credit] · [First listing page][listing] ·
[Listing continuation][continuation] · [Listing end and sample][sample] ·
[Page 210][stock] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `spcwar.bas` matches the archive member byte for byte. It has
18,001 bytes and 539 numbered physical lines, with 538 line feeds and no final
newline. Its SHA-256 is
`5b64b09daf9eb56abcbab41366d7280eb81806431e2580ef132212a3048693e0`
and its Git blob is `9a09fe528f3777bcae9f0412e558bc5686f01ec2`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels                                | Printed and pinned source                                                                                                                                                                                                                                                    |
| ------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 120                                   | The printed credit says `MINOR REVISIONS`. The pin spells the first word `MINO`.                                                                                                                                                                                             |
| 780, 4000, 4040                       | The printed mission introduction and two outcome messages extend onto a second printed row. The pin places each complete statement on one physical line.                                                                                                                     |
| 4445–4515, 4795                       | The printed long `PRINT USING` argument lists span indented rows. The pin places each numbered statement on one physical line. The upstream notes describe joining the printed rows around label 4400. The paper does not resolve the original file's continuation encoding. |
| 5960, 6330–6340, 6360–6370, 6390–6400 | The printed instructions show horizontal indentation within quoted text. The pin uses literal horizontal tab bytes in the course diagram caption and in the indented library-computer explanations. The paper does not identify the bytes used for that indentation.         |

The scan also confirms the statement separator at 180, the multi-target string
assignment at 240, and the compact `1TO8` in the loop at 500. The selected
comparison leaves faint glyphs and exact spacing elsewhere in the listing
unresolved. [First listing page][listing] · [Listing continuation][continuation] ·
[Listing end][sample] · [Pinned source][source] · [Upstream notes][notes]

## Public preparation diagnostics

On BASIC revision `13a6a5732e0645b46ae8cfd297d372986c137eb3`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw the same first
diagnostic in each profile for the exact pinned bytes. Physical lines and
columns are one-based, and offsets are zero-based.

| Profile                | Code                       | Message                                                | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ------------------------------------------------------ | ----------: | ---: | -----: | -----: |
| `native`               | `INVALID_NUMBER`           | `Invalid decimal literal "1TO8"`                       |         500 |   30 |     11 |   1142 |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` | `Expected a historical assignment target or statement` |         240 |   11 |      5 |    434 |
| `edusystem-30`         | `INVALID_NUMBER`           | `Invalid decimal literal "1TO8"`                       |         500 |   30 |     11 |   1142 |
| `edusystem-30-mark`    | `INVALID_NUMBER`           | `Invalid decimal literal "1TO8"`                       |         500 |   30 |     11 |   1142 |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `Expected a historical assignment target or statement` |         240 |   11 |      5 |    434 |

All five profiles stop during preparation. The native inventory records the
earlier delimiter failure at 180 under its historical baseline revision.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and interpreter dependencies

The sample starts with a mission to destroy 12 ships in 30 stardates with
three starbases. It shows short- and long-range scan layouts, shield allocation,
the library computer's direction and distance calculations, two successful
torpedo tracks, and a navigation shutdown at sector `8, 1.5`. An 8-by-8
cumulative record precedes the status report, which gives six ships,
22 stardates, and three starbases left. The final repair table shows
`2.73447` for the long-range sensor.
[Listing end and sample][sample]

The listing uses `RANDOMIZE` and `RND(1)`, `TIME(0)` for elapsed mission
time, multi-target assignments with scalar and indexed targets, compact
`FOR` forms, colon-separated statements, chained `OR` tests, and `**`
exponentiation. It uses `MAT ... = ZER` on the implicit repair vector `D`,
declared matrix `K(3,3)`, and declared scan vector `N(3)` at 450, 910, and 2400. Map updates use `LEFT`, `MID`, and `RIGHT` without a suffix.
The listing accepts prompted input, including four comma-separated coordinates
at 4990. It uses `&` as print shorthand and dynamic `PRINT USING` images
with string and numeric fields. Labels 4475–4476 and 4485–4486 assemble
coordinates on the same output row.
[First listing page][listing] · [Listing continuation][continuation] ·
[Listing end][sample] · [Matrix inventory](classic-mat-inventory.md)

Historical replay still needs an identified interpreter, RNG and clock
behavior, and a terminal reference for input echo and formatted field spacing.
The printed sample leaves the opening instructions, docking, victory, defeat,
and replay to be checked on the historical interpreter.
[Listing end and sample][sample] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[index]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=4
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=201
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=202
[continuation]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=203
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=204
[stock]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=210
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L107
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L43
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/spcwar.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
