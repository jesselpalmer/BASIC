# SALVO source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Lawrence
(Larry) Siegel for SALVO, the naval game on two separate 10×10 boards. Printed
page 193 is the description. The listing begins on page 194 at label 1000 and
continues through 4240 on page 195, beside the sample and an annotated shot
chart. In this scan, these are also the one-based PDF page numbers. SALVO 1,
Martin Burdash's 5×5 outpost game, begins on page 196 and has its own listing
on page 197 and its own interpreter review.
[Third-printing imprint][imprint] · [SALVO description][description] ·
[Listing opening][listing] · [Listing continuation, sample and chart][sample] ·
[SALVO 1 description][salvo1-description] · [SALVO 1 review](salvo1-edusystem30.md)

Label 1010 gives the last revision as `6/9/73`. Label 1020 credits Dave Ahl
at DIGITAL with checking the program on RSTS/E. This identifies a printed
checkout system. The system used to develop the original and the interpreter
revision used for the checkout or the printed sample remain unverified. The
pin's upstream index gives page 193 and the provisional hint `generic`.
[Listing opening][listing] · [Upstream index][index]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The archive for upstream commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The extracted `salvo.bas` matches the archive member byte for byte. It has
6,186 bytes and 327 physical lines, with 326 line feeds and no final newline.
Its SHA-256 is
`df137be3b45d8b1c5c0031384c2b42b1efa6fa01de02a8aa824edb586eeb5a62`
and its Git blob is `b80b533d153d567026ea232208745eae64128e18`.
[Pinned archive][archive] · [Pinned source][source]

## Selected listing differences

The compact `1040DIM` and `1270DEF` forms are visible in the print and the
pin. The following comparison covers selected readable differences that affect
preparation, control flow or the visible game.
[Listing opening][listing] · [Listing continuation][sample] · [Pinned source][source]

| BASIC label           | Printed source and pin                                                                                                                                                                                                                                                                                               |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 1280, 1430            | The printed ship-length function adds `INT(K/4)` where the pin subtracts it. The printed spacing test retries for distance `<3.59`. The pin tests `>3.59`.                                                                                                                                                           |
| 1370–1380             | The print stores candidate coordinates in `F` and `G`, using `X+V2*Z` and `Y+V*Z`. The pin writes the first coordinate to `A` and computes the second as `V+V2`.                                                                                                                                                     |
| 1540, 1570            | The print marks battleship cells with `3` and requests three cruiser coordinates. The pin marks battleship cells with `5` and requests four cruiser coordinates. Both the prose and sample show a three-cell cruiser.                                                                                                |
| 1730, 1900            | The print tests the reply `WHERE ARE YOUR SHIPS?` and ends the shot-display `PRINT` with a semicolon. The pin tests `HERE ARE YOUR SHIPS` and drops the semicolon.                                                                                                                                                   |
| 2030, 2230            | The print counts a ship's shots via `B(X,Y)=W` and branches to 2260 for `P3>=A`. The pin tests `B(X,Y)=0` and branches to 2250 for `P3>0`, which jumps straight to the player-win message at 2890.                                                                                                                   |
| 2350–2360, 2390, 2440 | The print sends `Y>10` at 2350 to error 2370 and `Y>=1` at 2360 to 2390. The pin sends `Y<1` at 2350 and `Y>10` at 2360 to 2370, where valid `Y` values (1–10) also fall through. The repeat-shot test at 2390 is `A(X,Y)>10` in print and `A(X,Y)=0` in the pin, which adds a stray quote after `A` at 2440.        |
| 2780, 2800, 2880      | The print scans `X` from 1 to 10, counts the computer's available squares using `B(X,Y)`, and branches to 2960 when the computer has shots. The pin scans through 12, checks `A(X,Y)`, and sends the nonzero case to `STOP` at 2900.                                                                                 |
| 2910–2940             | The print initializes `X` and `Y` from `INT((RND(-1)*10)+1)` and uses `-1` in the `INT(3*RND(-1)-1)` assignments to `V` and `V2`. The pin assigns the first two values to `V` and `V2`, changes the grouping and adds an unmatched final `)` on both lines, then uses `+1` and writes to `V3` and `V2` at 2930–2940. |
| 3060, 3210            | The print returns to 3010 on the random-shot retry limit and to `RESTORE` at 3030 after six offset pairs. The pin goes to 3810 and 3830, respectively, in the later scoring-array block.                                                                                                                             |
| 3470, 3830, 3970      | The print marks the computer's shot on board `B` and initializes and updates scoring array `K`. The pin instead writes to `A`, `R(R,S)` and `A(H,S)`, respectively. The pin also changes the grouping of the final `INT` expression at 3970.                                                                         |

