# CAN-AM source review

The March 1975 third printing credits Mark Manasse of Hanover, New Hampshire,
and identifies the machine as the Honeywell/GE 635 at Dartmouth. The listing
credits Diane Mather at Kiewit with the December 27, 1972 revision of the
instructions. The description is on page 67 and the listing spans pages 68–71.
Printed and one-based PDF page numbers agree. The book reports that its sample
run was lost and leaves the interpreter release unspecified.
[Description][description] · [First listing page][listing] · [Last listing page][last]

The scan SHA-256 is `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned file matches the ledger SHA-256
`fc32ec9902ad8532eee9ae54c6fc6094d56488fb5fd3d3fc5918d1df44a90726`.
[Pinned source][source]

The table records selected differences that can be verified in the scan.

| Label                  | Observed difference                                                                                                                                                                                                                                              |
| ---------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 690                    | The scan converts the array `O` into `O$`. The pinned line uses `Q` as the source array. [Page 68][listing]                                                                                                                                                      |
| 980                    | The printed terminal-address loop starts at zero. The pinned loop starts at one. [Page 68][listing]                                                                                                                                                              |
| 990                    | The scan adds the loop counter `I` to the terminal address byte. The pinned line adds the constant 1. [Page 68][listing]                                                                                                                                         |
| 1460, 1470, 1770, 4210 | The scan continues these `PRINT` literals on unnumbered physical lines. The pinned file collapses them onto the numbered lines and leaves the final quote absent at 1460. Exact vertical spacing needs interpreter evidence. [Page 69][middle] · [Page 71][last] |
| 1860, 3820, 4080       | The printed display uses the driver-name array `Q$`. The pinned file uses the terminal-address array `O$`. [Page 69][middle] · [Page 71][last]                                                                                                                   |
| 2310                   | The scan defines `FNA` with a string first parameter, matching the call sites. The pinned definition names `FNA$`. [Page 69][middle] · [Page 70][control]                                                                                                        |
| 2500                   | The scan saves `T(G)` before the elapsed-time update. The pinned line saves `H(G)`. [Page 70][control]                                                                                                                                                           |
| 2980                   | The printed rain threshold uses `.025+G8`. The pinned line uses `.025*G8`. [Page 70][control]                                                                                                                                                                    |
| 2990                   | The printed branch targets 3080, the start of the rain path. The pinned line targets 3060, a `NEXT A` in the preceding loop. [Page 70][control]                                                                                                                  |
| 3580                   | The printed comparison reads `=>.5`. The pinned comparison uses `>.5`. [Page 71][last]                                                                                                                                                                           |
| 3610, 3613             | The scan labels the statement 3610. The pinned file labels it 3613. [Page 71][last]                                                                                                                                                                              |
| 3790, 3800             | The scan uses the sums `.1+E+G8` and `.1+G8+E`. The pinned expressions introduce multiplication, giving `.1*E*G8` and `.1*G8+E`. [Page 71][last]                                                                                                                 |
| 3910, 3920             | The scan compares `S(X2)` and `S(H(X2))` for inequality with zero. The pinned comparisons use equality and the second tests `H(X2)`. [Page 71][last]                                                                                                             |
| 4250, 4260             | The final `END` in the scan repeats label 4250 after `FNEND`. The pinned `END` has label 4260. The original end label needs corroboration. [Page 71][last]                                                                                                       |

The upstream transcription notes flag removed vertical spacing and uncertainty
between `O$` and `Q$`. Those issues still need a full comparison before source
certification. [Pinned transcription notes][notes]

## Matrix and terminal requirements

- Scalar `READ` and the three `MAT READ` statements at 790–820 interleave string
  and numeric data. The string-vector read at 820 and scalar read at 830 draw
  from `DATA` at 1490–1500, after the numeric-vector read at 810. An interpreter
  reference needs to verify that consumption order and how the read forms
  handle cursor positions. [Page 68][listing] · [Page 69][middle]
- The two string `MAT INPUT` statements at 1200 and 2050 select the last input
  component with `A$(NUM)`. The numeric `MAT INPUT` at 3340 uses `NUM=1` for a
  single speed from driver zero and otherwise takes a terminal number and speed
  from `J(1)` and `J(2)`. [Page 68][listing] · [Page 69][middle] · [Page 70][control] · [Page 71][last]
- `MAT` with `ZER` at 2830, 2880 and 3230 resets the implicit vectors `L`, `E` and `S`.
  The program explicitly clears `L(0)` and `S(0)` after their resets. Actual
  bounds and zero-index behavior need an interpreter reference.
  [Page 70][control] · [Matrix inventory](classic-mat-inventory.md)
- The comments give the host commands `OLD` and `RUN` for solo play and `LINK`
  and `JOIN` for a shared session. They point to Kiewit memo TM009 for details.
  Lines 640–700 and 960–1010 construct terminal-control strings with `ASC` and
  `CHANGE`. Lines 3230–3400 address prompts and collect a speed with or without
  a terminal identifier. The linked-session commands, terminal routing and
  input framing need service evidence in addition to BASIC semantics.
  [Page 68][listing] · [Page 70][control] · [Page 71][last]

Stephen Garland's bibliography identifies TM009 as _Multiple terminal
programming_, a 1969 Kiewit technical report by Garland and John McGeachie.
Douglas McIlroy's Dartmouth account documents how SIMON's `LINK` starts a
conference manager, how other sessions attach using `JOIN`, and how MOTIF
delivers a multiplexed stream to that manager. CAN-AM's exact terminal message
framing still needs primary documentation or an interpreter capture.
[Garland bibliography][tm009] · [Dartmouth communication files account][dtss]

An interpreter reference run still needs to establish source acceptance,
including multiline `PRINT`, the multi-statement `DEF`/`FNEND` function,
matrix data and input semantics, and terminal behavior in solo and linked
sessions. The printed machine attribution counts toward historical system
identification. Original interpreter and behavioral certification remain open.

[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=67
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=68
[middle]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=69
[control]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=70
[last]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=71
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/canam.bas
[notes]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/NOTES.md#L41
[tm009]: https://people.csail.mit.edu/garland/publications/Publications.html#1969
[dtss]: https://www.cs.dartmouth.edu/doug/DTSS/commfiles.pdf#page=3
