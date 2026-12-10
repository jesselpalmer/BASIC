# PIZZA source review

The March 1975 third printing of _101 BASIC Computer Games_ places the
description and source note on printed/PDF page 167. The note gives the
University of Georgia in Athens, Georgia, as the apparent origin and
says the author is unknown. Page 168 contains the numbered listing and
sample run. The pages leave the original machine, BASIC dialect, and
interpreter revision unidentified. [Scan imprint][imprint] ·
[Description and source note][credit] · [Listing and sample][listing] ·
[Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `pizza.bas` matches its archive member byte for byte. It has
2,345 bytes and 65 physical lines, with 64 line feeds and no final newline. Its SHA-256 is
`8121dd57f5348872774e2e3173ee0b4ef09199636facc4880513dea1113d45cf`
and its Git blob is `fc2731bf91ffdb44c76f902df61b6ad4bb18662d`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Label | Printed and pinned source                                                                                                                                                                                               |
| ----- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10    | The print declares `A$(26)` as a string array. The pin declares `A%(26)` as an integer array. Both versions also use scalar `A$` for text responses and the separately declared numeric array `A(10)` for paired input. |
| 650   | The printed directions use “would be” in the example answer. The pin uses “should be”. The sample follows the printed wording.                                                                                          |
| 700   | The printed start message and the sample use two exclamation marks. The pin uses three.                                                                                                                                 |

[Listing and sample][listing] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `fe8e50869ec87716deb94f692851e4b1c95de97f`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw the same first
syntax diagnostic in each profile for the exact pinned bytes. Physical
line and column are one-based, and offset is zero-based.

| Profile                | First diagnostic                                | BASIC label | Line | Column | Offset |
| ---------------------- | ----------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `UNEXPECTED_CHARACTER` on `%`                   | 10          | 1    | 9      | 8      |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_MA2_ARRAY_DECLARATION` at `A%(26)` | 10          | 1    | 8      | 7      |
| `edusystem-30`         | `UNEXPECTED_CHARACTER` on `%`                   | 10          | 1    | 9      | 8      |
| `edusystem-30-mark`    | `UNEXPECTED_CHARACTER` on `%`                   | 10          | 1    | 9      | 8      |
| `altair-8k-4.0`        | `UNSUPPORTED_STATEMENT` on `RANDOMIZE`          | 20          | 2    | 4      | 42     |

The diagnostics apply to preparation of the pin. The declaration at label
10 differs in the print. Both sources use `RANDOMIZE` at label 20.
[Pinned source][source] · [Listing][listing] ·
[Native inventory](classic-games-inventory.md)

## Printed sample and interpreter dependencies

The sample shows a coordinate map, the optional directions, and five
completed deliveries. Two orders receive an incorrect coordinate pair
and prompt again for the same destination. The sample ends with a
negative reply at the replay prompt, a farewell, and `READY`.
[Listing and sample][listing]

The listing uses string `DATA` and indexed `READ`, `RANDOMIZE` and
bare `RND`, paired numeric input into array elements, and adjacent print
items. Same-line prompt and output spacing depend on the historical
terminal behavior. Original-interpreter replay remains open, including
RNG seeding and the paths for declining directions, providing
out-of-range coordinates, and accepting a replay.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=167
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=168
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L90
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/pizza.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
