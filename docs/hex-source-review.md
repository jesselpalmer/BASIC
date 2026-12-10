# HEX source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Jeff Dalton
of Northfield–Mt. Hermon School on printed/PDF page 122. It traces the learning
method to the March 1962 _Scientific American_ column “Mathematical Games.”
The description says HEX keeps board positions and candidate moves in a string
array and removes moves that led to defeats. The computer limitations note
explicitly names BASIC-PLUS for DIGITAL RSTS-11 and RSTS/E and explains the
`!` comment and `&` print abbreviations. The listing and sample are both
on printed/PDF page 123. The interpreter revision and terminal configuration
remain unidentified. [Scan imprint][imprint] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `hex.bas` matches the corresponding upstream archive member byte
for byte. It has 4,201 bytes and 80 physical lines, SHA-256
`e51501edcd3abfb50dc9e3534aaa4d230a52fe97003059a26dd280323ec82d38`,
and Git blob `5b49ed4f5ffbc2bde8686fcbce53a793f2d6eb78`.
[Pinned source][source] · [Pinned archive][archive]

## Selected transcription differences

| Labels                | Printed and pinned source                                                                                                                                                                                                                                                                                                                              |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 105                   | The printed `NUM$` call takes the integer argument `X%`. The pin passes `X$`.                                                                                                                                                                                                                                                                          |
| 120                   | The printed initial board has three computer pawns in a nine-character string, consistent with the sample. The pin adds a fourth asterisk.                                                                                                                                                                                                             |
| 210, 230              | The printed input check calls `FNN$` with `A%` and `B%`. The pin drops the function suffixes and passes `A$` for the first argument. The board update also substitutes `A$` for `A%`.                                                                                                                                                                  |
| 310, 320              | The print assigns the cached entry `P$(C%)` to `C$` and extracts its move list starting at character 11. The pin assigns `PS(C%)` to `C%` and starts extraction at character 1. The pin also drops the integer suffix from `NEXT C%`.                                                                                                                  |
| 410, 420              | The printed selection loop tests `M$` for remaining moves and stores the destination in `B%`. The pin tests `MS` and stores the destination in `B$`.                                                                                                                                                                                                   |
| 500                   | The printed search uses the move string `K$` inside the cached entry `P$(K%)`. The pin uses the numeric array index `K%` as the search term.                                                                                                                                                                                                           |
| 2010, 2035, 2040–2080 | The print labels the last capture check 2040, the closing `NEXT` 2050, and the return 2060. The pin renumbers those lines to 2060, 2070, and 2080 while leaving both branches to 2050. Its cache-insertion line also changes the test from nonempty `M$` to `MS$` greater than the empty string and passes `P$` to `FNN$` where the print passes `P%`. |

[Listing][listing] · [Pinned source][source]

## Public preparation diagnostics

At BASIC revision `fdd1e1769ef8fc8fcab4ea42ff4d476d0680904e`,
public `parseProgram` and `new Basic(undefined, {dialect}).reset(source)`
report identical first diagnostics per profile on the exact pinned bytes.
Physical lines and columns are one-based. Character offsets are zero-based.

| Profile                | Diagnostic                         | Source location                                                                                     |
| ---------------------- | ---------------------------------- | --------------------------------------------------------------------------------------------------- |
| `native`               | `UNEXPECTED_CHARACTER` on `!`      | Label 1, line 1, column 3, offset 2                                                                 |
| `basic-plus-v4a12-ma2` | `INVALID_LABEL` on `'MATHEMATICAL` | Indented continuation of the label 2 comment, diagnostic label `null`, line 3, column 9, offset 140 |
| `edusystem-30`         | `UNEXPECTED_CHARACTER` on `!`      | Label 1, line 1, column 3, offset 2                                                                 |
| `edusystem-30-mark`    | `UNEXPECTED_CHARACTER` on `!`      | Label 1, line 1, column 3, offset 2                                                                 |
| `altair-8k-4.0`        | `UNEXPECTED_CHARACTER` on `!`      | Label 1, line 1, column 3, offset 2                                                                 |

The pinned source stops at preparation in all five profiles. The MA2 result
locates the first rejected physical line in the pin. The book leaves the
original continuation encoding and BASIC-PLUS release unspecified.
[Native inventory](classic-games-inventory.md) · [Listing][listing] ·
[Pinned source][source]

## Printed sample and interpreter dependencies

The printed listing uses integer suffixes, a string array, concatenation
and substring functions, single-line and block string-valued `DEF`
functions, `RANDOMIZE` and bare `RND`, paired numeric `INPUT`,
and a postfix `IF` on the cached move update at 500. Its output uses
`&`, adjacent print items and `CHR$(9%)`. The cache count is initialized
before the replay target, so the listing carries its learned state across
games in one session. [Listing][listing]

The sample answers `Y` to the instructions prompt and shows board
numbering, three printed rows per board, and comma-separated move input.
It excerpts games 1, 4 and 8, showing a player win, a computer win when the
player cannot move, and a computer win on a move. The final score is five
player wins and three computer wins, followed by `NO` at the replay prompt
and `READY`. A full transcription comparison and execution on an identified
historical revision remain open, including the RNG sequence, the invalid-move
retry, computer resignation and the move-cache update across intervening games.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=122
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=123
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L69
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hex.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
