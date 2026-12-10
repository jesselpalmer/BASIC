# FURS source review

The March 1975 third printing of _101 BASIC Computer Games_ titles the entry
FURS (Fur Trading Expedition). Page 106 credits Dan Bachor of the University
of Calgary as the original author and thanks Ann Brebner for sending the
program. Page 107 contains the numbered listing and page 108 contains the
sample run. Printed and one-based PDF page numbers agree. The description,
listing and sample leave the computer, BASIC implementation and revision
unidentified. [Scan imprint][imprint] · [Description and credit][credit] ·
[Listing][listing] · [Sample run][sample]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The reviewed `furs.bas` is byte-identical to the archive member at commit
`45f75052be3f436f2e575f58d4aa611484268227`. It has 5,728 bytes, 171 physical
lines (170 numbered and one blank, with no terminating newline), Git blob
`b8d1e31480a7206f1407336a1646861dc035a520` and SHA-256
`7d9789125f689112f191bef023024f1601456e2ee61e3bfa622c17aad64c8a0b`.
[Pinned source][source]

## Selected transcription differences

| Labels         | Printed and pinned source                                                                                                                                                                                                                                    |
| -------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 22, 25         | The additional call to the answer subroutine is at printed label 25 and pinned label 22.                                                                                                                                                                     |
| 335            | The print uses semicolons around `B$` in the pelt prompt. The pin uses adjacency. Both end the statement with a semicolon before indexed input at 338.                                                                                                       |
| 506, 508, 1425 | The printed replay branch at 1425 targets the blank `PRINT` at 508. The pin puts that statement at 506 and still branches to 508, which is absent from the pin.                                                                                              |
| 1176–1181      | The print divides by `10^2` for the Hochelaga beaver and fox prices at 1176–1177. The pin divides by `0^2`. The two expense messages follow at printed labels 1180 and 1181. The pin gives them labels 180 and 181, before the route in numeric label order. |
| 1240, 1312     | The print jumps to 1410, just before the itemized sale lines. The pin jumps to 1418, the balance calculation, and skips those lines on these paths.                                                                                                          |
| 1402           | The print ends the yes/no `PRINT` with a comma before `INPUT B$` at 1403. The pin drops the comma. The sample shows the input marker and reply on the same row as the answer instruction, after a wide gap. The question is on the preceding row.            |

The scan at 1209 shows an unslashed `O` followed by a slashed zero in
`RND(O0)`, matching the pin. The price calculations and the New York event
calculation at 1270 use the single slashed zero in `RND(0)`. The Stadacona
sample output gives evidence that the event branch ran in the sampled version.
The executed source and the value or handling of `O0` remain open.
[Listing][listing] · [Sample run][sample] · [Pinned source][source]

## Sample and runtime dependencies

The sample opens with $600 and 190 pelts and records four rounds in the
order New York, Stadacona, New York, Hochelaga. It shows the loss of all
pelts, rejected fox pelts, reduced prices for damaged mink and beaver,
and a completed Hochelaga sale. Balances progress through $495, $487.9,
$535.6 and $536.4. The Stadacona and second New York rounds display the
itemized sale pairs present in the printed path through 1410. The sample
ends at a `NO` reply to the next-year prompt. The closing messages, terminal
return and the `STOP` path at 1284 still need observed execution.
[Sample run][sample] · [Listing][listing]

Replay needs the behavior of `RANDOM` at 2 and the argument and sequencing
rules for `RND`, along with `INT`-based price rounding, exponentiation and
numeric output formatting. Terminal behavior includes text replies at 1403, an indexed
numeric `INPUT` into `F(J)` at 338, and continued output for the pelt prompts
and paired sale prices at 1412–1417. The listing uses both index 0 and indices
1–4 of `F`, `RESTORE` and string `READ` at 315–332, spaced `GO TO`, and a jump
out of the pelt-counting loop at 342. A historical comparison needs the
original host behavior for these forms and for the jump to the exit code at
2200–2220 past `END` at 2046. The sample establishes visible outcomes and
spacing and leaves the random seed, draw sequence and all unshown branches
open. [Listing][listing] · [Sample run][sample]

## Public preparation diagnostics

On interpreter commit `fdd1e1769ef8fc8fcab4ea42ff4d476d0680904e`, the public
`parseProgram` and `Basic.reset` throw the same first syntax diagnostic within
each profile when given the unchanged UTF-8 source. Lines and columns are
one-based and offsets are zero-based.

| Profiles                                | Diagnostic                     | BASIC label | Source line | Column | Offset | Source form |
| --------------------------------------- | ------------------------------ | ----------- | ----------- | ------ | ------ | ----------- |
| `native`                                | `UNSUPPORTED_STATEMENT`        | 2           | 2           | 3      | 13     | `RANDOM`    |
| `edusystem-30`, `edusystem-30-mark`     | `UNSUPPORTED_EDUSYSTEM30_FORM` | 19          | 7           | 7      | 105    | `B$`        |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0` | `UNSUPPORTED_LEXICAL_FORM`     | 2           | 2           | 3      | 13     | `RANDOM`    |

Both diagnostic forms occur in the printed listing. The ledger preserves the
original native inventory diagnostic at `^` on label 1175. The observations
above establish preparation limits on the specified commit. Dialect
certification and behavioral acceptance remain open.
[Listing][listing] · [Pinned source][source] · [Corpus ledger](classic-games-ledger.json)

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=106
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=107
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=108
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/furs.bas
