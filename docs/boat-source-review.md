# BOAT source review

The March 1975 third printing tentatively credits an unnamed student at the
University of Georgia in Athens, Georgia. The description and credit are on
page 43. Page 44 contains the complete numbered listing and a sample run.
Printed and one-based PDF page numbers agree. The description, listing and
sample leave the original computer and interpreter unidentified.
[Scan imprint][imprint] · [Description and credit][credit] · [Listing and sample][listing]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `boat.bas` byte-matches the archive member at commit
`45f75052be3f436f2e575f58d4aa611484268227`. It has 4,063 bytes, 119 physical
lines (114 numbered and five trailing blank), Git blob
`e4b41c0aca0424ad081ff7fde11f94c2e634e247` and SHA-256
`7b2adca706bf02ce937112654d66cccbe17e8798265ef95800d74724a6307f94`.
[Pinned source][source]

## Selected transcription differences

| Labels        | Printed and pinned source                                                                                                                                                                                    |
| ------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 330, 340      | The print uses `ATN(50/R)` and assigns the converted angle to `D3`. The pin uses `ATN(S/R)` and assigns to `D`. Both versions read `D3` at 346 and take the player's input into `D` at 350.                  |
| 360, 370, 380 | The print computes `R8` with `S/COS(Z)` and `Y3` with `R8*SIN(Z)`. The pin uses `R*COS(T)` and `R8*SIN(T)` respectively. Both use `R8*SIN(T)` for `Y9` at 380.                                               |
| 390–420       | The print uses `Y3` as the base for the four hit thresholds. The pin uses `Y8` in all four assignments.                                                                                                      |
| 660           | The print has one damage-counter increment. The pin repeats label 660 and its statement on successive lines.                                                                                                 |
| 1802–1804     | The print puts the third sinking-picture row at 1802 and the row of asterisks at 1803, followed by a bare `PRINT` at 1804. The pin moves the picture rows to 1803 and 1804 and omits that blank output line. |

Some rightmost characters of the wide picture rows overstrike one another in
the printed listing, including at 790 and 810–820. Upstream describes the
graphics spacing as a reconstruction. The sample supplies visible spacing for
the pictures it prints, including two hit pictures, and leaves the other wide
rows only partially recoverable from the listing.
[Listing and sample][listing] · [Pinned source][source] · [Upstream notes][notes]

## Sample and runtime dependencies

The sample accepts `YES` for instructions and shows a vulnerable hit, a miss
with a countershot the submarine survives, then a second vulnerable hit and
the gunboat sinking picture. The replay prompt accepts `NO` on the same line and
the terminal returns to `READY`. The sample shows two vulnerable-hit pictures
with different hull rows. The hull-damage, submarine-loss and affirmative
replay paths still need reference observations. The displayed angle bounds agree
with the printed calculation at 330–346 using the sample's displayed speeds.
[Listing and sample][listing]

Replay depends on `RANDOMIZE` at 120, 220 and 530, `RND(0)` at 140, 240 and
540, and trigonometric and comparison behavior. The sample shows selected
values and outcomes and leaves the seed and any discarded draws unstated.
Output also depends on the same-line input prompts at 10 and 1900, numeric
spacing and the literal spaces in the pictures. The original interpreter and
its full terminal and RNG behavior remain open. [Listing and sample][listing]

## Public preparation diagnostics

On interpreter commit `0094a8f6df9717f9e4a64eeea1f455fa74d216c9`, the exported
`parseProgram` and `Basic.reset` throw the same first syntax diagnostic for the
unmodified pin within each selected public profile. Source line and column
are one-based and the offset is zero-based.

| Profiles                                      | Diagnostic                 | BASIC label | Source line | Column | Offset | Source form |
| --------------------------------------------- | -------------------------- | ----------- | ----------- | ------ | ------ | ----------- |
| `native`, `edusystem-30`, `edusystem-30-mark` | `INVALID_LABEL`            | `null`      | 92          | 1      | 2903   | `820PRINT"` |
| `basic-plus-v4a12-ma2`                        | `UNSUPPORTED_FUNCTION`     | 330         | 34          | 11     | 1208   | `ATN`       |
| `altair-8k-4.0`                               | `UNSUPPORTED_LEXICAL_FORM` | 300         | 31          | 5      | 1099   | `GO TO`     |

The print also uses the compact label at 820, the intrinsic name at 330 and
the spaced jump at 300. These diagnostics establish current preparation
limits. Historical interpreter acceptance and behavioral replay remain open.
[Listing and sample][listing] · [Pinned source][source] · [Corpus ledger](classic-games-ledger.json)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=43
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=44
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/boat.bas
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L35
