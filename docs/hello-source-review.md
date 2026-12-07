# HELLO source review

The March 1975 third printing credits Digital Equipment Corp. on printed/PDF
page 120. The greeting in both the listing and the printed sample on page 121
identifies EDUSYSTEM-25. The exact interpreter revision remains unidentified.
[Scan imprint][imprint] · [Source credit][credit] · [Listing and sample][listing]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `hello.bas` has 3,412 bytes and 89 physical lines, including its
last line without a terminating newline. Its SHA-256 is
`ecdff1f5efea72a13e84f49dd23ff3f7f82c220070409bfb63acce5ddd952ebf`.
The Git blob is `ca074a45adc26fbea6ec3fd5a0b0d8b5803130a8`. [Pinned source][source]

## Selected transcription differences

| Labels             | Difference in the pinned source                                                                                                                                |
| ------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 35, 150            | At 35 the pin replaces the backslash after the subroutine call with a colon. At 150 it replaces the semicolon before the call separator with a colon.          |
| 40, 120            | The pin adds literal question marks inside the prompts and drops both final semicolons. The printed sample keeps each prompt and typed reply on the same line. |
| 80, 138, 215       | The pin changes the pre-call `PRINT` semicolon to a comma at 80 and drops it at 215. At 138 the pin adds commas around `C$` between adjacent print items.      |
| 132–135            | The pin shifts the health and money tests from printed labels 132 and 134 to 134 and 135, respectively. Their branch destinations agree.                       |
| 217                | The pin inserts an extra quotation mark before the final semicolon.                                                                                            |
| 300, 302           | The printed 300 is a blank `PRINT`, followed by the charge message at 302. The pin moves the message to 300 and drops the blank `PRINT`.                       |
| 335, 350, 360, 390 | The pin drops pre-call `PRINT` semicolons at 335, 360, and 390. It omits the printed `PRI` after the call at 350.                                              |
| 370, 375           | The pin has two rows numbered 370. The printed continuation of the reply has label 375.                                                                        |
| 500                | The printed name loop uses `INT(T/6+1)`. The pin changes the divisor to 5.                                                                                     |

The printed sample uses a full name with spaces, retries invalid replies in
both the initial and payment prompts, and shows `TOO MUCH` reaching the branch
whose listed comparison is `TOO MU`. The sample gives checkpoints for name
reconstruction, truncated reply matching, prompt spacing, and the retry paths.
[Listing and sample][listing]

## Terminal and interpreter dependencies

The January 1973 DEC _EduSystem Handbook_ documents three-letter command
abbreviations and backslash statement separators on page 6-2. The printed
page puts `GOSUB` last on a numbered line, with a handwritten annotation in
this scan disputing the `GOSUB` restriction. HELLO places `PRINT` after `GOSUB`
on the same numbered line, and the sample shows output continuing after the
printed name. The exact revision's return location and cursor behavior need
execution evidence. [Handbook commands][commands] · [Listing and sample][listing]

Page 6-10 of the handbook documents ordinary `INPUT` retaining only the first
six characters of a string. It illustrates `LINPUT` into one unsubscripted
variable, with `A$(0)` giving the total character count and `A$(1)` onward
holding six-character pieces. HELLO uses that layout at labels 20 and 500
without an explicit `DIM`, then prints the pieces without intervening spaces.
The handbook scan SHA-256 is
`9d766d233f0931c4db825b6b67be36d68b7baf6b83132604bf015096f7ce1225`.
[Handbook input][input] · [Listing and sample][listing]

The PDP-8/E Simulator tutorial documents starting EduSystem 25 from an
`EduSystem25.tu55` image based on Martin Eberhard’s DECtape.
[DECtape reference][tape]

At `6a71450`, native parsing of the unchanged pin reports
`UNEXPECTED_CHARACTER` at the first backslash, label 20, physical line 3,
column 7, offset 82. The selected `edusystem-30` parser reports
`UNTERMINATED_STRING` at label 35, physical line 4, column 34, offset 154.
A synthetic spaced `LINPUT A$` reports `UNSUPPORTED_STATEMENT` in both
profiles. Native `INPUT LINE` collects a line into a single string target.
The raw listing and the printed sample still need replay under an identified
historical interpreter. The ledger retains `verifiedDialect: null` and
`behaviorStatus: not-run`. [Native inventory](classic-games-inventory.md) ·
[Native INPUT LINE](input-line.md) · [Pinned source][source]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=120
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=121
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hello.bas
[commands]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/EduSystem_Handbook_197301.pdf#page=250
[input]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/EduSystem_Handbook_197301.pdf#page=258
[tape]: https://www.bernhard-baehr.de/pdp8e/quickstart20.html