## Public preparation results

The exact pinned bytes were tested on BASIC revision
`c7bb9af84f36f15010ccf51ad776ff4399f2c1e4`. The public parser
`parseProgram(source, {dialect})` and public `Basic.reset(source)` on a fresh
`new Basic(undefined, {dialect})` were called independently in every profile.
All ten calls threw `BasicSyntaxError`. Within each profile, both exceptions
carried identical first diagnostics. Physical lines and columns are one-based,
and offsets are zero-based.

| Profile                | Parser code                | `Basic.reset` code         | Message                                                                                                              |  Label | Physical line | Column | Offset |
| ---------------------- | -------------------------- | -------------------------- | -------------------------------------------------------------------------------------------------------------------- | -----: | ------------: | -----: | -----: |
| `native`               | `INVALID_LABEL`            | `INVALID_LABEL`            | `Invalid line label "1040DIMA(10,10),B(10,10),C(7),D(7),E(12),F(12),G(12),H(12),K(10,10)"; expected 1 through 65535` | `null` |             5 |      1 |    138 |
| `basic-plus-v4a12-ma2` | `UNEXPECTED_TOKEN`         | `UNEXPECTED_TOKEN`         | `Unexpected token ")"`                                                                                               |   2910 |           192 |     31 |   3688 |
| `edusystem-30`         | `INVALID_LABEL`            | `INVALID_LABEL`            | `Invalid line label "1040DIMA(10,10),B(10,10),C(7),D(7),E(12),F(12),G(12),H(12),K(10,10)"; expected 1 through 65535` | `null` |             5 |      1 |    138 |
| `edusystem-30-mark`    | `INVALID_LABEL`            | `INVALID_LABEL`            | `Invalid line label "1040DIMA(10,10),B(10,10),C(7),D(7),E(12),F(12),G(12),H(12),K(10,10)"; expected 1 through 65535` | `null` |             5 |      1 |    138 |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `UNSUPPORTED_LEXICAL_FORM` | `Unsupported or misplaced historical word`                                                                           |   1270 |            28 |      5 |    508 |

The BASIC-PLUS diagnostic points to the final extra `)` at 2910. The Altair
diagnostic points to the opening `DEF` word at 1270. These are preparation
observations. The native inventory baseline retains its original diagnostic.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The sample opens with 5 battleship, 3 cruiser and 2 coordinates for each
destroyer. It shows `YES` to starting first and to displaying the computer's
shots, with both replies on their prompt lines. Both sides start with seven
shots. The player's allowance drops to six in turn 5 and four in turn 6. The
computer reports four shots in turn 6, two in turn 8, one in turn 9 and zero
in turn 14. The chart's circled battleship squares and caption mark it as
sunk in turn 6. The chart marks `(2,4)` as a turn 7 shot and supports that
reading of the garbled second player input echo for that turn. The final turn
shows a hit on the computer's remaining destroyer followed by `YOU HAVE WON`.
[Printed sample and chart][sample]

Historical replay still requires the executable source and interpreter
revision, the `RND(-1)` behavior and initial random state, numeric and string
input handling, and terminal spacing for adjacent output items. The sample
shows one winning path with shot display enabled. Opponent-first, hidden
shots, invalid inputs, repeat-shot handling and a player loss still need
execution evidence. Source and dialect certification, required features,
and behavioral acceptance remain open.
[Printed sample and chart][sample] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=193
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=194
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=195
[salvo1-description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=196
[index]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L103
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/salvo.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
