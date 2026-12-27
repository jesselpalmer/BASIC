# CIVILW source review

The March 1975 third printing of _101 BASIC Computer Games_ says CIVILW was
written in 1968 by L. Cram, L. Goodie and D. Hibbard, three students at
Lexington High School in Lexington, Massachusetts. The description and credit
are on page 80, the numbered listing is on 81, and the sample is on 82.
Printed and one-based PDF pages agree. The description, listing and sample
leave the original computer, BASIC implementation and revision unidentified.
The pinned upstream index gives a provisional `generic` hint.
[Scan imprint][imprint] · [Description and credit][credit] ·
[Listing][listing] · [Sample][sample] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `civilw.bas` byte-matches its archive member. It has 7,795 bytes
and 241 physical lines, including two blank lines, with 240 line feeds and
no final newline. Its SHA-256 is
`526d1c18665055c871c46f1deea1548834f6e14fbc46f82a35100c0ab0bdf045`
and its Git blob is `bbecbedba95783b908885227b366d03d18fb2cfb`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| Labels        | Printed listing and pinned source                                                                                                                                                                         |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 101–102       | The printed inflation formulas are `10+(L-W)*2` and `10+(W-L)*2`. The pin uses `10*(L-W)+2` and `10*(W-L)+2`.                                                                                             |
| 103–104       | The print multiplies the troop counts by `(100-I1)/2000` and `(100-I2)/2000` in the two budget calculations. The pin adds `1` to both factors.                                                            |
| 106           | The print sets the battle-description flag `A1` from the player's response `Z`. The pin sets `A1` to `2`. Both use `A1=1` to skip battle descriptions in the subroutine.                                  |
| 120, 131      | The print starts the heading with a separate blank field. The pin starts with a comma inside the Confederacy string. The pin also has one additional closing parenthesis in the Union troop count at 131. |
| 410           | The print passes `INT(4*RND(1)+1)-Y` to `ABS`. The pin closes `ABS` before subtracting `Y`, which changes the casualty calculation.                                                                       |
| 412           | The print scales `C5` by `(1+1/O)*(1.28+F1/(B+1))`. The pin uses `1+(1/D)*(1.28+F1/(R+1))`, changing the grouping and replacing morale `O` and ammunition spending `B` with `D` and `R`.                  |
| 414           | The print tests `C5+100/O` against the Confederate troop count. The pin tests `C5+100/D`.                                                                                                                 |
| 424, 430      | The print uses the morale variable `O` in `100/O` for Confederate desertions and `INT(5*O)` for Union desertions. The pin uses `100/0` and `INT(5+0)`.                                                    |
| 426, 460, 590 | The print uses `17*C2*C1/(C5*20)` for the Union casualty term in the display, outcome test and accumulated losses. The pin uses `17*C2+C1/(C5+20)` in all three.                                          |
| 460, 590      | The outcome test and accumulated Union losses add `5*O` for desertions in the print and `5*0` in the pin.                                                                                                 |
| 630           | The print adds `M1*(100-I1)/20` to `R1`. The pin adds `M1` and `(100-I1)/20` separately.                                                                                                                  |
| 680, 690, 692 | The pin changes the fourth `DATA` value at 680 from `12653` to `12853`, the first at 690 from `66000` to `65000`, and the third at 692 from `6700` to `5700`.                                             |
| 1180          | The Chancellorsville description opens with `MAY 1-6,1863` in the print and `MAY 1-4,1863` in the pin.                                                                                                    |

Damage at the top of the listing's right column obscures parts of labels
635–672, including part of the first battle's data. A clearer primary copy
is needed to verify those characters. The sample shows 18,000 as the first
Confederate troop count, which agrees with the pin's first recorded value.
[Listing][listing] · [Pinned source][source] · [Sample][sample]

## Public preparation diagnostics

At BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, exported
`parseProgram(source, {dialect})` and `new Basic(undefined, {dialect}).reset(source)`
each throw the same first `BasicSyntaxError` within each profile for the
unchanged pin. Physical lines and columns are one-based. Offsets are zero-based.

| Profiles                                      | Code                       | Message                                             | BASIC label | Line | Column | Offset |
| --------------------------------------------- | -------------------------- | --------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`, `edusystem-30`, `edusystem-30-mark` | `INVALID_NUMBER`           | Invalid decimal literal "."                         | 5           | 4    | 26     | 119    |
| `basic-plus-v4a12-ma2`, `altair-8k-4.0`       | `UNSUPPORTED_LEXICAL_FORM` | Expected a short historical name or documented word | 445         | 105  | 5      | 3358   |

The first group points to the period after `L` in the `REMARKABLE` credit
line. The second points to the `G` starting `GO SUB800`. The print shares
both forms. The ledger retains its baseline native inventory diagnostic at
the colon on label 1. [Listing][listing] · [Pinned source][source] ·
[Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The sample answers `0` to the description prompt and prints the instructions.
At Bull Run, label 1 initializes `L` and `W` to zero, so the printed formulas
at 101–102 set both inflation variables to 10. Label 150 adds 15 to the
Confederate display, giving `25%` and `10%` as shown in the sample. The pinned
formulas give `17%` and `2%` with the same initial values and display
adjustment. With the sample's 18,000 Confederate and 18,500 Union troops and
both `R1` and `Q1` initially zero, the printed budget formulas
reduce to `100*INT(18000*90/2000+0.5)` and `100*INT(18500*90/2000+0.5)`.
They give the sample's $81,000 and $83,300. [Listing][listing] ·
[Sample][sample] · [Pinned source][source]

At Bull Run the visible food, salary and ammunition entries are `4000`,
`4000` and `73000`, with strategy `1`. The sample reports a loss with 2,399
Confederate and 1,887 Union casualties. Substituting the sample's Confederate
total and the two casualty inputs legible at 670 (`1967` and `2708`) into
the printed Union casualty expression at 426 gives 1,887. The corresponding
pinned expression gives 46,037. The sample shows a win at Shiloh and a loss
at Seven Days, then jumps to the four final battles, all losses. The last
shown battle is Atlanta. The summary reports three wins, eleven losses and a
Union victory. The seven intervening battle transcripts are absent.
[Listing][listing] · [Sample][sample] · [Pinned source][source]

These comparisons use arithmetic from the listings and visible sample values.
A historical replay still depends on the original `RND(1)` state and `INT`
behavior, numeric spacing and print zones for the two columns, and prompt
continuation into the input echoes. The exact source that produced the sample,
the descriptions-off path and the surrender exits remain unverified.
[Listing][listing] · [Sample][sample] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=80
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=81
[sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=82
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L49
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/civilw.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
