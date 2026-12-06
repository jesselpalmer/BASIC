# ORBIT source review

The March 1975 third printing labels this program ORBIT and gives its earlier
name as SPACE WAR. Page 165 credits Jeff Lederer of Project SOLO at the
University of Pittsburgh. Page 166 contains the entire numbered listing and a
sample that ends after the fourth distance report. The credit, listing and
sample leave the machine and interpreter revision unspecified. SPACWR has a
separate listing and credit. [Scan imprint][imprint] · [Source credit][credit] ·
[Listing and sample][listing] · [SPACWR source review](battle-spacwr-source-review.md#spacwr)

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `orbit.bas` has 3,722 bytes and 97 physical lines with SHA-256
`9e707f971337ed97c139904cd0b861ff6025a9236b17ef0fbb27036683cde9a8`.
The upstream index labels its dialect `generic`. [Pinned source][source] ·
[Upstream index][index]

## Selected transcription differences

| Label   | Printed and pinned source                                                                                                                                                                                                               |
| ------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 20      | The print reads `IT S`. The pinned text uses `IT'S`, matching the sample.                                                                                                                                                               |
| 169     | The printed diagram puts an upward arrow below `90`. The pinned text uses a caret.                                                                                                                                                      |
| 174–190 | Parts of the printed diagram use different central and outline counts and different spacing. At 175, the printed center has 15 `X` characters and the right outline has four characters. The pinned line has 13 and five, respectively. |
| 440     | The printed first text item ends at `EXPLODED`. The pinned string adds a space before its closing quote. The printed unit text uses an up-arrow glyph where the pinned text uses a caret.                                               |

The final characters on line 171 are smeared in the scan and need a clearer
reference for an exact comparison. [Listing][listing]

The expression on listing line 430 applies `SQR` to two squared terms and a
cosine term with coefficient −2. The pinned calculation matches the listing.
The explanatory equation on page 165 shows a positive cosine term with
coefficient 1.
[Description and equation][credit] · [Listing and sample][listing]

## Selected-profile execution boundary

At `1fe68a9`, the unedited pinned source passes whole-source preparation with
`basic-plus-v4a12-ma2`. A run with the host's `random` returning `0.5` reaches
asynchronous `INPUT` at label 340. Aborting from the first `readLine` callback
ends that probe with `AbortError`. In a fresh run with the same host random
value, resolve the two `readLine` calls at labels 340 and 360 with strings `0`
and `200`. Execution passes the `SQR`/`COS` assignment at 430 and the `PRINT`
at 440 raises `UNSUPPORTED_MA2_VALUE` (`integer-domain`) at physical line 85,
column 5. These runs exercise the opening and first distance calculation with
a controlled host. The printed sample reports fractional distances, starting
with `357.237` for the same input pair. A revision-matched random stream and
fractional `PRINT` formatting remain necessary to reproduce the sample. The
ledger records the source differences and leaves dialect and behavioral
certification open. [Printed sample][listing] ·
[Selected PRINT limits](print-layout-conformance.md#closed-implementation-subset)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=165
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=166
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/orbit.bas
[index]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L89
