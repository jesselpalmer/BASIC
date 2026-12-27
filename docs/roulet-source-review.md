# ROULET source review

The March 1975 third printing of _101 BASIC Computer Games_ introduces ROULET,
the European roulette table, on page 189. The listing starts on page 190 and
ends on page 191, beside the sample run. Printed page numbers match the PDF
page numbers. Page 189 gives the original author as unknown and mentions
earlier computer roulette programs in FORTRAN and LISP. The book leaves the
BASIC listing's machine, dialect, and interpreter revision unidentified. The
upstream index gives `generic` as its dialect hint.
[Scan imprint][imprint] · [Description and source][description] ·
[Listing start][listing] · [Listing end and sample][sample] · [Upstream index][index]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream tarball for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The exact `roulet.bas` member has 8,997 bytes and 343 physical lines, with
342 line feeds and no final newline. Its SHA-256 is
`9f4ed131e1cf0b5f3ed0852d9e2068f52ac38c626d4277c1cfc5854e71a8aff7`
and its Git blob is `7f6c5e2a3d6654a2ffeb8976e16e0ac61152aeed`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC labels     | Printed and pinned source                                                                                                                                                                                          |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 1030–1050        | Printed 1030 and 1040 contain the two complete greeting strings, followed by a blank `PRINT` at 1050. The pin leaves 1030 as `PRINT "` and moves the greeting strings to 1040 and 1050.                            |
| 1180–1230        | The pin drops the leading `PRINT` commas from all four payoff lines, the trailing semicolon at 1220, and the leading space inside the continuation string at 1230. These affect indentation and line continuation. |
| 1360, 1370       | Both printed lines that draw the top of the table use a leading `PRINT` comma. The pin drops both commas. The next leading `PRINT` comma at 1380 is present in both sources.                                       |
| 2950, 2970, 3290 | Both dispatch tables still target 3290 for spins 16 and 34. The listing prints the red/even/column 1 result at 3290, while the pin numbers that statement 2980 and has no target 3290.                             |
| 4450–4470        | The listing has one blank `PRINT` at 4450 and one at 4460 before updating the running total at 4470. The pin repeats 4460 on two consecutive physical lines.                                                       |
| 4690             | The printed loss message starts with a space before `YOU`. The pin moves the space inside the word (`Y OU`).                                                                                                       |

[Listing start][listing] · [Listing end][sample] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` each throw `BasicSyntaxError`
on the exact archived member. Both entry points give the same first diagnostic
within each profile. Physical line and column are one-based. The UTF-16 source
offset is zero-based.

| Profile                | Diagnostic code       | Message                  | BASIC label | Line | Column | Offset |
| ---------------------- | --------------------- | ------------------------ | ----------- | ---- | ------ | ------ |
| `native`               | `UNTERMINATED_STRING` | `Unterminated string`    | 1030        | 3    | 12     | 64     |
| `basic-plus-v4a12-ma2` | `EXPECTED_EXPRESSION` | `Expected an expression` | 1380        | 39   | 11     | 1379   |
| `edusystem-30`         | `UNTERMINATED_STRING` | `Unterminated string`    | 1030        | 3    | 12     | 64     |
| `edusystem-30-mark`    | `UNTERMINATED_STRING` | `Unterminated string`    | 1030        | 3    | 12     | 64     |
| `altair-8k-4.0`        | `UNTERMINATED_STRING` | `Unterminated string`    | 1030        | 3    | 12     | 64     |

MA2 points to the leading comma at 1380. The other four profiles point to
the unmatched opening quote at 1030. The preparation checks stopped before
program execution.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay scope

The sample requests the instructions and the table drawing. The first round
places $100 on odd and $100 on column 1. The spin lands on 1, red and odd in
column 1, for a gain of $300. After a `YES` replay response, the second round
places $100 on even, $100 on red, and $10 on 6. The spin lands on 9, red and
odd in column 3. The round loses $10, leaving a cumulative gain of $290.
The transcript ends with another `YES`. It contains no next spin, zero
outcome, invalid wager, or quit sequence.
[Printed sample][sample]

Historical replay still requires the original interpreter and its terminal
behavior. The listing calls `RANDOMIZE` before each scaled bare `RND` and
routes spins through computed `ON … GO TO` dispatch. Replay also needs the
leading comma print zones, adjacent print items, semicolon continuation, and
numeric spacing used for the instructions, board and payouts. The `YES`
branch at 4610 goes back to the wagers at 1800, preserving the cumulative
total updated at 4470. The `NO` branch at 4600 leads to the final summary.
Whole-listing certification, dialect attribution, interpreter feature support,
and behavioral acceptance remain open.
[Listing start][listing] · [Listing end and sample][sample] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=189
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=190
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=191
[index]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L101
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/roulet.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
