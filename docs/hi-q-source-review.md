# HI-Q source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Charles
Lund of The American School in The Hague, Netherlands, on page 126. Page 127
contains the numbered listing and sample run. Page 128 starts HMRABI. The
printed and one-based PDF page numbers agree.
[Imprint][imprint] · [Description and credit][credit] · [Listing and sample][listing]

The reviewed scan has SHA-256
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The source tar's embedded Git commit is
`45f75052be3f436f2e575f58d4aa611484268227`, and the compressed archive has
SHA-256 `ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
Its `hi-q.bas` member matches the extracted copy byte for byte. The member has
3,379 bytes and 133 physical lines (132 numbered lines, one blank line, and no
final newline). Its Git blob is `1679ca080d0befa449750585a466d6fcb76473f5`
and its SHA-256 is
`08f884e5330f7ef500cb523372604000cc43bb6c7fd4b10c06df61bf2b821b14`.
[Pinned source][source] · [Commit archive][archive]

## Scan comparison

| Labels     | Printed and pinned source                                                                                                                                                                                                                |
| ---------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3          | The print declares the vector `B(70)`. The pin declares `B(7,8)`. Both listings subsequently use a single subscript for `B` and declare `T(9,9)`.                                                                                        |
| 31–32      | The print tests a product of three differences, such as `(R-4)*(R-5)*(R-6)`, against zero. The pin changes the outer two factors to equality expressions and adds the last of them. The same change appears in the tests on `R` and `C`. |
| 580, 600   | The printed `TAB` and character statements end with semicolons. The pin drops both semicolons, which affects whether the cells print on the same row.                                                                                    |
| 1080, 1170 | The print uses `<>` in the vertical move checks. The pin has `=<>` in both checks.                                                                                                                                                       |
| 1610       | The pin adds a trailing space to the string before the numeric score and a leading space to the string after it.                                                                                                                         |

The print at 1550 shows `C+` followed by an indistinct mark in the upper
bound. The pin reads `C+1`, which also appears clearly in the neighboring
loop at 1568. The printed bound at 1550 remains unresolved. Both listings
use `RESTORE` followed by `GOTO 25` at 1618, but label 25 is absent between
24 and 28. The sample ends before the replay prompt.
[Listing and sample][listing] · [Pinned source][source]

## Sample and language dependencies

The sample opens with a numbered cross-shaped board, then a compressed board
with 32 pegs and a center vacancy at position 41. It shows six accepted moves
with a board after each, in order 39 to 41, 22 to 40, 49 to 31, 47 to 49, 58 to
40 and 41 to 39. After the first move the board shows vacancies at 39 and 40
and a peg at 41. The printed excerpt covers horizontal and vertical moves in
both directions. Invalid input, game-over scoring and either replay response
still need reference observations. [Listing and sample][listing]

- The numbered board uses fixed spaces and blank lines at 4–18. The compact
  board uses `TAB(Y*2)`, semicolon continuation at 580 and 600, and one
  newline per row at 620. Its peg and vacancy glyphs are `!` and `O`.
  At 100 and 140, numeric `INPUT` uses prompt strings that omit the question
  marks visible in the sample. The responses appear on the prompt lines.
  [Listing and sample][listing]
- The board code needs array bounds and index handling, separate scalar
  and array uses of `B` and `T`, and default numeric values for unfilled
  positions in the input checks. A loop reads 33 board positions from the
  two `DATA` statements at 79 and 81. Move checks use division, `INT`,
  `ABS`, and comparisons. The subroutines use `RETURN` from within loops
  and can branch back to the input prompt on an invalid jump. Replay uses
  string `INPUT`, a direct comparison to `NO`, and `RESTORE`.
  [Listing and sample][listing]

The book's description, listing and sample leave the computer and interpreter
unnamed. Page 6-2 of the January 1973 DEC _EduSystem Handbook_ documents the
backslash separator for EduSystem 25. The TOWER and ROCKSP listings by Lund
have separately documented EDUSYSTEM-30 adaptations. Their original
interpreter attributions also remain open.
[Listing and sample][listing] · [DEC handbook][handbook] · [TOWER review](tower-edusystem30-review.md) · [ROCKSP review](rocksp-edusystem30-review.md)

## Public preparation diagnostics

At BASIC project commit `fdd1e1769ef8fc8fcab4ea42ff4d476d0680904e`, exported
`parseProgram(source, {dialect})` and `new Basic({}, {dialect}).reset(source)`
report the same first `BasicSyntaxError` for the unmodified pin within each
profile. The source line and column are one-based and the offset is zero-based.

| Profiles                                | Diagnostic                 | BASIC label | Source line | Column | Offset | Reported location                                                   |
| --------------------------------------- | -------------------------- | ----------- | ----------- | ------ | ------ | ------------------------------------------------------------------- |
| `native`                                | `UNEXPECTED_CHARACTER`     | 4           | 2           | 35     | 54     | First backslash                                                     |
| `edusystem-30`, `edusystem-30-mark`     | `EXPECTED_TOKEN`           | 31          | 23          | 9      | 892    | First `=` inside the parentheses, with message `Expected closing )` |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0` | `UNSUPPORTED_LEXICAL_FORM` | 4           | 2           | 35     | 54     | First backslash                                                     |

The backslash is visible at label 4 in the print. In the printed expression
at label 31, a minus sign occupies the place of the first `=` in the pin.
All five probes stop at preparation. Source certification, dialect attribution
and historical behavior remain open. [Listing and sample][listing] · [Corpus ledger](classic-games-ledger.json)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=126
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=127
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hi-q.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[handbook]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/EduSystem_Handbook_197301.pdf#page=250
