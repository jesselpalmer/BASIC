# BOXING source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Jesse
Lynch of St. Paul, Minnesota, on page 50. The numbered listing and sample run
share page 51. Printed and one-based PDF pages agree. The sample opens with
`RUN BOXING`. The description, listing and sample leave the system, BASIC
implementation and revision unidentified. The pinned upstream index gives
a provisional `generic DEC` hint.
[Scan imprint][imprint] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `boxing.bas` byte-matches its archive member. It has 3,141 bytes
and 142 numbered physical lines, with 141 line feeds and no final newline.
Its SHA-256 is
`b39ff371808b5234ee9f9a134d9935bcc27d5b827cbfa1f73b0522d080e53b95`
and its Git blob is `2ae9502bc97e6f69cfa07d9c6531ddf4b327cd27`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels     | Printed listing and pinned source                                                                                                                   |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------- |
| 60         | The pin adds a possessive apostrophe to the best-punch prompt. The printed sample follows the listing's spelling.                                   |
| 185, 950   | The printed seven-iteration loop uses `R1` at both `FOR` and `NEXT`. The pin opens with `RI` and retains `NEXT R1`.                                 |
| 275, 280   | The jab calculation multiplies bare `RND` by the digit `8` in print and by the player's best-punch variable `B` in the pin. Both branch on `C<4`.   |
| 380, 390   | The print has consecutive bare `PRINT` statements on the missed-swing path. The pin omits label 390.                                                |
| 450, 770   | The pin adds a leading blank inside the player's hook string at 450 and removes a leading blank from the opponent's successful-swing string at 770. |
| 1030, 1050 | The printed exits branch to 1000, which goes to 1080. The pinned exits go directly to 1080.                                                         |

Both versions branch to 980 at label 420. The pin places the corresponding
knockout message at 981 and skips label 980. The final digit of the printed
message label is damaged in this scan. Confirmation of that digit needs a
clearer primary copy. The sample shows the opponent's knockout path, whose
message is at 1010 in both versions.
[Listing and sample][listing] · [Pinned source][source]

## Public preparation diagnostics

At BASIC revision `13a6a5732e0645b46ae8cfd297d372986c137eb3`, exported
`parseProgram(source, {dialect})` and `new Basic(undefined, {dialect}).reset(source)`
each throw the same first `BasicSyntaxError` within each profile for the
unchanged pin. Physical lines and columns are one-based. Offsets are zero-based.

| Profile                                       | Code                       | Message                                             | BASIC label | Line | Column | Offset |
| --------------------------------------------- | -------------------------- | --------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`, `edusystem-30`, `edusystem-30-mark` | `EXPECTED_TOKEN`           | Expected ( after RND                                | 90          | 17   | 16     | 408    |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0`       | `UNSUPPORTED_LEXICAL_FORM` | Expected a short historical name or documented word | 185         | 29   | 9      | 656    |

The first group points to the `+` after bare `RND`, a form shared with the
print. The second group points to `RI`, where the print has `R1`. The ledger
retains the older native inventory diagnostic at label 2. These are preparation
results for the stated revision.
[Listing][listing] · [Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The user enters Meathead as the opponent and Superman as the player's boxer,
with best punch `2` (hook) and vulnerability `3` (uppercut). The opponent's
advertised advantage is `4` (jab). In round one the visible punch replies are
`2, 2, 1, 1, 1`. The last three swings miss, connect and miss in that order.
Meathead wins round one. Round two shows two successful opponent swings and
two pairs of jaw hits, with a connected uppercut after the first pair.
Meathead wins by knockout. The transcript ends at the farewell.
[Listing and sample][listing]

The replay needs the historical behavior of bare `RND` and `INT` for
turn selection, the distinct opening advantage and vulnerability, and punch
outcomes. It also needs string and numeric input, adjacent `PRINT` items,
numeric spacing, and semicolon continuation into prompts and output. The
sample places the second punch prompt on the same row as the first hook
message and Meathead's first jaw hit on the same row as the second hook
message. The sample's advantage line uses a possessive and the word
“vulnerability.” Both listings use the bare name and “disadvantage” at 120.
The RNG state, the exact source that produced this output, the player's
knockout path, and the two-round-win exits still need original-interpreter
evidence for complete behavioral acceptance.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=50
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=51
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L35
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/boxing.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
