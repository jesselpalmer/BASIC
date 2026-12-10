# HOCKEY source review

The March 1975 third printing of _101 BASIC Computer Games_ credits
Charles Buttrey of Eaglebrook School in Deerfield, Massachusetts, as the
author and thanks Mrs. Kingsley Norris for submitting the program.
Label 30 on printed/PDF page 131 reads
`REM *** CONVERTED FROM BRAND X TO DIGITAL RSTS/E BY DAVID AHL`.
David Ahl converted the published listing for DIGITAL RSTS/E. The original
“BRAND X” system, the RSTS/E and BASIC interpreter revisions, and the
sample's terminal configuration remain unidentified. Printed/PDF page 130
contains the description and author credit, page 131 contains the numbered
listing, and page 132 contains the sample. [Scan imprint][imprint] ·
[Description and author credit][credit] · [Listing and conversion credit][listing] ·
[Sample][sample] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The extracted `hockey.bas` matches that archive member byte for byte. It has
5,578 bytes and 229 physical lines, with 229 line feeds including the final
newline. Its SHA-256 is
`5f5d0fc906aa547a760b0318eec5621fa7c5f84a3013c90e7b43ae17e9893ca2`,
and its Git blob is `b68a3c8032aca4b6a52158d62f85205996d3029d`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels          | Printed and pinned source                                                                                                                                                                                    |
| --------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 180             | The print places the score variable `A` immediately after the quoted Cornell text. The pin inserts a semicolon before `A`.                                                                                   |
| 430, 1090, 1110 | The print spells the possession message `REGAINS`. The pin spells it `REGINS`.                                                                                                                               |
| 560             | The print sends Cornell's non-icing slap shot to `380`, which rolls for the shot result. The pin sends it to `360`, where the flick-shot test falls through to the wrist-shot message before reaching `380`. |
| 700             | The print gives the invalid-choice message a plain numeric label. The raw pin starts the physical line with `\700`. It is the fall-through after the three choice tests, followed by `GOTO 650` at 710.      |
| 2080, 2260      | The print uses a leading space in the overtime prompt `" YOUR SHOT"` and two exclamation marks in its game-over message. The pin uses `"Y OUR SHOT"` and three exclamation marks.                            |

Both listings skip 80 between the team prompt and input. The 228 valid
labels in the pin are unique and span the rest of the printed sequence
apart from the malformed 700. Every explicit numeric `GOTO` and `THEN`
target in the pin has a valid label. [Listing][listing] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `13a6a5732e0645b46ae8cfd297d372986c137eb3`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` both report `INVALID_LABEL`
on the raw token `\700` with diagnostic label `null`, physical line 69,
column 1 and offset 1709. The code and location agree across `native`,
`basic-plus-v4a12-ma2`, `edusystem-30`, `edusystem-30-mark` and
`altair-8k-4.0`. The MA2 message gives an upper label limit of 32767.
The other four profiles report 65535. Physical lines and columns are
one-based. The character offset is zero-based. [Pinned source][source] ·
[Native inventory](classic-games-inventory.md)

## Printed sample and interpreter dependencies

The player enters `HARVARD` at the team prompt and uses all three shots.
The face-off scores, in Cornell–Harvard order, move from 0–0 through 0–1,
0–2, 1–2, 2–2 and 2–3 to a 3–3 tie at the first intermission. The second
period restarts at 3–3, then the scores proceed through 3–4, 4–4, 4–5 and
4–6 to 5–6. The sample shows icing, possession changes, goals, and shots
that go wide, hit the post or are saved. It ends after the second-period
score of Cornell 5, Harvard 6. The next page starts HORSES. The third
period, final score, sudden-death play, high-sticking penalties and the
invalid-choice retry remain outside the printed sample.
[Sample][sample] · [Next page][next]

The listing draws the scoring threshold with `RND(X)` before assigning
`X=1` and continues to use `RND(X)` as `X` changes with each period. A
historical replay needs evidence for the initial numeric state and random
sequence, adjacent print items and numeric spacing, and the same-line
prompts and input echo. The historical interpreter revision and complete
game behavior remain open. [Listing][listing] · [Sample][sample] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=130
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=131
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=132
[next]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=133
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L73
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hockey.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
