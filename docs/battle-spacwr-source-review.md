# BATTLE source review and SPACWR provenance

This review uses the [March 1975 third printing][book], SHA-256
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
Printed page numbers match the one-based PDF pages cited below. Both pinned
sources match their byte counts, line counts and hashes in the
[corpus ledger](classic-games-ledger.json).

## BATTLE

Page 34 credits Ray Westergard at the Lawrence Hall of Science, University of
California, Berkeley. The introductory remarks identify the author and
institution. The description and listing leave the machine and interpreter
unspecified. The upstream HP hint remains a candidate. [Description][battle-title]
· [Listing and sample][battle-listing] · [Pinned source][battle-source]

All 163 labels from 10 through 1630 align across the two columns of page 35
and the pinned listing. The scan confirms these differences in operator
spelling, control flow and output.

| Labels             | Printed listing                                            | Pinned transcription                                                                     |
| ------------------ | ---------------------------------------------------------- | ---------------------------------------------------------------------------------------- |
| 180, 380, 580      | The branch condition is `M>1`.                             | Each condition is `M=1`.                                                                 |
| 250, 650           | Both conditions use `Z=1`.                                 | Both conditions use `Z<1`.                                                               |
| 410, 500, 820, 910 | The second comparison compares two array cells using `=`.  | The second comparison uses `<>`.                                                         |
| 480, 890           | The coordinate checks use equality at each boundary.       | The coordinate checks use `>` at each boundary.                                          |
| 1190               | The final comparison uses `#`.                             | The final comparison uses `<>`.                                                          |
| 1200               | The three conjuncts use `Y>0`, `Y<7` and integer equality. | They use `Y<0`, `Y>7` and integer inequality. The first two conditions cannot both hold. |
| 1500–1510          | The third count and its label appear at 1510.              | The same output fields appear at both 1500 and 1510.                                     |

The print also confirms square brackets for array references, the computed
`GOTO ... OF` form at 140, infix `MIN` and `MAX`, and the numbered `MAT` forms
in the [matrix inventory](classic-mat-inventory.md). The sample shows six values
on each matrix row and includes input and result messages. The sample ends
before the program's terminal outcomes. An interpreter reference is still
needed for operator spelling, matrix formatting, input validation and output.
[Printed listing and sample][battle-listing]

## SPACWR

The [SPACWR source review](spacwr-source-review.md) verifies the printed credit
and listing on pages 201–204 and records the pin differences, public
diagnostics, and sample. The upstream page 210 points to STOCK in this scan.

[book]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf
[battle-title]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=34
[battle-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=35
[battle-source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/battle.bas
