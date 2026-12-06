# FOOTBL source review

The March 1975 third printing credits Digital Equipment Corporation in Maynard,
Massachusetts, for FOOTBL on printed/PDF page 101. Both the listing's opening
banner and the sample output identify it as a PDP-11 BASIC demonstration. The
listing starts on page 102 and ends on page 103 alongside the sample run. The
book names no monitor or interpreter revision. Page 104 begins Raymond W.
Miseyka's separately credited FOTBAL listing. [Source credit][credit] ·
[First listing page][listing] · [Last listing page and sample][sample] ·
[FOTBAL listing][fotbal]

The scan SHA-256 is `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `footbl.bas` is 8,115 bytes and 375 physical lines with SHA-256
`433f309826eaa8c444e6dff222972502e862cca9f1b029b974ff363a1da94553`.
[Scan imprint][imprint] · [Pinned source][source]

## Verified transcription differences

| Label | Printed and pinned source                                                                                                                                                                                    |
| ----- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 390   | The printed `READ` fills `R(I)`, the array declared at 370 and consulted at 3630. The pinned `READ` fills `K(I)`. [Page 102][listing] · [Page 103][sample]                                                   |
| 650   | The printed expression multiplies `O` by the random term beginning with `20`. The pinned expression adds `O` and that term. Both spell the exponentiation operator `^`. [Page 102][listing]                  |
| 1770  | The printed expression adds 30 and the `INT` result, with the cubed random draw subtracted from 1. The pinned expression multiplies the `INT` result by 30 and adds the cubed draw to 1. [Page 102][listing] |
| 2140  | The print uses `X<5`. The pinned file uses `X<=5`. [Page 102][listing]                                                                                                                                       |
| 2670  | The printed timeout branch targets 2600. The pinned branch targets 2690. [Page 103][sample]                                                                                                                  |
| 2690  | The print decrements `U2`. The pinned assignment increments it. [Page 103][sample]                                                                                                                           |
| 3080  | The printed expression starts with the array lookup `D(A,M1)`. The pinned expression starts with `G+(DA*M1)`. [Page 103][sample]                                                                             |

At `bcf0379`, selected `basic-plus-v4a12-ma2` preflight of the pinned file
reports `UNSUPPORTED_LEXICAL_FORM` at label 3080, column 15, on the transcribed
`DA`. The scan uses the short array name `D` at that position. The ledger
retains its historical first-native diagnostic at the exponent operator on
label 650. [Pinned source][source] · [Page 103][sample]

## Execution evidence needed

The listing combines a single-line numeric `DEF FNT` with `SIN` and `COS` at
360, zero-based numeric arrays and indexed `READ` at 370–520, `RANDOMIZE`
and both `RND(0)` and `RND(X)`, exponentiation, and `STOP` at 2820. Its sample
run gives a candidate output oracle for the instructions, initial kickoff,
and several subsequent input choices. A revision-matched reference is needed
to establish the random stream, terminal formatting, and the behavior of
termination after the final score. The examples above establish a reviewed
source difference and the printed PDP-11 BASIC attribution. Source,
interpreter and behavioral certification remain open. [Page 102][listing] ·
[Page 103][sample]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=101
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=102
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=103
[fotbal]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=104
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/footbl.bas
