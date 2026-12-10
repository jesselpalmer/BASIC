# YAHTZE source review

The March 1975 third printing of _101 BASIC Computer Games_ gives the game
description and says the author is unknown on page 238. The listing runs
from pages 239 to 241, and the sample runs from pages 241 to 242. Printed
and one-based PDF page numbers agree. The book leaves the original machine,
BASIC dialect and interpreter revision unidentified. The upstream index
suggests BASIC-PLUS. [Scan imprint][imprint] · [Description and source note][credit] ·
[Listing start][first-listing] · [Listing end and sample start][sample-start] ·
[Sample end][sample-end] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `yahtze.bas` matches the archive member at commit
`45f75052be3f436f2e575f58d4aa611484268227` byte for byte. The archive SHA-256 is
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The file has 13,594 bytes and 558 numbered physical lines, with 557 line
feeds and no final newline. Its Git blob is
`8a5a99a4ec00c343e9b504422f394de8dc676a1b` and its SHA-256 is
`52f24c5eb310a323168ba0f77064424050704765096ee49d0d1e3dda3cd16391`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels                 | Printed and pinned source                                                                                                                                                                                                                                                          |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1150                   | For more than 15 players, the print branches to 1180, which calls the maximum-player message and returns to the question. The pin branches directly to 1140, the `INPUT`.                                                                                                          |
| 1250–1370              | The print initializes all 13 score categories for each player to `-5`. The pin assigns `5`. The later availability tests still expect `-5` in both versions.                                                                                                                       |
| 3740–3780              | The print starts the outer five-of-a-kind loop with `FOR O=1 TO 5`. The pin starts both loops with `FOR O1=1 TO 5`. Both compare `A(O)` with `A(O1)` and close the loops with `NEXT O1` and `NEXT O`.                                                                              |
| 5030–5560              | The printed instructions use distinct labels. The pin repeats 20 labels in three groups listed below. For example, the printed player limit is at 5030 and the win objective is at 5040. The pin places them at 5040 and 5060, and then repeats labels further down the paragraph. |
| 1760, 2200, 5590–5610  | Both sources call 5600 for help with the reroll count. The print puts the help prompt at 5600. The pin puts it at 5590 and has no 5600. The `.01` help reply uses this path in the sample.                                                                                         |
| 6160, 6170, 6178, 6180 | Both sources send category codes greater than 7 to 6180 for the second `ON ... GO TO` table. The print includes 6180. The pin puts the table at 6178 and leaves the branch to 6180. The sample's category summary includes entries from the second table.                          |

Each of the following labels occurs twice in the pin. The printed label 5560
is the closing instruction message. The pin also uses 5560 for an earlier
explanation of the Chance category. [Listing start][first-listing] ·
[Listing continuation][second-listing] · [Listing end][sample-start] ·
[Pinned source][source]

- 5080, 5100, 5120, 5140, 5160
- 5260, 5280, 5300, 5320, 5340
- 5380, 5400, 5420, 5440, 5460, 5480, 5500, 5520, 5540, 5560

## Public preparation diagnostics

On BASIC revision `13a6a5732e0645b46ae8cfd297d372986c137eb3`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw the same first
`BasicSyntaxError` in each profile for the exact pinned bytes. Physical
line and column are one-based, and offset is zero-based.

| Profile                | Diagnostic code            | Message                                  | Source at location        | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ---------------------------------------- | ------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `EXPECTED_TOKEN`           | Expected = after the variable name       | Comma after `DIMA(15,15)` | 1060        | 6    | 17     | 90     |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` | Unsupported or misplaced historical word | `RANDOM`                  | 1120        | 12   | 6      | 216    |
| `edusystem-30`         | `EXPECTED_TOKEN`           | Expected = after the variable name       | Comma after `DIMA(15,15)` | 1060        | 6    | 17     | 90     |
| `edusystem-30-mark`    | `EXPECTED_TOKEN`           | Expected = after the variable name       | Comma after `DIMA(15,15)` | 1060        | 6    | 17     | 90     |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | Unsupported or misplaced historical word | `CHANGE`                  | 1040        | 5    | 6      | 59     |

All three source forms also appear in the book. The inventory records the
earlier native-baseline rejection at label 1000. [Listing start][first-listing] ·
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay requirements

The sample shows the instructions, a two-player game with Dave and Ken,
selected rerolls, numeric help via `.01`, `SUMMARY`, `ZERO`, and the final
score report. Dave earns 40 for a large straight in round 1 and 25 for a
full house in round 2. After round 5, the sample jumps to Ken's turn before
the round 12 heading. It ends after round 13 with Dave winning 212 to 163.
The omitted turns and unspecified random state prevent a full replay from
the printed transcript alone. [Sample start][sample-start] · [Sample end][sample-end]

The sample shows two quirks also present in the listing. In round 12 Dave
gets 30 for a small straight on `4 3 2 2 2`. At 3620–3650 the listing checks
category availability and awards 30 without checking for a four-die sequence.
The summary text says 65 points are needed for the bonus, while the printed
description and the test at 4830 use 63. [Description][credit] ·
[Listing continuation][second-listing] · [Listing end][sample-start] ·
[Sample end][sample-end]

Historical replay needs the original behavior of `RANDOM` and repeated
`RND(-1)` calls, array-to-string `CHANGE` using element zero for the length,
the compact `DIM` and one- and two-subscript references to the same array
names, indexed string and numeric input, and `ON ... GO TO`. Terminal
comparison also depends on prompt continuation, numeric spacing and the
control characters assembled in `C$`. Exact historical preparation and
execution, including unshown turns and branches, remain open.
[Listing start][first-listing] · [Listing continuation][second-listing] ·
[Listing end][sample-start] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=238
[first-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=239
[second-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=240
[sample-start]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=241
[sample-end]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=242
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L124
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/yahtze.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
