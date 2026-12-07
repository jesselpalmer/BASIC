# BANNER source review

The March 1975 third printing credits Daniel R. Vernon of Butler Senior High
School and identifies DIGITAL EduSystem 50 as the system for which BANNER was
written. Page 24 calls out the `LINPUT` statement at label 240 as a portability
requirement. Page 25 contains the listing, dated `2/1/73`, and the sample run.
Printed and PDF page numbers agree. [Scan imprint][imprint] ·
[Description and attribution][description] · [Listing and sample][listing]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `banner.bas` has 4,502 bytes and 99 physical lines, including its
last line without a terminating newline. Its SHA-256 is
`526a9eaa9840ee50392ec9fdc9c8553f18075d36fa0c47f46438a9dd96347ee0`.
The Git blob is `0497d5eec6ddb942415ad9439010ee47c66d4be8`. [Pinned source][source]

## Selected transcription differences

| Label         | Difference in the pinned source                                                                                                                                               |
| ------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 190           | The first array declaration loses the `$` in `G$(6)` and repeats the later numeric `G(6)` declaration.                                                                        |
| 200, 345      | The pin removes the trailing prompt semicolon at 200. At 345 it removes the separator between the two `G$` items and adds a trailing semicolon.                               |
| 250           | The destination index is `X+6*Y` in the pin and `X*6-6+Y` in the print.                                                                                                       |
| 300           | The pin replaces the equality comparisons against 46 and 36 with greater-than comparisons. The first change sends letter and digit codes to 345 before the computed dispatch. |
| 500           | The middle subroutine call targets 780 in the pin and 700 in the print.                                                                                                       |
| 700, 740, 920 | The pin omits the first `PRINT` at 700, which uses `TAB(S)` and two `G$` items. At 740 and 920 it substitutes `TAB(3)` for the first `TAB(S)`.                                |
| 710           | The pin compares `A=1`, while the print tests `A<1`.                                                                                                                          |
| 860           | The pin drops the final semicolon from the printed `PRINT` statement.                                                                                                         |
| 870, 910, 930 | The pin adds `L` to the leading number in each `TAB` expression, where the print multiplies that number by `L`.                                                               |
| 960           | The pin uses `STEP L+4/C` where the print uses `STEP L*4/C`. It also adds a trailing `PRINT` semicolon.                                                                       |

The sample enters height 4, width 3, and left margin 1 inch, with the message
`EDU 9`. The page shows separate large letter and digit blocks. The sample
provides a reference for terminal spacing and glyph output. [Listing and sample][listing]

## Input and execution evidence

Both copies use one `LINPUT` with nine indexed string targets. The August 1975
DEC _EduSystem-50 Users Guide_, §4.2.13.4, documents consecutive six-character
chunks from one terminal line, treats commas and quotes as data and shows unused
string targets receiving the empty string. The book describes messages up to 54
characters, corresponding to nine six-character targets. The later guide
specifies a 50-character line limit and a retry for longer input. The limits for
the BANNER revision still need execution evidence. The guide scan SHA-256 is
`20f1d21c1ca7767c1fa9012060cf61a518ddb33811b0c84dfbcb4e09e4d8f247`.
[Description][description] · [Guide edition][guide] · [Line input][line-input] ·
[Line limit][line-limit]

Labels 250 and 280 use `CHANGE` with indexed string operands. Label 270 uses
`CHANGE G TO G$` with a scalar string. The guide
§4.2.13.6 documents the string length in numeric element zero and six character
positions in elements one through six. That array convention and the terminal
`TAB` and `PRINT` layout need verification on the selected historical system.
[Listing][listing] · [CHANGE operand forms][change] · [CHANGE array layout][change-layout]

At `2ea47ee`, native parsing of the pin reports `UNEXPECTED_CHARACTER` at
label 200, physical line 11, column 42, offset 459, on the first backslash.
The selected `edusystem-30` profile gets as far as lexical analysis of label
250, where the compact numeric and loop tokens give `INVALID_NUMBER` at column
10, offset 701. A separate synthetic program with a string-array declaration
and a spaced `LINPUT` with two indexed targets reports `UNSUPPORTED_STATEMENT`
for `LINPUT` in both parsers. Native `INPUT LINE` takes a single string target.
The existing BANNER-derived probe covers computed dispatch in native BASIC.
The ledger retains `verifiedDialect: null` and `behaviorStatus: not-run` while
full EduSystem 50 replay and original interpreter identification remain open.
[Pinned source][source] · [Native inventory](classic-games-inventory.md) ·
[Native INPUT LINE](input-line.md) · [Dispatch probe](../scripts/package/fixtures/dispatch/README.md)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=24
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=25
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/banner.bas
[guide]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=2
[line-input]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=63
[line-limit]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=64
[change]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=65
[change-layout]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=66
