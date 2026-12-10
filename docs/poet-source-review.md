# POET source review

Printed and PDF page 169 of the March 1975 third printing of _101 BASIC
Computer Games_ gives both POETRY and POET their own descriptions and
credits under a shared heading. The POET entry describes random verse built
from twenty Poe-inspired phrases in four groups of five. It identifies the
original author as unknown and credits Jim Bailey, Peggy Ewing, and Dave Ahl
of DIGITAL with reworking the program. H. David Crockett is credited for
POETRY, whose listing and sample follow on page 170. POET's listing and sample
are on page 171. [Scan imprint][imprint] · [Descriptions and credits][credits] ·
[POETRY listing][poetry] · [POET listing and sample][listing]

The inspected pages leave POET's machine, BASIC dialect, and interpreter
revision unidentified. The upstream index gives `EduSystem ?` as a tentative
hint. [Descriptions and credits][credits] · [POET listing][listing] ·
[Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `poet.bas` matches its archive member byte for byte. It has
1,412 bytes and 34 physical lines, with 33 line feeds and no final newline.
Its SHA-256 is
`42905382b7d0c768bc20165affd6c624b79d7b7d6eff39568033f8876d8c1217`
and its Git blob is `36f1224404c7e886a94d697dcda40a3b7bea9103`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC label | Printed and pinned source                                                                                                                                                                                    |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 104         | The printed string reads `PHOPHET`. The sample shows that spelling three times. The pin reads `PROPHET`.                                                                                                     |
| 112, 113    | The printed backslash follows each closing quote directly. The pin inserts one source space between the closing quote and backslash on each line. The backslash and `GOTO 212` are present in both versions. |

[POET listing and sample][listing] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `13a6a5732e0645b46ae8cfd297d372986c137eb3`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw identical first
syntax diagnostics per profile on the exact pinned bytes. Physical line and
column are one-based. Offset is zero-based.

| Profile                | Diagnostic code            | Message                                           | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `UNEXPECTED_CHARACTER`     | `Unexpected character "\\"`                       | 112         | 10   | 52     | 410    |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` | `This historical lexical form is not implemented` | 112         | 10   | 52     | 410    |
| `edusystem-30`         | `EXPECTED_TOKEN`           | `Expected ( after RND`                            | 210         | 25   | 32     | 1089   |
| `edusystem-30-mark`    | `EXPECTED_TOKEN`           | `Expected ( after RND`                            | 210         | 25   | 32     | 1089   |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `This historical lexical form is not implemented` | 112         | 10   | 52     | 410    |

The two EDUSYSTEM-30 profiles point to `>` immediately after bare `RND`.
The other profiles point to the backslash at label 112.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and remaining evidence

The sample shows generated verse with commas, indented lines, and blank lines
between groups of output. The page ends in verse with no terminal prompt or
recorded stop. The description gives rates of 19% for commas, 22% for
indentation, and 18% for new paragraphs, with a paragraph break at least every
20 phrases.
[Descriptions and credits][credits] · [POET listing and sample][listing]

Whole-listing certification, original-system attribution, required interpreter
features, and behavioral acceptance remain open. Historical replay needs the
seeding and bare `RND` behavior used at labels 90, 210, 212, and 215, nested
`IF`/`ELSE` and the scope of backslash-separated statements, the output spacing
of semicolon-terminated `PRINT`, and the `ON J GOTO` dispatch at label 240.
The branch at label 270 resets counters and jumps to 110, so the finite printed
sample does not establish how the terminal session ended.
[POET listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credits]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=169
[poetry]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=170
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=171
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L92
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poet.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
