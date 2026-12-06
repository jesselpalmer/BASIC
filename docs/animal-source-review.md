# ANIMAL source review

The March 1975 third printing credits Nathan Teichholtz of Digital Equipment
Corporation and identifies DIGITAL RSTS-11 as the original system. It also
mentions an OS/8 BASIC conversion. The description and attribution are on
printed/PDF page 17. The listing and sample run are on printed/PDF page 18.
The listing header is dated 6 April 1973 at 4:44 PM. The book gives no exact
monitor or interpreter revision for this listing. [Description and attribution][description] ·
[Listing and sample][listing]

The scan's imprint confirms the third printing on printed/PDF page 2.
The PDF SHA-256 is `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The pinned `animal.bas` has 2,222 bytes, 68 physical lines and SHA-256
`166ceaf64af188b7937f0d1902d5a5d537051030ac45a23619b1d8bead3777a4`.
The review compared the scan with all 21 numbered lines and their continuations
in the pinned file. [Scan imprint][imprint] · [Pinned source][upstream]

## Printed syntax and differences

Label 100 starts with the `&` print shorthand and has an opening double quote
with no visible closing quote after `RSTS` in either copy. The printed
sample contains the banner as a complete output line. Current native preflight
rejects the `&` at column 5. Selected `basic-plus-v4a12-ma2` preflight reads
the opening string and reports `INVALID_LABEL` at an unnumbered `:ON` on
physical line 5, column 9. The October
1972 BASIC-PLUS manual describes paired delimiters in §5.1.1. An authored
probe on RSTS V04B-17 accepts `&` followed by an unmatched double-quoted item
at terminal RETURN, preserves the submitted spelling in LIST and prints the
complete text. The visible quote spelling is consistent with the probe results. [Listing and sample][listing] ·
[Manual §5.1.1][manual-strings] · [V04B-17 literal probes](rsts-v4b-literal-lines.md)

The label 2050 `PRINT` continues on an unnumbered row beginning with `Z9$`.
Its first string literal closes before the row break. The manual documents
terminal LINE FEED between statement elements in §2.3.2 and adjacent text
and `PRINT` items in §3.3.2. Authored V4A-12 MA2 and V04B-17 probes
execute a related PRINT with terminal LINE FEED between a balanced string
literal and an adjacent string variable. The printed layout shows where the
statement continues, while the scan leaves the original source bytes at
the break unknown. [Listing][listing] · [Manual §2.3.2][manual-continuation] ·
[LINE FEED placement][manual-continuation-placement] ·
[Manual §3.3.2][manual-print] · [V4A-12 MA2 continuation probes](rsts-v4a-ma2-continuation.md) ·
[V04B-17 continuation probes](rsts-v4b-literal-lines.md)

| Label                              | Difference in the pinned source                                                                                             |
| ---------------------------------- | --------------------------------------------------------------------------------------------------------------------------- |
| 550, 1310                          | The second channel `INPUT` at 550 and the `CHR$` channel `PRINT` at 1310 use `#1%` where the book prints `#1`.              |
| 1300, 1320, 1400, 2050, 2100, 3000 | The pinned listing uses `LEFT$`, `RIGHT$` and `MID$` where the printed calls use `LEFT`, `RIGHT` and `MID`.                 |
| 1400, 3000                         | The function call, definition and result assignment use `FNAN%` where the book prints `FNA%`.                               |
| 2050, 2100                         | The pinned listing adds semicolons between adjacent `PRINT` items.                                                          |
| 2200                               | The assignment for the new animal omits the printed `\A` prefix that the listing uses to recognize an animal entry at 1320. |
| 2300                               | The pinned listing numbers the restart branch 12400, after 9999 in numeric label order. Both versions target 1300.          |

Authored probes on `RSTS V4A-12 V4A12MA2` and `RSTS V04B-17 RSTSV4B`
execute the printed bare `LEFT`, `RIGHT` and `MID` spellings. Each tested
dollar-suffixed spelling produces `ILLEGAL SYMBOL` at numbered-line entry.
[String-slice captures](rsts-string-slices.md)

The colon-prefixed assignment to `Z9$` inside the function at 3000 uses
the same trailing string-comparison `IF` in both copies. The manual
documents the statement modifier in §8.7.1. Existing selected-profile
evidence covers standalone assignment modifiers. An authored V4A-12 MA2
probe executes a related guarded assignment inside a continued integer-result
function with a string parameter. The full printed function still requires
execution. [Printed listing][listing] · [Manual §8.7.1][manual-if] ·
[Selected assignment IF evidence](selected-ma2-assignment-if.md) ·
[V4A-12 function probes](rsts-v4a-ma2-def-fn.md)

## Execution evidence still required

The description identifies the shared `ANIMAL.GME` data file. Labels
525–1100 use channel input, error handling, a retry with a `$`-prefixed
filename and a fallback to built-in `DATA`. Label 1310 writes the file and
prints `CHR$(26%)` to the output channel. Authored V4A-12 MA2 programs
exercise the corresponding channel operations, missing-file traps, `$`-prefixed
retry and fallback, and end-of-file detection with and without an explicit
Control-Z record. The printed sample shows learning new entries, `LIST`,
`SAVE` and a terminal Control-C. The full source's save, reload and fallback
paths, the continuation at 2050 and whole-game acceptance remain open. The
ledger records reviewed differences and a printed-system identification, with
`verifiedDialect` set to `null` and game behavior `not-run`.
[Description][description] · [Listing and sample][listing] ·
[V4A-12 file and channel probes](rsts-v4a-ma2-file-channels.md)

[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=17
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=18
[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/animal.bas
[manual-strings]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=68
[manual-continuation]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=20
[manual-continuation-placement]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=21
[manual-print]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=36
[manual-if]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=108
