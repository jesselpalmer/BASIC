# BLKJAC source review

Page 39 of the March 1975 third printing credits Digital Equipment
Corporation for BLKJAC and identifies RSTS-11 as the system for the printed
version. BLKJAC occupies pages 40 and 41, with the sample on page 41. The book
credits the separate BLKJAK to Tom Kloos at the Oregon Museum of Science and
Industry. Its page 42 sample identifies EduSystem 30. The common description
also mentions Ira Goldstein's submission, which used a chained `DECK` program.
The printed BLKJAC uses a numbered subroutine for reshuffling, including the
call to 1645 at label 350. The book gives no exact RSTS-11 monitor or BASIC
revision for BLKJAC. [Scan imprint][imprint] · [Description and credits][credit] ·
[BLKJAC listing][listing] · [Listing and sample][sample] · [BLKJAK listing][other]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `blkjac.bas` has 7,859 bytes and 333 physical lines, with no final
newline. Its SHA-256 is
`99b3cc055a32dd67949635f7130f5ff4f1d8f14e00dd813616baad6d090adaf4`.
[Pinned source][pin]

## Selected transcription differences

| Label | Difference in the pinned file                                                                            |
| ----- | -------------------------------------------------------------------------------------------------------- |
| 10    | The pin omits the printed trailing semicolon on the instructions prompt.                                 |
| 115   | The pin inserts a period after the numeric label.                                                        |
| 160   | The pin initializes `W` where the print initializes `W1`. The listing uses `W1` for the running balance. |
| 905   | The pin inserts a space inside the `LET` keyword in the card draw calculation.                           |

[Page 40 listing][listing] · [Pinned source][pin]

## Selected-profile boundary

At `752546a`, native and selected `basic-plus-v4a12-ma2` preflight report
`INVALID_LABEL` on `115.` at physical line 21, column 1, byte offset 832 in the
raw pin. Removing just the period in memory exposes `UNSUPPORTED_LEXICAL_FORM`
at the split `LET` on label 905 in the selected profile. Joining that keyword
also exposes `UNSUPPORTED_MA2_INPUT` at the indexed `INPUT` target on label
665, physical line 129, column 13. The printed listing also reads into `V(1)`
there. Both copies use an inline `PRINT USING` image with the `$**##,.##` mask
on label 1425. A separate selected-profile probe with that inline mask raises
`UNSUPPORTED_MA2_STRING` because admission requires a `B$` image. Setting `B$`
to the same mask raises `UNSUPPORTED_MA2_IMAGE`. [Page 40 listing][listing] ·
[Page 41 continuation][sample] · [Pinned source][pin] ·
[Selected PRINT USING](selected-ma2-print-using.md)

The page 41 sample requests a word response to the help prompt. Label 10 of
the listing requests a numeric response. The sample shows five $10 wagers, a
first-hand insurance decline, and cumulative balances of $10, $20, $30, $20,
and $10 ahead. It ends after the fifth reported balance. Reproducing those
hands requires verifying `RANDOMIZE`, both the zero and variable arguments
to `RND`, and the draw calculation involving `COS` at 905 on a matching archived
system. The printed sample leaves the generator state unspecified. The
ledger records the printed-system attribution and reviewed differences.
Execution of the pin on the original interpreter remains open and its ledger
behavior is `not-run`. The existing EDUSYSTEM-30-mark BLKJAK run covers the separately
printed listing. [Page 40 listing][listing] · [BLKJAC sample][sample] ·
[BLKJAK archive replay](blkjak-edusystem30-review.md)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=39
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=40
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=41
[other]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=42
[pin]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/blkjac.bas
