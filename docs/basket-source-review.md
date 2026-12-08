# BASKET source review

The March 1975 third printing credits Charles R. Bacheller of Dartmouth College,
class of 1970, on printed/PDF page 29. The numbered listing is on page 30, and
the sample run is on page 31. The upstream index gives a provisional Dartmouth
hint.

The DECUS library separately preserves Bacheller's `bskbal.gam`. Its header
dates the program to May 1967 and its revision to April 4, 1968. Its opening
identifies PDP-10 timesharing, and its shot, defense and scoring routines
closely match the book's. The archive uses different labels and identifies the
player's team as Digital where the book uses Dartmouth. It establishes a
PDP-10 version of the game. The machine and interpreter for the specific
March 1975 listing remain open.
[Scan imprint][imprint] · [Book credit][credit] · [Listing][listing] ·
[Sample run][sample] · [Upstream index][upstream] · [Archived PDP-10 version][decus]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `basket.bas` matches the corresponding member of the upstream
archive. It has 5,225 bytes and 205 physical lines. Its SHA-256 is
`9ac96c11530e6770bacc369c658201bb569189bb965719b5e5f2d5cd2288e622`,
and its Git blob is `22e2ec2a4f93c0c76a2d1bdf3d0dad20c999eaf0`.
[Pinned source][source]

## Selected transcription differences

| Printed labels | Printed listing and pinned transcription                                                                                                                                                                                                |
| -------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5–40           | The print puts `RANDOMIZE` at 5 and the first four `PRINT` statements at 10, 20, 30 and 40. The pin uses 10 for `RANDOMIZE` and 20, 30, 40 and 50 for those statements. In the short-shot text the pin inserts a period after option 2. |
| 80             | The print spells `CHOOSE` in the opponent prompt. The pin substitutes `$` for its `S`. The sample confirms the printed spelling.                                                                                                        |
| 446            | The print joins the label to the following `IF`. The pin inserts a space. Both preserve compact labels at 70, 1355 and 3040.                                                                                                            |
| 1390           | The print includes a space between the opponent name and the rebound message. The pin omits that space.                                                                                                                                 |
| 2010           | The print ends the new-defense prompt with a semicolon. The pin ends it with a comma, which requires a different terminal layout under the historical separator rules.                                                                  |
| 3168           | The print joins the pass-back message and the opponent variable by adjacency. The pin inserts a semicolon.                                                                                                                              |
| 6010, 8010     | The pin adds a leading blank inside the score separator at 6010 and a blank after the team name in the halftime string at 8010. At 8010 it also separates `PRINT` from its opening quote.                                               |

The bare label `1410` appears in both listings. The PDP-10 version also has
a bare label at the corresponding location, `1290`, between the opponent
rebound branch and the home-team rebound message.
[Listing][listing] · [Sample run][sample] · [Pinned source][source] ·
[Archived PDP-10 version][decus]

## Interpreter and terminal evidence

At BASIC project revision `2014719`, public `parseProgram` and `Basic.reset`
report these first diagnostics on the exact pinned bytes. Physical lines and
columns count from one. Offsets count from zero.

| Profile                   | Code                       | Source location                                     |
| ------------------------- | -------------------------- | --------------------------------------------------- |
| Native and `edusystem-30` | `INVALID_LABEL`            | `70PRINT"`, line 7, column 1, offset 318            |
| `basic-plus-v4a12-ma2`    | `EXPECTED_STATEMENT`       | Bare label 1410, line 109, column 5, offset 2908    |
| `altair-8k-4.0`           | `UNSUPPORTED_LEXICAL_FORM` | `GO TO` at label 410, line 18, column 5, offset 670 |

The printed listing uses an undeclared score array `S` at indices 0 and 1.
Labels 6000 and 7000 update the two scores, and the foul routine uses
`S(1-P)` to credit the shooting side. `RANDOMIZE` and bare `RND` govern
the opening tap, shot outcomes and possession changes, and a draw at 470
can bypass the regulation-time check at 480. The shot input checks integer
and range constraints before branching. The shot path at 1305 sends a zero
choice to the defensive-alignment prompt.

The printed sample starts with zone defense (`7`) and opponent `CORNELL`.
It shows same-line prompts and answers, Dartmouth's first score tying the
game 2–2, and a two-minute warning after a late-game shot choice. The printed game
stops at Dartmouth 35, Cornell 51. The sample jumps from a 12–12 tie and
a blocked Dartmouth lay-up in its left column to 29–39 in the right column.
The omitted midgame inputs and outcomes prevent reconstruction of a full
literal replay from this transcript alone. The tied-score overtime branch,
input retries, and the original random sequence still need execution evidence.
[Listing][listing] · [Sample run][sample] · [Native inventory](classic-games-inventory.md) ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=29
[listing]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=30
[sample]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=31
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L25
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/basket.bas
[decus]: https://pdp-10.trailing-edge.com/decuslib10-01/01/43,50110/bskbal.gam.html
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
