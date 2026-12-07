# KING source review

The March 1975 third printing credits James A. Storer of Lexington High School
on printed/PDF page 138 and identifies his DECUS submission as BASIC-8-346,
_Pollution Game_. The numbered listing begins on page 139 and continues on
page 140 alongside the sample run. [Scan imprint][imprint] ·
[Attribution][description] · [Listing][listing] · [Continuation and sample][sample]

The DECUS catalog records TSS-8 and BASIC for entry 8-346 on page 8-52. It
prints Storer's middle initial as E. The book and the June 29, 1970 DECUS
acknowledgment of his submission both use A. Storer describes the book code
as modified from his original. The book leaves the system for its KING listing
unspecified. The upstream README's `BASIC-PLUS` designation remains a hint,
and the ledger keeps the dialect unverified.
[DECUS catalog scan, second image][catalog] · [DECUS acknowledgment][submission] ·
[Storer's archive][storer] · [Pinned README][readme]

The March 1975 scan has SHA-256
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `king.bas` has 9,173 bytes and 287 physical lines. Its SHA-256 is
`a03d3f1b189d0d8b6bc0293a64e5cadb7e09c192937687f3278386044e2fdb91`.
The reviewed bytes match the upstream archive member at the pinned commit.
[Pinned source][source]

## Selected transcription differences

| Label     | Difference in the pinned listing                                                                                      |
| --------- | --------------------------------------------------------------------------------------------------------------------- |
| 50        | The pin omits the closing parenthesis for the starting treasury's `INT` call.                                         |
| 240       | The pin sends a repeat invalid land sale to label 270. The print returns directly to the prompt at 200.               |
| 310       | The pin appends a `//` transcription note to the arithmetic statement. The print ends after the arithmetic.           |
| 1170      | The pin adds an unmatched closing parenthesis to the forced-expense `INT` expression.                                 |
| 1189      | The pin divides the treasury shortfall by 4. The print divides it by the land price `W`.                              |
| 1224      | The pin changes `C>0` to `C>=0`, skipping the 20-worker adjustment when `C` is zero.                                  |
| 1250      | The pin adds the term for land sold to industry in the population change calculation. The print subtracts it.         |
| 1290      | The pin updates land-sale amount `H`. The printed row updates population `B`.                                         |
| 1305      | The pin multiplies the `RND(1)` value by 1.5 in the crop loss calculation. The print adds 1.5 before division by two. |
| 1520      | The pin compares `N5-1` with the constant 5. The print compares with `X5` to reach the successful ending.             |
| 1840–1845 | The pin omits the trailing semicolon and leading space that join the printed closing message on one line.             |

The pin uses a starting treasury base of `64000`. Storer's archived original
uses `60000`, and the printed sample begins with 60,259. The second digit in the
book's listing at label 50 is hard to resolve in the scan. The word `read` in the
pin's note at label 310 is prose, so the ledger omits the earlier data feature
flag for that row.

[Printed listing][listing] · [Continuation and sample][sample] · [Storer's archive][storer] · [Pinned source][source]

## Interpreter and terminal evidence

At `6faf77a`, `parseProgram` reports `UNSUPPORTED_STATEMENT` on `RANDOMIZE`
in the native profile at label 6 (physical line 5, column 3, offset 82). The
selected MA2 profile reports `UNSUPPORTED_LEXICAL_FORM` in the transcription
note at label 310 (line 59, column 27, offset 2164). The EDUSYSTEM-30 profile
reports `EXPECTED_TOKEN` for the closing parenthesis at label 50 (line 29,
column 55, offset 1161). The inventory preserves the older native baseline
diagnostic on the colon in the label 310 transcription note.
[Native inventory](classic-games-inventory.md) · [Pinned source][source]

The print and pin use `RANDOMIZE`, repeated `RND(1)` calls, and `INT` in
calculations. A historical replay needs the originating interpreter's random
sequence and numeric behavior, along with terminal prompt and input
formatting. The printed transcript shows input following the prompt on the
same line, rejects a request to plant 700 square miles when 400 remain, and
ends after 1,174 deaths in one year. [Printed listing][listing] · [Sample run][sample]

The printed instructions describe pausing by answering zero to each budget
question. Entering `1000` at the opening prompt branches from label 14 to 1960.
Labels 1960–1998 request and validate years served, treasury, countrymen,
workers, and land as numeric input. Label 1994 branches to the budget loop at
label 100 for land values above 1,000 and at most 2,000. The printed sample
covers one losing run. Historical replay, manual resumption, and completion of
the eight-year term remain open.
[Printed instructions][description] · [Continuation and sample][sample] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=138
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=139
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=140
[catalog]: https://pop.aconit.org/Documents/decus_lib_73b.tif
[submission]: https://www.cs.brandeis.edu/~storer/LunarLander/PollutionGame/PollutionGameDecusSubmission.jpg
[storer]: https://www.cs.brandeis.edu/~storer/LunarLander/LunarLander.html
[readme]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/king.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
