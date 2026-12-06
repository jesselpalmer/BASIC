# Matrix requirements in the classic corpus

[Issue #127][issue] tracks the matrix work. All 108 source hashes match the
[corpus ledger](classic-games-ledger.json) at the pinned revision. A text scan
and inspection of the matching statements found six listings using `MAT`.
CAN-AM also reads bare `NUM` after `MAT INPUT`. The `NUM$` matches in ANIMAL
and HEX refer to a separate intrinsic.

## Listing requirements

The line numbers below refer to the pinned sources. The March 1975 printing
identifies two machines in these six descriptions. Interpreter versions remain
unverified for all six.

| Listing          | Required forms and array shapes                                                                                                                                                                                                                                                                                                      | Printed source evidence                                                                                                                                                                                                 |
| ---------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| [BATTLE][battle] | Lines 50, 1110 and 1120 use `F=ZER`, `H=ZER` and `L=ZER`. Line 1050 uses `H=TRN(F)` with a separate destination, followed by `MAT PRINT H` at 1060. Line 40 declares bounds `F[6,6]`, `H[6,6]` and `L[3]`.                                                                                                                           | [Pages 34–35][battle-print] credit the author and institution. The machine is unspecified.                                                                                                                              |
| [BINGO][bingo]   | `MAT READ A$(5)` at 210 supplies a five-element string vector bound. The listing has no separate declaration for `A$`.                                                                                                                                                                                                               | [Pages 36–37][bingo-print] place the listing on an in-house DECsystem-10.                                                                                                                                               |
| [BOWL][bowl]     | `A=ZER` at 1890 and `C=ZER` at 2430 use the bounds declared at 270, `A(100,6)` and `C(15)`.                                                                                                                                                                                                                                          | [Pages 48–49][bowl-print] credit the author and school. The machine is unspecified.                                                                                                                                     |
| [CAN-AM][canam]  | The `MAT READ` operands are `Q$(3)`, `Q(3)` and `M$(3)` at 790, 810 and 820. Scalar `READ` occurs before and after them. `MAT INPUT A$` at 1200 and 2050 is followed by `A$(NUM)`. `MAT INPUT J` at 3340 branches on `NUM` and reads `J(1)` and `J(2)`. `L=ZER`, `E=ZER` and `S=ZER` at 2830, 2880 and 3230 target implicit vectors. | [Pages 67–71][canam-print] identify Dartmouth's Honeywell/GE 635 and describe multi-terminal play.                                                                                                                      |
| [DIGITS][digits] | Line 400 combines `M=CON` and `K=CON` using a backslash separator. Line 420 combines the in-place `K=(9)*K` with `L=CON` using the same separator. Line 440 scales `L` in place with `L=(3)*L`. Declared bounds are `M(26,2)`, `K(2,2)` and `L(8,2)`.                                                                                | [Pages 91–92][digits-print] credit Dartmouth's computation center. The [source review](digits-source-review.md) records the retained `MAT` forms and the EDUSYSTEM-30 compiler's rejection of the listing.              |
| [SPACWR][spcwar] | Lines 450, 910 and 2400 use `D=ZER`, `K=ZER` and `N=ZER`. `D` is an implicit vector used at indices 1–8. Line 260 declares `K(3,3)` and `N(3)`.                                                                                                                                                                                      | The description and matrix statements are on [pages 201–202][spcwar-print]. The description credits the authors and leaves the interpreter unspecified. The upstream page 210 reference points into STOCK in this scan. |

## Evidence for implementation

CAN-AM exercises minimum positions in its three implicit reset vectors. `L`
uses zero and driver positions through `O9` at 2840 and 3150–3180. `S` uses
driver positions through `O9` and zero at 2680 and 3280. The driver entry path at
850–870 accepts `01` through `09`. `E` uses positions 1 through `F5` at
2400–2410, 2900–2920 and 3830–3840. These source references establish accessed
indices. Allocated bounds still need archive verification. The bare `NUM`
references are at 1220, 2060 and 3350.

- **Initialization and shape.** [DEC BASIC-PLUS, October 1972, §§7.1 and 7.5][plus]
  and [DECsystem-10 BASIC, March 1974, §§7.1–7.2][dec10] describe `ZER` and `CON`
  over positive indices. Ordinary indexing can still access index zero.
  BASIC-PLUS §7.1 derives implicit rank from indexed references.
  DECsystem-10 §7.1 treats a numeric `MAT` operand as rank two unless `DIM`
  declares a vector or the operation is `MAT INPUT`. Section 7.2 explains
  that a change of shape can move the contents of row or column zero.
  Start with declared vectors and matrices, then probe implicit rank and
  bounds, whether zero positions survive each operation, and reset after a
  later mutation. BOWL has a declared vector, SPACWR uses an implicit vector,
  and CAN-AM's three `ZER` targets are used as implicit vectors. CAN-AM
  explicitly clears `L(0)` and `S(0)` at 2840 and 3280 after `MAT ZER`.
  DIGITS writes `L(0,0)` at 450 and reads column zero at 690–700. It also
  requires same-array scalar multiplication, documented in BASIC-PLUS §7.6.1,
  while the archived EDUSYSTEM-30 probes reject both `CON` and that scalar form.
- **Transpose and output.** BASIC-PLUS §§7.3 and 7.6.2 describe transposition
  and resizing its destination, and say plain `MAT PRINT` emits one element per
  line. DECsystem-10 §§7.3 and 7.8 describe ordinary output and transposition.
  Each matrix row starts on a new line and wraps after five elements in plain
  `MAT PRINT`. BATTLE's printed sample shows six elements on each output line.
  Capture a non-square transpose and exact output for BATTLE's interpreter
  before binding its syntax and spacing to a profile.
- **Typed `MAT READ`.** [DECsystem-10 §§8.1 and 8.3][dec10-strings] and [Dartmouth BASIC
  Fourth Edition, January 1968, §2.7][dartmouth-strings] document string-list
  reads and separate string and numeric `DATA` positions. BINGO needs the
  implicit five-element string vector. CAN-AM needs `READ` and `MAT READ` to
  share the appropriate positions across alternating types. Verify element
  order, quoting, and what happens to the vector and data position when
  `DATA` runs out mid-read before choosing an error policy.
- **Vector input and `NUM`.** [Dartmouth Fourth Edition §§2.6 and 2.7][dartmouth]
  describes variable-length vector input and `NUM` as the number of components
  read, with an ampersand to continue a numeric input line. BASIC-PLUS §7.4
  uses line feed for continuation and documents `NUM` for the last row's count
  and `NUM2` for the number of rows. The [V04B-17 terminal probes](rsts-v4b-mat-input.md)
  cover numeric and string vectors, last-string selection, continuation and
  empty Return. In the tested matrices, the two counters have the opposite
  roles from the manual. CAN-AM still needs interpreter-specific input and
  cancellation evidence and separate multi-terminal service evidence.

The [archived RSTS V04B-17 probes](rsts-v4b-matrix.md) verify initialization,
zero-index preservation, vector bounds, same-array scaling, and non-square
transpose and output on an installation with MAT enabled. The
[V04B-17 `MAT READ` probes](rsts-v4b-matrix.md#mat-read) verify numeric fill
order, a shared position with scalar `READ`, partial vector updates on
exhaustion, and admission of a small string vector. The corpus listings still
need interpreter-specific evidence for their forms, including mixed-type cursor
behavior for CAN-AM and BINGO's five-element string vector.

[issue]: https://github.com/jesselpalmer/BASIC/issues/127
[battle]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/battle.bas#L4
[bingo]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bingo.bas#L6
[bowl]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bowl.bas#L22
[canam]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/canam.bas#L69
[digits]: ../scripts/package/fixtures/classic/digits.bas
[spcwar]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/spcwar.bas#L24
[battle-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=34
[bingo-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=36
[bowl-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=48
[canam-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=67
[digits-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=91
[spcwar-print]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=201
[plus]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=86
[dec10]: https://www.bitsavers.org/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf#page=63
[dec10-strings]: https://www.bitsavers.org/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf#page=71
[dartmouth]: https://retrofun.pl/wp-content/uploads/sites/2/2023/11/BASIC_4th_Edition_Jan68_text.pdf#page=61
[dartmouth-strings]: https://retrofun.pl/wp-content/uploads/sites/2/2023/11/BASIC_4th_Edition_Jan68_text.pdf#page=68
