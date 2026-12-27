# BOMBER source review

The March 1975 third printing of _101 BASIC Computer Games_ credits David
Sherman of Curtis Junior High School in Sudbury, Massachusetts, as the original
author and says DIGITAL modified the program. The description and credit are on
page 45. The listing and sample share page 46. Printed and one-based PDF page
numbers agree. The pages leave the original computer, BASIC implementation and
revision unidentified. The pinned upstream index describes the dialect as
“Unclear, supports ELSE.”
[Scan imprint][imprint] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `bomber.bas` byte-matches its archive member. It has 2,811 bytes
and 57 numbered physical lines with 56 line feeds and no final newline.
Its SHA-256 is
`5feb712d2e6c7f02ba588787d1baa25fd55746eeb6c087d95aaac845b8ce3702`
and its Git blob is `4ed45348e7f2d7839d385a8c5909624af401e47f`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels       | Printed listing and pinned source                                                                                                                                                                                                                  |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 25           | The printed side dispatch sends Japan to 200 and Germany to 220. The pin sends them to 220 and 280 respectively, bypassing the Japanese block and the German target prompt for their intended choices.                                             |
| 45           | Print uses a bare `PRINT` before the computed jump and writes `ONB` without a space. The pin drops the bare `PRINT` and writes `ON B`.                                                                                                             |
| 90, 125      | The pin changes the North Africa message at 90 from `PRINT` to `INPUT` and drops the bare `PRINT` before the computed jump at 125. The printed sample shows the North Africa message followed by the next prompt without an intervening reply.     |
| 190, 250     | The Ruhr message at 190 uses `BUSTING` in print and `HUNTING` in the pin. The Stalingrad message uses `NEARING` at printed label 250 and `HEADING FOR` at pinned label 240. The printed sample covers neither message.                             |
| 235, 250–270 | Print sends the three German target choices to 250 (Stalingrad), 260 (London) and 270 (Versailles), with a separate jump at 265 after London. The pin uses 240, 250 and 260. It puts both the jump after London and the Versailles message at 260. |
| 325          | Print closes `INT(100*RND)` before the output text. The pin uses an opening parenthesis where the closing one belongs.                                                                                                                             |
| 360, 365     | Print sets `T` to 35 when `R>1`. The pin sets `R` to 35. The following test uses `S+T` in both.                                                                                                                                                    |
| 390          | The print separates `INPUT` from the replay `IF` with a backslash. The pin uses a colon there. Both already mix colons and backslashes, including colons at 5 and 370.                                                                             |

The printed banner at 5 and the Italy message at 50 have no visible closing
quote in this scan. The pin has closing quotes for both. Upstream's notes flag
BOMBER's mixed separators and warn that some separator conversions may be
incorrect. The printed London path is visible in the sample. France is outside
that sample, and acceptance of the pin's duplicate label 260 remains open.
[Listing and sample][listing] · [Pinned source][source] · [Upstream notes][notes]

## Public preparation diagnostics

At BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, exported
`parseProgram(source, {dialect})` and `new Basic(undefined, {dialect}).reset(source)`
each throw the same first `BasicSyntaxError` within each profile for the
unchanged pin. Physical lines and columns are one-based. Offsets are zero-based.

| Profile                                 | Code                       | Message                                      | BASIC label | Line | Column | Offset |
| --------------------------------------- | -------------------------- | -------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`                                | `UNEXPECTED_CHARACTER`     | `Unexpected character "\\"`                  | 20          | 3    | 54     | 185    |
| `edusystem-30`, `edusystem-30-mark`     | `UNEXPECTED_TOKEN`         | `EDUSYSTEM-30 requires \ between statements` | 5           | 1    | 9      | 8      |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0` | `UNSUPPORTED_LEXICAL_FORM` | `Unsupported or misplaced historical word`   | 5           | 1    | 3      | 2      |

The diagnostics point to the backslash after the retry message at 20, the colon
at 5 and `RANDOM` at 5, respectively. These forms also appear in the print.
The ledger retains the older native inventory diagnostic at label 5. The table
records preparation at the stated revision.
[Listing][listing] · [Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The sample shows four consecutive missions. The Allied Liberator is selected
after an invalid aircraft choice of `0`. It misses Ploesti by 30 miles and
survives guns at a 15 percent hit rate. The Allied B-17 pursues the Bismark
after a mission count of `200` is rejected and replaced with `50`. It misses
by 28 miles and survives missiles, with no gunner hit-rate prompt. The German
mission selects England, misses by 2 miles and is shot down after selecting
both defenses and entering `40` for the hit rate. The Italian mission selects
North Africa, misses by 13 miles and survives guns at 30 percent. Three `Y`
replies restart at the side prompt. The final `N` leads to the farewell and
`READY`. The sample covers neither the Japanese branch nor a direct hit.
[Listing and sample][listing]

Replay depends on `RANDOM`, bare `RND`, `INT`, `IF`/`ELSE` statement scope
across separators, and computed jumps. It also needs same-line input prompts,
adjacent `PRINT` items, numeric spacing and blank output lines. The replay jump
returns to 10 past the randomization at 5. The original interpreter's RNG
state and its handling of values across missions, including `S` and `T` in the
flak test, still need archived execution evidence.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=45
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=46
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L32
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bomber.bas
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L16
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
