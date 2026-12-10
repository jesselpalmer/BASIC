# BUG source review

The March 1975 third printing credits Brian Leibowitz, a seventh-grade student
at Harrison Junior-Senior High School in Harrison, New York. Labels 10–30 give
his full name, Brian Monte Leibowitz, and repeat the grade, school and town.
The description mentions Teletype paper. The book leaves the host and BASIC
interpreter unspecified. The listing starts on page 53 and ends on page 54
above the sample. Printed and one-based PDF pages agree.
[Scan imprint][imprint] · [Description and credit][credit] ·
[Listing][listing] · [Continuation and sample][sample]

Both the print and pin use `DIM Z$[3]` at label 40 and read replies into `Z$`
at 100 and 1730. The December 1973 HP 2000F guide defines string `DIM` as a
maximum character count (PDF page 147) and says square brackets and
parentheses are interchangeable (PDF page 180). Under that syntax, the
declaration gives `Z$` a maximum length of three characters. The guide also
documents chained assignment (PDF page 42). Its grammar (PDF pages 182–183)
covers the chained initialization at 50, computed `GOTO … OF …` at 340 and
990, and `#` as a relational operator, used for inequality at 1970. Both
listings also use chained conjunctions at 1630 and 1670. The upstream README's
`HP?` attribution remains provisional.
[Listing][listing] · [Upstream dialect hint][readme] ·
[HP chained assignment][hp-chain] · [HP string dimensioning][hp-dim] ·
[HP bracket syntax][hp-brackets] · [HP grammar, page 182][hp-grammar-182] ·
[HP grammar, page 183][hp-grammar-183]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `bug.bas` byte-matches the archive member at commit
`45f75052be3f436f2e575f58d4aa611484268227`. It has 5,738 bytes, 255 physical
lines (254 numbered lines and one blank), Git blob
`c80ce0971d50085607ac4282de4a238e92d31db9`, and SHA-256
`491b8690fecb9165e231c3b29ec9fda9d064461841a7e47c06221aba788eb0c9`.
[Pinned source][source]

## Selected transcription differences

| Labels     | Printed and pinned source                                                                                                                                             |
| ---------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 90         | The pin drops the terminal semicolon on the instructions prompt. It retains the corresponding semicolon on the pictures prompt at 1720.                               |
| 310, 970   | The print groups the die expression as `INT(6*RND(0)+1)`. The pin moves `+1` outside `INT`.                                                                           |
| 2230, 2330 | The print skips the computer's head and tail drawing when `R#1` and `U#1` respectively. The pin uses `R=1` and `U=1`, skipping each drawing when the part is present. |
| 2340       | The printed computer tail row ends in `B`. The pin ends the row in `8`.                                                                                               |
| 2450       | The print branches to the farewell when `Y#0`, after a finish is recorded. The pin uses `Y=0`, directing the same branch to the farewell before a finish.             |

[Printed listing][listing] · [Pinned source][source]

## Sample and runtime dependencies

The sample shows same-line `?` input for both prompts, comma-aligned columns
for the instructions table and numeric spacing in the die and leg counts.
A tail roll fails before a body is present, and a head roll fails before a
neck is present. Picture replies include both `NO` and `YES`. Later the
computer gets its last feeler, reports completion, and the final `YES`
produces both pictures, the farewell and `READY`. The diagrams use literal
spaces, `TAB`, semicolons and blank lines. The computer's head and tail in
the sample corroborate the printed drawing branches. [Listing][listing] ·
[Sample][sample]

The print gives separate `RND(0)` calls for the player and the computer.
The sample jumps between part states across columns and supplies neither a
complete draw sequence nor initial RNG state. A replay would need the
original semantics of `RND(0)`, `INT`, and computed dispatch, along with
same-line string input and terminal spacing. The sample covers a computer
win with a final picture, leaving the player-win and final `NO` paths open.
[Listing][listing] · [Sample][sample]

Tracing the printed and pinned listings with a finish recorded (`Y>0`),
the final `NO` branches from 1740 to 300, then to 2480, the second row of the
head drawing. The remaining head rows at 2480–2520 lead to `RETURN` at 2530.
[Printed branches][listing] · [Head drawing and return][sample] · [Pinned source][source]

## Public preparation diagnostics

On interpreter commit `05fc297373480ffcc6d3bc627f69dfc94be6191a`, exported
`parseProgram` and `Basic.reset` each reject the exact pin with
`UNEXPECTED_CHARACTER` for `[` at label 40, physical line 4, column 10,
offset 103. The result is identical across all five public profiles
(`native`, `basic-plus-v4a12-ma2`, `edusystem-30`, `edusystem-30-mark`, and
`altair-8k-4.0`). These preparation results establish the first failure for
each profile. Original-interpreter acceptance and behavioral replay remain
open. [Corpus ledger](classic-games-ledger.json)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=52
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=53
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=54
[readme]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L36
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bug.bas
[hp-chain]: https://bitsavers.trailing-edge.com/pdf/hp/2000TSB/02000-90073_Dec-1973.pdf#page=42
[hp-dim]: https://bitsavers.trailing-edge.com/pdf/hp/2000TSB/02000-90073_Dec-1973.pdf#page=147
[hp-brackets]: https://bitsavers.trailing-edge.com/pdf/hp/2000TSB/02000-90073_Dec-1973.pdf#page=180
[hp-grammar-182]: https://bitsavers.trailing-edge.com/pdf/hp/2000TSB/02000-90073_Dec-1973.pdf#page=182
[hp-grammar-183]: https://bitsavers.trailing-edge.com/pdf/hp/2000TSB/02000-90073_Dec-1973.pdf#page=183
