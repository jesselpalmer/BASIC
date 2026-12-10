# HANG source review

The March 1975 third printing of _101 BASIC Computer Games_ credits high-school
sophomore Kenneth Aupperle on page 118. It mentions separate submissions by
Brandy Brylawski and W. K. Bateman. The listing header on page 119 credits Dave
Ahl of Digital for the version based on Aupperle's program at Half Hollow Hills
High School. Page 119 holds the complete listing and the partial sample run.
Printed and one-based PDF page numbers agree. The HANG entry leaves the sample's
host and interpreter revision unspecified. Page 118 explicitly identifies
`&` as shorthand for `PRINT`. [Imprint][imprint] · [Credit and description][credit] ·
[Listing and sample][listing]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `hang.bas` byte-matches the archive member. The archive embeds
upstream commit `45f75052be3f436f2e575f58d4aa611484268227`. It has 3,311 bytes, 77 numbered
physical lines, no final newline, Git blob
`322ce3d660d5d8db811fb658bc9512597c7580c0`, and SHA-256
`58f4fbda78a8a1530cf5c196a88fcb3552f0b23f1619c09a51f81af0ebc34054`.
[Pinned source][source]

## Related DECUS edition

The August 1973 DECUS RSTS-11-13 release catalogs `HANG.BAS` in Ahl's
_Games, Puzzles and Recreation–1_ for RSTS V4A-12 or RSTS/E V05-21. The
archived file has 3,381 bytes across 77 CRLF-terminated lines and SHA-256
`51ca03930a607f531c2d1884c76ef65de0fe771316c2a3575b209c283f4f313f`.
It repeats the Ahl and Aupperle credits and agrees with the March 1975
listing on the selection, string extraction and drawing forms below.
Its loss branch at 610 goes to 320. The March 1975 and pinned versions
go to the replay prompt at 370. This establishes a closely related RSTS
edition and supports the upstream BASIC-PLUS hint. The exact interpreter
for the book listing and sample remains unverified.
[DECUS catalog][decus-catalog] · [DECUS source][decus-source] ·
[Listing and sample][listing] · [Upstream hint][readme]

## Transcription differences

| Labels       | Printed listing and pinned transcription                                                                                                                                                                                                           |
| ------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 10–25, 50–60 | The printed credits use labels 10, 15 and 20. The pin uses 15, 20 and 25, duplicating the opening label 25. The pin moves the used-letter reset from 60 to 50, duplicating the mask reset, and uses `D$(1)` where the printed loop writes `D$(I)`. |
| 30, 100–110  | The print declares numeric `U(50)` and reads and marks the selected `U(Q)`. The pin declares a string array, compares `U$(Q)` with numeric 1 and writes `U$(1)`. The print uses bare `RND` and the pin uses `RND(1)`.                              |
| 80–90        | The printed setup fills column 1 with twelve marks and row 1 with seven. The pin repeatedly sets only `P$(1,1)` at 80 and fills seven cells in column 1 at 90.                                                                                     |
| 160          | The print assigns the character returned by `MID(A$,I,1)` to each `L$(I)` inside an assignment with a postfix `FOR`. The pin assigns the whole word to `L$(I)` and appends a separate `MID$` assignment with the loop modifier.                    |
| 230          | The repeated-letter test compares `G$` with `N$(I)` in the print. The pin compares it with `HN`.                                                                                                                                                   |
| 470          | The pin omits the first drawing target, 480, from `ON M GOTO`. The first miss would select the body at 490 under one-based dispatch, although the message table at 410 still announces a head. The sample shows the head on that miss.             |

[Printed listing][listing] · [Pinned source][source] · [DECUS source][decus-source]

Page 118 directs readers to add words after statement 508, which is absent
from page 119. The listing sets the count at 40 and stores 50 words in
`DATA` at 700–780. With the printed counter starting at 1 and increasing
after each new selection, `C<N` at 95 allows at most 49 selections before
the exhaustion message when `N=50`. The sample does not reach that branch.
[Description][credit] · [Listing and sample][listing]

## Sample and replay

The sample shows same-line letter input, a comma-separated history, and an
eight-character mask. It shows three misses drawing the head, body and first
arm in order. The correct letter A reveals two positions, and O reveals one.
Each correct letter leads to a whole-word prompt. The visible pattern and
rejected letters identify dictionary entry 36, `MAHOGANY`, among the printed
words. The two whole-word prompts show no entered word. The excerpt ends after
the third drawing. The
`READY` at the bottom of the listing column belongs to the listing.
[Listing and sample][listing]

Replay requires the historical effects of `RANDOMIZE` and bare `RND`, numeric
and string array indexing, postfix `FOR` on assignments and `READ`, `RESTORE`
and string `DATA`, `MID`, inline `IF … THEN … ELSE`, and computed dispatch. The
drawing uses literal character cells, including backslashes, and depends on
semicolon-suppressed line breaks and blank `&` output. With no initial RNG
state or complete input sequence, the sample provides selected observations
for a known word. Complete win, loss, replay and exhaustion paths remain open.
[Listing and sample][listing]

## Public preparation diagnostics

On interpreter commit `0094a8f6df9717f9e4a64eeea1f455fa74d216c9`, exported
`parseProgram` and `Basic.reset` gave the same first diagnostic for the exact
pin within each public dialect. The physical line and column are one-based.
Offsets are zero-based.

| Public dialect         | Code and token                                          | BASIC label | Line | Column | Offset |
| ---------------------- | ------------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `UNEXPECTED_CHARACTER` at `&`                           | 25          | 4    | 4      | 169    |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` at the `FOR` after `READ A$` | 150         | 15   | 13     | 594    |
| `edusystem-30`         | `UNEXPECTED_CHARACTER` at `&`                           | 25          | 4    | 4      | 169    |
| `edusystem-30-mark`    | `UNEXPECTED_CHARACTER` at `&`                           | 25          | 4    | 4      | 169    |
| `altair-8k-4.0`        | `UNEXPECTED_CHARACTER` at `&`                           | 25          | 4    | 4      | 169    |

The source review records observed differences. Source certification, dialect
certification, required features and behavioral acceptance remain open.
[Corpus ledger](classic-games-ledger.json)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=118
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=119
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hang.bas
[readme]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L67
[decus-catalog]: https://pdp-11.trailing-edge.com/rsts11/rsts-11-013/index.html
[decus-source]: https://pdp-11.trailing-edge.com/rsts11/rsts-11-013/HANG.BAS
