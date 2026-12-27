# QUBIC source review

In the March 1975 third printing of _101 BASIC Computer Games_, printed and
PDF page 175 describes tic-tac-toe in a 4 × 4 × 4 cube. The source note
tentatively traces QUBIC to a G.E. timesharing system in 1968 and identifies
the original author as unknown. Page 176 has the listing and page 177 has the
sample dated 27 April 1973. The listing and sample leave the machine, BASIC
dialect and interpreter revision unidentified. The upstream index's `generic`
hint and page 174 are retained as index metadata in the ledger. Page 174 of
this scan finishes POKER. [Scan imprint][imprint] · [Page 174][preceding] ·
[Description and credit][description] · [Listing][listing] · [Sample][sample] ·
[Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `qubic.bas` matches the archive member byte for byte. It has
5,606 bytes and 236 physical lines, with 235 line feeds and no final newline.
Its SHA-256 is
`7f68add855095e1df24621adb60a58b47dc0481736c7e1822d06f6f710740ed2`
and its Git blob is `2bd1dc02537187330759b5c7038ba5656ca79016`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC label                  | Printed and pinned source                                                                                                                                                                                                                                                                                                                    |
| ---------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 0                            | Both versions start with a `REM` at label `0`. The printed comment names QUBIC. The pin spells it CUBIC.                                                                                                                                                                                                                                     |
| 24–28                        | The print iterates over `I` and then `J` to load `M(I,J)`. The pin uses `J` for both loops and still closes the outer loop with `NEXT I`.                                                                                                                                                                                                    |
| 95, 99                       | The print saves `J1-K1*100` for the following extraction of the column digit at 96 and branches to 109 on an empty square. The pin divides the remainder by 10 before 96 divides it again, and branches to 100 on an occupied square. An empty square in the pin falls through to the occupied-square message.                               |
| 180, 190, 198, 199           | The print starts the three-pass scan at 180 with `J` and the inner scan of 76 winning lines at 190 with `I`. The pin uses labels 198 and 199 and starts both loops with `J`.                                                                                                                                                                 |
| 220                          | The print checks for a line total of 15, the value of three machine marks. The pin checks for 14.                                                                                                                                                                                                                                            |
| 1320                         | The print adds each board value to the accumulator `P`. The pin multiplies, starting from `P=0` at 1305 in both versions.                                                                                                                                                                                                                    |
| 1520, 1521                   | The printed `DATA` lines end in 38 and 56. The pinned lines end in 3 and 5. These values feed the winning-line table.                                                                                                                                                                                                                        |
| 1610, 1622                   | The print writes a machine mark into `X(M(I,J))` and jumps from the move announcement to 1626. The pin assigns to `L(I)` and jumps to absent label 1628.                                                                                                                                                                                     |
| 1410, 1703, 1705, 1708, 1725 | The print enters the candidate scan at 1703 from 1410 and preserves the current value of `S`. At 1703 it tests `I-INT(I/4)*4>1`, and at 1725 it compares the square with `S`. The pin enters at 1700, which sets `S=1/8`. It moves the branch test to 1705, changes its expression, moves `LET A=1` to 1708, and compares the square with 5. |
| 1815, 1855, 1860             | The print clears temporary `1/8` marks at 1815 and returns at 1860. The pin drops the clearing assignment and places `RETURN` at 1855.                                                                                                                                                                                                       |

[Printed listing][listing] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, the exported
`parseProgram(source, {dialect})` and `new Basic(undefined, {dialect}).reset(source)`
both throw `INVALID_LABEL` on the exact pinned bytes. Every result has a null
diagnostic label, physical line 1, column 1, and zero-based offset 0.

| Profile                | First diagnostic message                           |
| ---------------------- | -------------------------------------------------- |
| `native`               | `Invalid line label "0"; expected 1 through 65535` |
| `basic-plus-v4a12-ma2` | `Invalid line label "0"; expected 1 through 32767` |
| `edusystem-30`         | `Invalid line label "0"; expected 1 through 65535` |
| `edusystem-30-mark`    | `Invalid line label "0"; expected 1 through 65535` |
| `altair-8k-4.0`        | `Invalid line label "0"; expected 1 through 65535` |

The printed listing shares label `0`. The diagnostics establish the current
preparation boundary for the pinned source. [Printed listing][listing] ·
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and remaining evidence

The sample shows instructions and two player-first games. Players enter one
three-digit level/column/row coordinate per move and track the board themselves.
The machine answers the first move at `222` with `111`. It later rejects the
player's attempt at `141`, a square it has already taken. The machine wins both
games, showing `421 322 223 124` and `241 232 223 214` as its winning lines. The
sample shows replies on the prompt line and space-padded winning coordinates.
The first replay answer is `YES`. The second is `NO`, which the listing routes
to `STOP` at 520. The sample ends at that reply. [Description][description] ·
[Printed listing][listing] · [Sample][sample]

Whole-listing certification and identification of the interpreter that printed
the sample remain open. Historical replay needs evidence for label `0`, compact
source, indexed `READ` into the two-dimensional table, scalar and array name
reuse, branches out of nested `FOR` loops, and numeric spacing across the
coordinate subroutine's semicolon-terminated `PRINT` at 1042. The sample supplies
checkpoints for two games on the player-first path. Machine-first play, player
wins, draws and machine concessions still need execution evidence.
[Printed listing][listing] · [Sample][sample] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[preceding]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=174
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=175
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=176
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=177
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L94
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/qubic.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
