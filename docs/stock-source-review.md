# STOCK source review

The March 1975 third printing credits D. Pessel, L. Braun, and C. Losik
of the Huntington Computer Project at SUNY in Stony Brook. The attribution
on page 209 discusses separate submissions for EduSystem 30 and EduSystem 10.
The printed version on page 210 gives the authors and a revision date. Its
machine and interpreter revision remain unidentified. The upstream index
suggests BASIC-PLUS. Printed and PDF page numbers agree. [Scan imprint][imprint] ·
[Source credit][credit] · [Listing][listing] · [Upstream index][index]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `stock.bas` has 7,234 bytes and 234 physical lines, including its
last line without a terminating newline. Its SHA-256 is
`ff2381445047818a8cba6fca236fc053e8372cae3f36c8bb0f0881aae661967d`.
The Git blob is `ae128f5d0ba5613df7af5e53cf18b3cae60a7850`. [Pinned source][source]

## Selected transcription differences

| Label    | Printed and pinned source                                                                                                                                                                                                                                                          |
| -------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 101      | The print gives the revision date as 8/18/70. The pin gives 8/18/78.                                                                                                                                                                                                               |
| 114–115  | At 114 the print multiplies by 100 and adds .5 inside `INT`. The pin multiplies by 100.5. At 115 it changes the numeric variable `T5` to `T$`.                                                                                                                                     |
| 122, 126 | The pin replaces the prompt's trailing semicolon with a literal question mark inside the string. At 126 it changes `Z9<1` to `Z9<>1`, skipping instructions for replies greater than 1.                                                                                            |
| 391, 395 | The print closes `INT` before the final division at 391. The pin leaves a parenthesis open. At 395 it changes `X9>0` to `X9=0`, reversing which reports include the net change.                                                                                                    |
| 580, 656 | At 580 the print branches on `Z(I)<=0`, while the pin uses `Z(I)<0`. At 656 the pin changes `C5>=0` to `C5<0`, sending negative cash balances to the acceptance branch and other balances to the retry.                                                                            |
| 949, 955 | At 949 the print subtracts 10 from `W3`. The pin assigns −10 directly, so a preceding increase is lost when both changes target the same stock. At 955 the print closes the first `INT` after `A*S(I)`, then adds `X1`. The pin multiplies by `X1` and leaves that `INT` unclosed. |

The sample on page 211 shows prompts sharing a line with the typed input,
an opening average without a net change, and later averages with a net change.
It also shows an unaffordable order returning to the transaction prompts.
The sample stops at an answered continuation prompt. Historical randomness,
oversold retries, and termination still need replay evidence. [Listing][listing] ·
[Sample run][sample]

## Terminal and interpreter dependencies

The printed listing uses `TAB(20)` at 109, comma-separated portfolio columns
at 340 and 769, and semicolon-terminated prompts before indexed numeric
`INPUT` at 440, 460, 480, 500, and 520. The four numeric arrays at 110 hold
session state in memory. The listing's input and output operate on the terminal.
The listing also uses subroutines, loops, transaction checks, and numeric
rounding. Reproducing the price sequence also requires
evidence for `RANDOMIZE` at 113 and the algorithm and seeding behind `RND(X)`.
[Listing][listing] · [PRINT layout](print-layout-conformance.md)

Labels 751–754 in both versions identify a bell routine and issue
`CHR$(135)` 20 times with a trailing `PRINT` semicolon before a blank
`PRINT` ends the line. A separate synthetic probe on the reconstructed
RSTS V4A-12 MA2 disk reports 135 from `ASCII(CHR$(135))`. Printing the
conversion between `A` and `B`, followed on the same line by `TAB(3)` and
`C`, produces bytes `41 07 42 20 43 0d 0a` on the SIMH console in two runs.
The conversion preserves the byte value, and this console path emits BEL without
consuming a print column. The STOCK sample establishes the text layout. The
original terminal's control and parity behavior remain unknown. The second
synthetic program accepts `-2` and prints `-2` from element 1 of its declared
numeric array. [Listing][listing] · [Sample run][sample] · [Archived V4A build][v4a]

Run these programs separately on the archived build. Supply `-2` at the second
program's INPUT prompt.

```basic
10 PRINT ASCII(CHR$(135))
20 PRINT "A";CHR$(135);"B";
30 PRINT TAB(3);"C"
40 END
```

```basic
10 DIM A(1)
20 INPUT A(1)
30 PRINT A(1)
40 END
```

At `ee20147`, whole-source preparation of the unchanged pin reports
`UNSUPPORTED_STATEMENT` for `RANDOMIZE` in native BASIC at label 113,
physical line 13, column 6, offset 684. The selected `basic-plus-v4a12-ma2`
profile reports `UNSUPPORTED_LEXICAL_FORM` on `CHR$` at label 753,
physical line 150, column 12, offset 4838. Both profiles parse the isolated
indexed numeric INPUT example above. The selected runtime driver rejects it
during `Basic.reset` with `UNSUPPORTED_MA2_INPUT` at label 20, line 2,
column 10, offset 21. The ledger retains `verifiedDialect: null` and
`behaviorStatus: not-run`. [Pinned source][source] ·
[Native inventory](classic-games-inventory.md) · [Selected INPUT](ma2-input-rows.md)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=209
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=210
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=211
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/stock.bas
[index]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L110
[v4a]: rsts-v4a-build.md
