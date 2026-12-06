# AWARI source review

The March 1975 third printing credits Geoff Wyvill of Bradford University for
the published AWARI, also known as BEANS. Page 20 names DIGITAL PDP-11 BASIC
and separately credits Christopher Stolz for the submitted KALAH version. The
description starts on page 19. Page 21 contains the listing and a sample run dated
16 May 1973. The book leaves the monitor and interpreter revision unspecified.
These page numbers identify both the printed pages and the PDF pages.
[Scan imprint][imprint] · [Description][description] · [System and author credit][credit] ·
[Listing and sample][listing]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `awari.bas` has 1,916 bytes and 69 physical lines, with SHA-256
`710941bd1b5d71b56d6b4cec2b50a892d078b59893d7f00ce168f49b1fa46125`.
[Pinned source][source]

## Verified transcription differences

| Labels        | Printed and pinned source                                                                                                                                                                                                                                                              |
| ------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 50, 70        | The printed conditional compares the move with `H`. The pinned version uses the literal 6.                                                                                                                                                                                             |
| 55, 75        | The printed branches compare `E` with zero, using `=` at 55 and `>` at 75. The pinned version tests `E=1` in both places.                                                                                                                                                              |
| 85            | The printed loss message uses adjacency between the negated score and the following string. The pinned line inserts a semicolon.                                                                                                                                                       |
| 205           | The printed assignment initializes `E` to zero. The pinned line sets it to 2.                                                                                                                                                                                                          |
| 210           | The printed accumulator multiplies `F(N)` by 6 before adding `K`. The pinned expression adds both 6 and `K` to `F(N)`.                                                                                                                                                                 |
| 570, 580, 585 | The printed display subroutine starts at 580, pads values below 10, then prints the value with a trailing semicolon on 585. The pinned file puts padding on 570, checks for nonzero instead, and prints with no trailing semicolon at the called label 580. The pinned file omits 585. |
| 625           | The printed capture adds to `B(H)`. The pinned statement adds to `B(M)` and then zeros that cell.                                                                                                                                                                                      |
| 815           | The printed line resets `Q` to zero before assigning `M` from `J`. The pinned line omits the reset.                                                                                                                                                                                    |
| 820           | The printed transfer tests the board element for equality with zero. The pinned test uses inequality.                                                                                                                                                                                  |
| 840           | The printed code compares `R` with `Q` and updates `Q`. The pinned code compares `R` with zero and assigns to `G(J)`.                                                                                                                                                                  |
| 850           | The printed score calculation uses `B(13)` and `B(6)`. The pinned calculation uses `G(13)` and `G(6)`.                                                                                                                                                                                 |
| 860           | The printed comparison uses `F(N)*6+K` and divides `F(I)` by `6^(7-C)` before adding `.1` inside `INT`. The pinned comparison adds 6 to `F(N)`, omits the power, and adds 1 outside `INT`.                                                                                             |
| 890           | The printed `CHR$` output keeps the current print line with a trailing semicolon. The pinned output omits it.                                                                                                                                                                          |

All examples are from printed page 21 and the pinned file. [Listing][listing] ·
[Pinned source][source]

## Opening data and loop entry

Both listings show one zero at `DATA` label 5. Label 10 reads it into `N`.
The history read at 15 is inside a loop from zero to `N-1`. Labels 25 and 30
initialize the board separately. The upstream notes suggest omitted source
data and exhaustion of the DATA pool. The archived V4A-12 MA2 and V04B-17
`SKIP` probe shows that these systems can skip an initially empty ascending
range. The selected profile also skips the history loop in an isolated run of
the three unchanged opening lines. That behavior and the visible zero leave
the original DATA pool and the printed listing's interpreter revision open.
[Listing][listing] · [Upstream notes][notes] ·
[Archived loop probes](selected-ma2-loops.md)

## Execution evidence needed

At `7ed5258`, selected `basic-plus-v4a12-ma2` preflight of the pinned file
reports `UNSUPPORTED_LEXICAL_FORM` at label 20, column 9, on the first
backslash separator. Both versions use backslashes on that line. The printed
source also uses inline `THEN` statements, including nested conditions at 110. The system notes say a false inline condition transfers to the next
line. The listing also includes a transfer from 215 to 230 before the `NEXT`
at 220 and display output
that keeps the current line across calls to 580. The printed sample shows
repeat turns and a three-point player win. A
revision-matched replay is needed to establish the behavior of these forms,
the history initialization and the full sample. This review records source
differences and the printed system attribution. Interpreter and behavioral
certification remain open. [System notes][credit] · [Listing and sample][listing]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=19
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=20
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=21
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/awari.bas
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L31
