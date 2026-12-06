# BULL source review

The March 1975 third printing credits David Sweet of Dartmouth College for
BULL. Page 59 identifies a conversion to standard BASIC for DIGITAL
Timeshared-8 by Lexington High School students under Walt Koetke. The listing
and sample runs are on pages 60 and 61 respectively. The book gives no
interpreter revision or machine for Sweet's earlier source. Printed and PDF
page numbers agree. [Scan imprint][imprint] · [Description and credit][credit] ·
[Listing][listing] · [Sample runs][sample]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `bull.bas` has 4,866 bytes and 189 physical lines. Its SHA-256 is
`0d4de8f7cb5663bbcc49967c673da7baaaef6172f733f9185d9f0798c35c5a6f`.
[Pinned source][source]

## Selected transcription differences

| Label      | Printed and pinned source                                                                                                                                                                                                                     |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 940, 1230  | The printed expressions group the entire denominators, including the factor 5 at 940 and the product ending in `D(3)` at 1230. The pinned versions each omit the extra opening parenthesis after division and retain its closing parenthesis. |
| 1035       | The second computed-branch target is 1070 in the print and 1270 in the pin.                                                                                                                                                                   |
| 1100, 1120 | The print sends 1100 to 660 and 1120 to 970. The pinned file labels both transfers 1120 and omits 1100.                                                                                                                                       |
| 1390       | The printed square uses an up-arrow glyph and the formula ends in an overstruck area after a multiplication sign. The pin uses a caret and supplies `RND(0)` after the multiplication sign.                                                   |
| 1780       | The print compares `5=T`. The pin uses `5>T`.                                                                                                                                                                                                 |
| 2000       | The print branches to the `RETURN` at 2020. The pinned line branches to itself.                                                                                                                                                               |

The upstream notes describe the pinned formula at 1390 as an approximation
based on a two-line counterpart in another edition. The overstruck portion
of the scan leaves the exact printed factor unresolved. [Listing][listing] ·
[Pinned source][source] · [Upstream notes][notes]

## Selected-profile boundary

At `9f20f2c`, selected `basic-plus-v4a12-ma2` preparation of the unmodified
pin reports `UNSUPPORTED_LEXICAL_FORM` at label 1080, physical line 98,
column 16, offset 2539. The diagnostic points to `THEN` after a computed
`ON` selector. The printed line uses the same keyword and targets as the
pin, while other numbered lines use computed `ON` with `GOTO`. This locates
an unsupported form in the selected profile. The original Timeshared-8
interpreter behavior for that form still needs corroboration. The native
inventory diagnostic is from the historical parser baseline and points to
the caret at label 1390. [Listing][listing] · [Pinned source][source] ·
[Native inventory](classic-games-inventory.md)

The printed listing uses string array reads, `RANDOMIZE`, computed transfers,
and `RND(0)` in the legible `FNA` definition at label 1920. Page 61 gives two sample
runs, one ending on the first pass and one reaching pass eight. Both return
to `READY`. The spelling of the obscured formula, the interpreter revision,
and the execution behavior remain open. [Listing][listing] · [Sample runs][sample]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=59
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=60
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=61
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bull.bas
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L35
