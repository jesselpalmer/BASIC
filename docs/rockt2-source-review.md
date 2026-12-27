# ROCKT2 source review

The March 1975 third printing of _101 BASIC Computer Games_ describes ROCKT2
on printed/PDF page 182. It lets the pilot enter a firing interval, thrust,
and attitude angle and choose English or metric measurements. Page 183
credits William Labaree II of Alexandria, Virginia. The listing spans labels
7–1215 on page 186, and the sample occupies page 187. The upstream index
gives page 185, which contains the separate ROCKT1 listing and sample. The
book credits Eric Peters for ROCKT1 and Jim Storer for ROCKET, whose BASIC
listing and sample on page 184 carry an `EDUSYSTEM 30` banner. ROCKT2's pages
leave its system, BASIC interpreter, and revision unidentified. The upstream
index gives `generic` as its dialect hint.
[Scan imprint][imprint] · [Description][description] · [Credits][credits] ·
[ROCKET][rocket] · [ROCKT1][rockt1] · [ROCKT2 listing][listing] ·
[ROCKT2 sample][sample] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `rockt2.bas` matches its archive member byte for byte. It has
6,400 bytes and 244 physical lines, each ending in a line feed. Its SHA-256
is `6c3ce66235382828551cc02217557935041138e732e74d298fe384f9e90aae5d`
and its Git blob is `22862fc7979f18d386f359e92dcbb0ab68e36a18`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC labels            | Printed and pinned source                                                                                                                                                                                                                                                                                                                                                                                                                        |
| ----------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 10, 165, 210            | The print uses these labels for the initial `Z$` assignment, the first string input, and the measurement prompt. The pin numbers those statements 12, 163, and 212. At 185 the print branches to 160, repeating the yes/no prompt. The pin branches straight to its input at 163.                                                                                                                                                                |
| 35, 55, 85–95, 130      | The print initializes `R0=926`, `R=R0+H0`, `M1=7.45`, `M0=M1`, `B=750`, and `C=0`. The pin uses `R3=926`, `H=R3+H0`, `M1=3.45`, `N0=M1`, `B=75`, and `E=0`. The pin still reads `R0`, `R`, and `M0` in the subsequent calculations.                                                                                                                                                                                                              |
| 265–300                 | At 265 and 295 the print sets `N$` to the longer-distance unit, preserving the shorter-distance unit in `M$`. The pin assigns both units to `M$`, although the outcome messages still read `N$`. The metric setup at 275 branches to 305 in print and 325 in the pin, bypassing the instruction-selection branches. For English measurements, the print uses `Z=6080`, `G3=.592`, and `G5=Z`. The pin uses `5280`, `.62`, and `1`, respectively. |
| 390, 520                | The diagram at 390 shows a printed up-arrow where the pin stores `^`. At 520 the printed command example starts `T,P,A?`, which the pin changes to `10,P,A!`.                                                                                                                                                                                                                                                                                    |
| 595                     | A negative interval branches to the time-continuum warning at 905 in print. The pin targets 935, the second line of the attitude warning.                                                                                                                                                                                                                                                                                                        |
| 660, 735                | The print uses an up-arrow for exponentiation in both radial-acceleration expressions. At 660 the pin changes the operation to `+2`. At 735 it uses `^2`.                                                                                                                                                                                                                                                                                        |
| 800, 820, 830, 865, 890 | At 800 the pin shortens `3.287828E-04` to `3.28782E-04`. At 820 it uses `R2` in place of `R0` in the reported distance, and at 830 it divides the fuel report by `100` in place of `M0`. At 865 the print clears `F` before clearing `P` on the next line. The pin assigns `P=0` twice. At 890 it changes the crash threshold from `-3.287828E-04` to `-3.287828E-24`.                                                                           |

Both sources use the scientific literal `8.84361E-04` at label 70.
This comparison follows the visible glyphs. The paper leaves the original
character encoding and exact spacing unresolved.
[ROCKT2 listing][listing] · [Pinned source][source]

## Public preparation diagnostics

The exported `parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` were called independently
with the exact pinned bytes on BASIC revision
`e6bb65712dda91721e72a972882db3690f4df067`. Lines and columns are one-based,
and offsets are zero-based.

| Profile                | API            | Result                                                                                                                               | BASIC label | Line | Column | Offset |
| ---------------------- | -------------- | ------------------------------------------------------------------------------------------------------------------------------------ | ----------: | ---: | -----: | -----: |
| `native`               | Both           | `UNSUPPORTED_STATEMENT` · `Unsupported statement "STOP"`                                                                             |        1145 |  230 |      6 |   6044 |
| `basic-plus-v4a12-ma2` | `parseProgram` | Succeeds                                                                                                                             |             |      |        |        |
| `basic-plus-v4a12-ma2` | `Basic.reset`  | `UNSUPPORTED_OPERATOR` · `Selected MA2 power requires two signed-word operands`                                                      |         735 |  149 |     26 |   3923 |
| `edusystem-30`         | Both           | `UNSUPPORTED_EDUSYSTEM30_FORM` · `EDUSYSTEM-30 supports only numeric scalars named with a letter and optional digit in this profile` |          12 |    4 |      8 |    164 |
| `edusystem-30-mark`    | Both           | `UNSUPPORTED_EDUSYSTEM30_FORM` · `EDUSYSTEM-30 supports only numeric scalars named with a letter and optional digit in this profile` |          12 |    4 |      8 |    164 |
| `altair-8k-4.0`        | Both           | `UNSUPPORTED_LEXICAL_FORM` · `Unsupported or misplaced historical word`                                                              |        1145 |  230 |      6 |   6044 |

Selected MA2 reaches execution admission and rejects the `^` applied to the
quotient `V0/R`. Both EDUSYSTEM-30 profiles point to `Z$`. Native and Altair
point to `STOP`. Every profile rejects the listing during reset before a
game can start. The inventory retains the earlier native baseline's
invalid-number diagnostic at label 70.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and remaining evidence

The first run answers `NO` to the experience question and chooses English
measurements (`0`). The opening row is at elapsed time zero, 364,800 feet,
with 750 fuel units. The four commands `20,20,-90`, `200,10,-90`,
`500,10,-90`, and `500,0,0` lead to a crash at 1,040 seconds, a 6,773.7-foot
crater, and a reported contact speed of 2,952.787 nautical miles per hour.
The replay answers `YES`, chooses `3` to skip both instruction sets, and
selects metric measurements (`1`). It starts at 111,168 meters with 750 fuel
units. The final row is at 1,820.8 seconds with 24.20065 fuel units, followed
by a crash report of 0.2621521 meters and a contact speed of 1,212.501
kilometers per hour. A `NO` response with visible editing marks precedes the
farewell and `READY`.
[ROCKT2 sample][sample]

Historical replay needs the machine and interpreter revision, the arithmetic
precision for `SIN` and `COS` at 645–650, exponentiation at 660 and 735,
the scientific-notation threshold comparisons, and `SQR` at 1035. The
terminal rules matter for three-value `INPUT` at 585, string replies,
the two-part `TAB` report at 835–840, numeric formatting, input editing
and `STOP`. The printed sample covers two crashes, replay, and exit. The
landing, off-target landing, lost-in-space, and abort branches still need
execution evidence. Whole-listing certification, required features, and
behavioral acceptance remain open.
[ROCKT2 listing][listing] · [ROCKT2 sample][sample] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=182
[credits]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=183
[rocket]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=184
[rockt1]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=185
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=186
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=187
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L97-L99
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rockt2.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
