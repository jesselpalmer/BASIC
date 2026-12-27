# BULCOW source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Geoff
Wyvill of Bradford University, Bradford, Yorkshire, England, on page 55.
The numbered listing and both sample outcomes are on page 56. Printed and
one-based PDF page numbers agree. The credit and program banner name the
university. The description, listing and sample leave the host system, BASIC
implementation and revision unidentified. The pinned upstream index gives a
tentative `Dartmouth?` hint. The Dartmouth College credit and DIGITAL
Timeshared-8 conversion note on page 59 belong to BULL, the bullfight game.
[Scan imprint][imprint] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream] · [BULL credit][bull]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `bullcow.bas` byte-matches its archive member. It has 1,711 bytes
and 60 numbered physical lines, with 59 line feeds and no final newline.
Its SHA-256 is
`f1184f9024a977b2c86057a136dace7d8ec0fab63b05425547702f3525031165`
and its Git blob is `e55c268fd900d434e499f18918d1a728796d8bc3`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Label  | Printed listing and pinned source                                                                                                                                                                                       |
| ------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 75, 80 | The pin drops the semicolon after the digit's `CHR$` call at 75 and the leading blank in the score prompt's string at 80. The sample shows the five digits and score prompt on one row, with a space before the prompt. |
| 81     | The second guard in print is `B(J)<6`. The pin has `BJ)<61` at that position.                                                                                                                                           |
| 85     | The print puts a semicolon after the computer's winning announcement before the transfer to 100. The pin omits it. Both retain the semicolon after each digit at 100.                                                   |
| 200    | The print separates the line label from `FORP`. The pin starts the line with `200FORP`.                                                                                                                                 |
| 320    | The printed inner scoring loop tests positions through `4`. The pinned loop ends at `P`, the current final position of the candidate prefix.                                                                            |
| 425    | The print begins the candidate guard with `V<=B(A)` and uses `>=` in both remaining-position comparisons. The pin begins with `V=B(A)` and has `)=` where each `>=` is printed.                                         |

[Listing and sample][listing] · [Pinned source][source]

## Public preparation diagnostics

At BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, exported
`parseProgram(source, {dialect})` and `new Basic(undefined, {dialect}).reset(source)`
each throw the same first `BasicSyntaxError` within each profile for the
unchanged pin. Physical lines and columns are one-based. Offsets are zero-based.

| Profile                                       | Code                       | Message                                             | BASIC label | Line | Column | Offset |
| --------------------------------------------- | -------------------------- | --------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`, `edusystem-30`, `edusystem-30-mark` | `INVALID_NUMBER`           | Invalid decimal literal "0TO4"                      | 40          | 7    | 9      | 183    |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0`       | `UNSUPPORTED_LEXICAL_FORM` | Expected a short historical name or documented word | 81          | 20   | 19     | 595    |

The first group points to the compact `0TO4` loop range, which is also in
print. The second points to `BJ`, where the print has `B(J)`. The ledger
retains the historical native inventory diagnostic at the first colon of
label 15. [Listing][listing] · [Pinned source][source] ·
[Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

In the first game, the human's secret is `12345`. The first computer guess is
`68321` and correctly receives `1,2`. The second game's human secret is
`13579`. Four printed replies differ from the bulls-and-cows scores for the
stated secrets. The book's description and sample annotation identify the
error for `35719`.

| Human secret | Computer turn | Computer guess | Printed reply | Expected score |
| ------------ | ------------- | -------------- | ------------- | -------------- |
| `12345`      | 7             | `15342`        | `2,3`         | `3,2`          |
| `13579`      | 3             | `02173`        | `0,3`         | `1,2`          |
| `13579`      | 4             | `35719`        | `0,5`         | `1,4`          |
| `13579`      | 5             | `91537`        | `0,5`         | `1,4`          |

Filtering all five-digit strings with distinct digits, including those with
a leading zero, by the cumulative printed replies leaves two candidates
before the `15342` reply and zero after it. On the next turn, the human wins
with `94638`. The printed listing handles that five-bull win at label 55
before it would call the candidate search at label 68. In the second game,
four candidates remain after the `35719` reply and zero remain after the
`91537` reply. The transcript ends with the impossible-scores message after
the human's next guess, `23568`.
[Description and credit][credit] · [Listing and sample][listing]

Historical replay needs the `RANDOMIZE` and `RND(1)` sequence, the numeric
conversion of guesses to digits and the candidate search against accumulated
scores. The sample shows comma-separated score replies and continued output
on the same row. The listing uses adjacent numeric and string `PRINT` items,
semicolons and `CHR$` to render those rows. The original interpreter and
revision, RNG state, exact source behind the transcript, computer-win path,
immediate score and repeated-digit retries, and restart after contradictory
scores still require evidence.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=55
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=56
[bull]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=59
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L37
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bullcow.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
