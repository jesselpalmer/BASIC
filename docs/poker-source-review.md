# POKER source review

The March 1975 third printing credits A. Christopher Hall of Trinity College
in Hartford, Connecticut, and thanks A. E. Sapega for the DECUS submission on
printed/PDF page 172. The book prints the identifier `BASIC 8-556`. The PDP-8
DECUS catalog lists Hall and Sapega together for the standalone POKER entry
`BASIC8-18` and catalogs the OS/8 BASIC revision collection's POKER as
`BASIC8-55.76`. Kay Fisher adapted that collection from RSTS-11 BASIC-PLUS
for OS/8 BASIC.
The catalog uses the unprefixed number `8-556` for a chi-square program.
The book listing and sample leave their execution system and interpreter
revision unidentified. The upstream index suggests BASIC-8. The documented
PiDP-8/I port adapts CP/M Users Group source for OS/8 BASIC.
[Scan imprint][imprint] · [Book credit][credit] · [Standalone DECUS entry][catalog] ·
[Collection abstract][abstract] · [Collection entry][collection] · [DECUS index][index] · [Upstream hint][upstream] ·
[Later port][port]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `poker.bas` matches the corresponding member of the upstream
archive. It has 6,663 bytes and 409 physical lines. Its SHA-256 is
`fc75579fb88b14d99f74333ef1bc1a7a9f762b1736414c6a9312ddb180414fd3`
and its Git blob is `4033acf56c8a9a91b8e0a3ccc9fe87dc50800515`.
Printed/PDF page 173 starts the numbered listing. Page 174 completes the
listing and contains the sample run. [Pinned source][source] ·
[Listing][listing] · [Continuation and sample][sample]

## Selected transcription differences

| Labels                       | Printed and pinned source                                                                                                                                   |
| ---------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 78, 150                      | The pin removes the space in the player's win message and changes the singular heading for the computer's hand to the plural.                               |
| 148                          | The print saves `H$` in `J$`, which label 159 restores after the player hand report. The pin replaces `J$` with `$S`.                                       |
| 167–172                      | The pin omits labels 167 and 168, which report the drawn hand and carryover pot. Label 172 still branches to 167.                                           |
| 186–187                      | At 186 the pin adds a semicolon between the card number and following string. At 187 it appends a semicolon to the subroutine call.                         |
| 204                          | The print skips numeric rank output when `K>=9`. The pin skips it only for `K=9`, so the Queen, King, and Ace paths fall through to numeric output as well. |
| 238, 244                     | At 238 the pin ends the rank calculation with `/1001` in place of `/100)`. At 244 it adds an unmatched opening parenthesis before `Z-N`.                    |
| 342                          | The print compares `G` with `3*Z` before branching to 335. The pin changes the threshold to `3+Z`.                                                          |
| 358, 360, 365, 385, 395, 407 | The print uses the letter `O` in the collateral-state calculations. The pin substitutes a zero in one operand at each of these labels.                      |
| 369                          | The pin drops the final semicolon in `PRINT H$;I$;`, which the print uses before the rank and suit output.                                                  |

[Listing][listing] · [Continuation and sample][sample] · [Pinned source][source]

## Terminal and interpreter dependencies

Both versions use compact, unspaced source, numeric arrays, unary `DEF FN`
at labels 2 and 3, and both `RND(X)` and `RND(0)` in the dealing and betting
paths. `RANDOM` at label 13 precedes the first deal and is reached again after
a `YES` reply at label 72. Historical replay requires the corresponding
seeding and numeric behavior. The archived EduSystem 30 HURKLE run verifies
`RANDOM` in that interpreter, which provides a comparison for the spelling.
[Listing][listing] · [Archived HURKLE](hurkle-edusystem30.md)

The listing uses adjacency to combine text and balances at 69, semicolon-ended
prompts before scalar input at 70 and 306, compact subroutine calls across
partial PRINT lines at 185–194, and comma-ended suit output at 209, 211, 213
and 215. The sample shows cards in two columns, replies sharing the betting and
continuation prompt lines, a rejected underbid followed by a matching bet,
and repeated plays after `YES`. It ends on a `YES` reply after the balances
reach $136 for the computer and $264 for the player. The draw carryover,
collateral, and quit paths still need replay evidence.
[Listing][listing] · [Continuation and sample][sample]

At `0f5b564`, public `parseProgram` reports `INVALID_LABEL` for
`1DIMA(15),B(10)` in native BASIC and selected EDUSYSTEM-30 at physical
line 1, column 1, offset 0. The selected `basic-plus-v4a12-ma2` profile reaches
`RANDOM` before reporting `UNSUPPORTED_LEXICAL_FORM` at label 13, physical
line 13, column 3, offset 338. These are parser results for the pinned bytes.
The ledger keeps the interpreter unverified and historical behavior pending.
[Native inventory](classic-games-inventory.md) · [Pinned source][source] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=172
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=173
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=174
[catalog]: https://archive.computerhistory.org/resources/access/text/2024/09/102737513-05-0004-acc.pdf#page=57
[abstract]: https://www.bitsavers.org/pdf/dec/decus/programCatalogs/DECUS_Catalog_PDP-8_Aug78.pdf#page=57
[collection]: https://www.bitsavers.org/pdf/dec/decus/programCatalogs/DECUS_Catalog_PDP-8_Aug78.pdf#page=59
[index]: https://www.bitsavers.org/pdf/dec/decus/programCatalogs/DECUS_Catalog_PDP-8_Aug78.pdf#page=99
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L93
[port]: https://tangentsoft.com/pidp8i/wiki?name=Demos+in+BASIC
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poker.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
