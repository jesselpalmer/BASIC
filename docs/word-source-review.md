# WORD source review

The March 1975 third printing of _101 BASIC Computer Games_ credits Charles
Reid of Lexington High School on page 236. The listing on page 237 credits
Chris Reid and gives his class year as 1973. Page 237 also contains the
sample run. The printed and one-based PDF page numbers agree. The printed
entry leaves the computer and interpreter unspecified. The upstream index
suggests BASIC-PLUS. [Scan imprint][imprint] · [Description and credit][credit] ·
[Listing and sample][listing] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `word.bas` matches the pinned archive member and GitHub blob
byte for byte. It has 1,564 bytes and 61 physical lines, with no terminal
newline. Its Git blob is `64fde1d4a2e91a29bd8353d0f9a02faba4604e12` and its
SHA-256 is `29732d86fed02d5af956e4800c2359f0b16cf176d94efca2a017771d43fc0776`.
[Pinned source][source] · [Pinned archive][archive]

## Selected transcription differences

| Labels  | Printed and pinned source                                                                                                                                                                              |
| ------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 2       | The print has three bare `PRINT` statements before the title. The pin has two.                                                                                                                         |
| 5, 100  | The printed declaration gives the secret-word codes a numeric array `S`. The pin declares `S$`. Both versions read into scalar `S$` and send its codes to numeric `S` at 100.                          |
| 172     | The printed direct-win test compares the guess with the secret string `S$`. The pin compares with a literal dollar sign.                                                                               |
| 190     | The print tests the first input code for equality with 63, the code for `?`. The pin tests for any code below 65.                                                                                      |
| 231–232 | The print appends a matching code at `P(Q)` and advances `Q`. The pin writes to `P(J)` and assigns `Q=0+1`.                                                                                            |
| 280     | The print places the match count immediately between two literals and keeps a space after the final dots. The pin adds spaces around the count inside the literals and drops the space after the dots. |
| 310     | The print places `S$` after the quoted reveal message, followed by a colon and bare `PRINT`. The pin inserts a stray quote after `S$`.                                                                 |

Page 236 refers to data statements 512 and 513. The listing and pin both put
the word list at 530 and 540 and give its size as 12.
[Description][credit] · [Listing][listing] · [Pinned source][source]

## Printed sample and interpreter dependencies

The sample rejects a six-letter entry and reports the first solution in six
counted guesses. Its clues show the common letters and retain exact positions
across guesses. The player answers `YES` to replay, solves the second round
in five guesses, and answers `NO` to return to `READY`. The listing removes
the rejected entry from the guess count at 410. It checks for `?` before
checking the input length, reveals the secret on that path and starts another
round via 320. The sample shows the give-up hint and leaves the reveal path
unexercised. [Listing and sample][listing]

Replay depends on `RANDOMIZE`, bare `RND` and `INT` to select a word after
`RESTORE`, followed by numeric and string `READ` from the same data pool.
The sample leaves the seed and random values unspecified. The matching code
relies on both directions of `CHANGE` and on array cell zero carrying the
string length. The terminal output relies on colon-separated statements,
same-line input prompts, adjacent print items, numeric spacing and comma
print zones. The sample leaves the behavior of repeated letters and the
original interpreter's array limits open. [Listing and sample][listing]

## Public preparation diagnostics

On BASIC revision `fe8e50869ec87716deb94f692851e4b1c95de97f`, public
`parseProgram` and `Basic.reset` throw the same first syntax diagnostic per
profile on the exact pin. Lines and columns are one-based. Offsets are
zero-based.

| Profile                | Diagnostic                                              | Location                                   |
| ---------------------- | ------------------------------------------------------- | ------------------------------------------ |
| `native`               | `UNTERMINATED_STRING` on the stray quote                | Label 310, line 52, column 34, offset 1207 |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_MA2_STATEMENT` on array-to-string `CHANGE` | Label 275, line 42, column 5, offset 854   |
| `edusystem-30`         | `UNTERMINATED_STRING` on the stray quote                | Label 310, line 52, column 34, offset 1207 |
| `edusystem-30-mark`    | `UNTERMINATED_STRING` on the stray quote                | Label 310, line 52, column 34, offset 1207 |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` on `CHANGE`                  | Label 100, line 15, column 5, offset 419   |

Removing only the stray quote in memory exposes `UNSUPPORTED_STATEMENT` on
`RANDOMIZE` at 20 in native, and `UNEXPECTED_TOKEN` on the first colon at 2
in both EduSystem profiles. The MA2 and Altair diagnostics recur. The book
uses these statements and colon separators. The inventory's native diagnostic
records the colon rejection on its earlier interpreter baseline. Source
certification, historical interpreter identification and behavioral replay
remain open.
[Native inventory baseline](classic-games-inventory.md) · [Listing][listing] ·
[Pinned source][source] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=236
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=237
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L123
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/word.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
