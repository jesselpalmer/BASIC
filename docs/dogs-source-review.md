# DOGS source review

The March 1975 third printing credits Victor Nahigian and identifies DIGITAL
EduSystem 50 (Timeshared-8) as the system for which DOGS was written. The
attribution is on printed/PDF page 93, the listing on page 94, and the sample
on page 95. The original interpreter revision remains unidentified.
[Scan imprint][imprint] · [Attribution][description] · [Listing][listing] ·
[Sample run][sample]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `dogs.bas` has 6,119 bytes and 218 physical lines. Its SHA-256 is
`ea02dfddd89f54826a125b943526a691a16b8aa93886e42a0f01cece084278b9`.
[Pinned source][source]

## Selected transcription differences

| Label            | Difference in the pinned listing                                                                                                                                                                                                                                  |
| ---------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 20, 360          | The pin declares `M$` where the print declares the numeric array `M5`, and uses `NEXT J3` where the print uses `NEXT I3`.                                                                                                                                         |
| 210, 430         | The pin omits the blank `PRINT` before the good-luck message, adds an exclamation mark to it, and adds a semicolon before the odds suffix.                                                                                                                        |
| 380, 455         | At 380 the pin replaces multiplication by `RND(X)` with addition and moves `+1` inside `INT`. At 455 it adds a closing parenthesis after the denominator, moving the remaining terms outside the first `INT` and leaving an extra closing parenthesis at the end. |
| 470              | The pin assigns the fallback value to `C(I)` where the print assigns it to `Y(I)`.                                                                                                                                                                                |
| 805, 900         | The pin adds `B(G)` to the wager where the print multiplies them, and resets `B(11)` to 2 where the print resets it to zero.                                                                                                                                      |
| 935              | The pin uses a colon between the bet-validation clauses. The print uses a backslash.                                                                                                                                                                              |
| 980–995          | The pin omits the winner test at 980, labels the loss update 980 and its following jump 985, and labels the win update 990. The print puts the loss update at 985, the jump at 990, and the win update at 995.                                                    |
| 1010, 1015, 1020 | The pin spells two dog names `ZELDAH` and `HURSON` where the print has `ZELDA` and `BURBON`. The pin changes the jump target at 1020 from 1085 to 1285, a label absent from the pin.                                                                              |

The printed sample shows dog 5 winning at posted odds of 26 to 1, with a 69
wager and a payout of 1,863. That payout agrees with the multiplication at
printed label 805 plus the original wager. The sample gives an output
checkpoint for the payout path. [Listing][listing] · [Sample run][sample]

## Disk records and terminal behavior

The printed listing declares the numeric record fields `V` and `X` at 25
and 30. It opens `WINS` and `LOSSES` as disk file numbers 8 and 9 at 35.
The startup path at 40–95 reads win totals, invokes `UNSAVE` for both files
when the total exceeds 200, reopens the files and issues indexed reads and
writes during seeding. Later reads supply the standings and race inputs.
The printed result path at 970–1005 reads both files and writes the update
selected by the winner test. Label 1085 closes both files. [Listing][listing]

The August 1975 _EduSystem 50 User's Guide_ describes numbered file slots
8 and 9. `OPEN` adds the `.DAT` extension and creates an absent file.
`RECORD` defines the fields that `GET` and `PUT` transfer at the requested
record index. `UNSAVE` deletes the opened file, while `CLOSE` preserves it
for later use. [Manual pp. 4-19–4-21][manual-record] ·
[Manual pp. 4-21–4-23][manual-open] · [Manual p. 4-24][manual-close]

The manual says a new file starts with undefined contents and reading past
the end raises an error. It also says `GET` and `PUT` increment their record
index variable. DOGS reuses the same loop variable in adjacent `GET` calls
at 240, 445 and 975, then uses it in the surrounding logic. An archive run
on the relevant interpreter revision still needs to resolve the index
side effects, first-run seeding and file state across runs. The printed
sample gives standings, bet rejection and one payout. Its transcript ends
before a second launch could demonstrate persistence. [Manual p. 4-19][manual-record] ·
[Manual pp. 4-22–4-23][manual-index] · [Listing][listing] · [Sample run][sample]

The printed listing uses `CHR$(135)` for the bell and `CHR$(141)` in the race
display. The guide documents 135 and 141 as the high-bit forms of bell (7)
and carriage return (13). The physical terminal effects and output layout
remain replay checkpoints. [Manual pp. 4-16–4-17][manual-chr] · [Listing][listing]

## Execution evidence still required

At `05e8b0b`, the pinned listing fails native preflight at the backslash in
label 35 (line 7, column 17, offset 180). The selected MA2 profile reports
`UNSUPPORTED_LEXICAL_FORM` at `RECORD` in label 25 (line 5, column 4, offset
143). The selected EDUSYSTEM-30 profile reports `UNEXPECTED_CHARACTER` at
the apostrophe in label 340 (line 67, column 18, offset 2543). These diagnostics
record the current profile boundaries. The ledger records a source comparison
and a printed-system identification. The verified dialect and complete historical
execution remain open under [#115][corpus] and [#128][services].
[Native inventory](classic-games-inventory.md) · [Pinned source][source]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=93
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=94
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=95
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/dogs.bas
[manual-chr]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=67
[manual-record]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=70
[manual-open]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=72
[manual-index]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=73
[manual-close]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=75
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[services]: https://github.com/jesselpalmer/BASIC/issues/128
