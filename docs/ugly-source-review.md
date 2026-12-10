# UGLY source review

The March 1975 third printing credits Mark Maslar on printed/PDF page 228.
Page 229 contains the numbered listing and sample. The book leaves their
computer, interpreter and terminal model unidentified. The upstream index
suggests BASIC-8. The August 1978 DECUS PDP-8 catalog identifies UGLY as
`BASIC8-55.102` in the separate OS/8 BASIC collection that Kay Fisher adapted
from David Ahl's RSTS-11 BASIC-PLUS compilation. [Scan imprint][imprint] ·
[Book credit][credit] · [Listing and sample][listing] · [Upstream hint][upstream] ·
[DECUS collection abstract][abstract] · [UGLY catalog entry][catalog]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `ugly.bas` matches its member in the upstream archive byte for
byte. It has 1,765 bytes and 99 physical lines, including the final blank
line. Its SHA-256 is
`c997e855a77950506b28ad377bc1ade974c9c645d2754c5a53c0eaa05933b6f9`
and its Git blob is `8b75a79988d19b6b5dc36cc29df8b886d709442e`.
[Listing and sample][listing] · [Pinned source][source]

## Selected transcription differences

| Labels   | Printed and pinned source                                                                                                                                                                     |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5        | The printed line has a second `PRINT` that gives the sample a blank line between the title and first prompt. The pin omits it.                                                                |
| 35, 95   | At 35 the pin drops the terminal semicolon that keeps the next character on the same row. At 95 it drops the space after the period inside the output string.                                 |
| 150, 255 | The pin doubles the trailing semicolon on both `PRINT` statements.                                                                                                                            |
| 327      | The book uses `IF F=7 THEN 329`. The pin uses `IF F=? THEN 323`, and label 323 is absent. Label 329 prints `()` on the current row, then label 330 branches to the counter adjustment at 317. |
| 355      | The pin replaces the first separating space with a period.                                                                                                                                    |

The archived OS/8 variant also has the blank `PRINT` at 5, the trailing
semicolon at 35, a single semicolon at 150 and 255, and the branch to 329 at 327. It uses `RND(0)` at 10–12 in place of the book's bare `RND`, explicit
semicolons between adjacent `PRINT` items, and two conditional transfers in
place of the computed `ON H GOTO` at 16. The archived `ugly.ba` has 1,973 bytes
with CRLF endings and SHA-256
`2a09428a5a0b547bf2594a6416ea704269048252c6947d0879a575932cd554bf`.
[Listing and sample][listing] · [Pinned source][source] · [Archived OS/8 source][os8]

## Terminal and interpreter dependencies

The book and pin use backslashes to separate same-line statements, including
blank `PRINT` statements at labels 19, 380 and 407. The book uses `TAB` with
adjacent text, semicolon-ended output across statement boundaries, and comma
print zones for the three numeric fields at 13. Prompts leave the cursor on
the same line before numeric `INPUT`, including the comma-separated list at 18. Historical chance replay needs the seeding and numeric behavior of
`RANDOMIZE` at 9 and `INT(40*RND)` at 10–12. [Listing and sample][listing]

The sample accepts chance values `(21, 46, 52)` and shows four wrapped rows of
the repeated verdict after the drawing. It rejects chance values
`(19, 25, 24)` and `(25, 26, 24)` before entering special values `22,15,22` on
one line. The second drawing appears without the repeated verdict, consistent
with the `B<A` branch at 385. The listing returns to the mode prompt on both
paths. [Listing and sample][listing]

At `05fc297`, `parseProgram` and `Basic.reset` report the same first diagnostic
for each profile on the unedited pin.

| Profile                                       | Code                              | Source location                                     |
| --------------------------------------------- | --------------------------------- | --------------------------------------------------- |
| Native                                        | `UNEXPECTED_CHARACTER` at `\`     | Label 6, physical line 2, column 6, offset 30       |
| BASIC-PLUS V4A-12 MA2 and Altair 8K BASIC 4.0 | `UNSUPPORTED_LEXICAL_FORM` at `\` | Label 6, physical line 2, column 6, offset 30       |
| EduSystem 30 SPACE and MARK                   | `UNEXPECTED_CHARACTER` at `?`     | Label 327, physical line 78, column 10, offset 1349 |

The printed interpreter remains unverified and historical execution is pending.
[Native inventory](classic-games-inventory.md) · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=228
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=229
[abstract]: https://bitsavers.trailing-edge.com/pdf/dec/decus/programCatalogs/DECUS_Catalog_PDP-8_Aug78.pdf#page=57
[catalog]: https://bitsavers.trailing-edge.com/pdf/dec/decus/programCatalogs/DECUS_Catalog_PDP-8_Aug78.pdf#page=60
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L119
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/ugly.bas
[os8]: https://so-much-stuff.com/pdp8/trunk/pdp8/src/decus/basic8-55/ugly.ba
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
