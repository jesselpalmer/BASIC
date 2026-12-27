# TARGET source review

The March 1975 third printing of _101 BASIC Computer Games_ credits H. David
Crockett of Fort Worth, Texas, on printed and one-based PDF page 214. Its
description places the player at the origin in a three-dimensional practice
range and explains that a shot within 20 kilometers destroys the target.
Page 215 contains the listing and sample. Page 213 ends SYNONM, and page 216
begins 3DPLOT. TARGET's description, listing and sample leave its original
machine, BASIC implementation and interpreter revision unidentified. The
upstream index gives the provisional hint `EduSystem ?`.
[Scan imprint][imprint] · [Description and credit][description] ·
[Listing and sample][listing] · [Previous entry][previous-entry] ·
[Next entry][next-entry] · [Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `target.bas` matches its archive member byte for byte. It has
2,271 bytes and 45 numbered physical lines, with 44 line feeds and no final
newline. Its SHA-256 is
`77722dad803a11c54db7088b0961e0cf609e0091cdb7a94e732069c39f9bd30b`
and its Git blob is `0d95dad89eb5e3d3a1793f13877da547e031e256`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC label   | Printed and pinned source                                                                                                                                                                                                                                             |
| ------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 100           | The print sets the degree-to-radian divisor to `57.296`. The pin uses `57,296`. The first sample input gives `354` and `61` degrees, which convert to the printed `6.17844` and `1.06465` radians with the decimal divisor.                                           |
| 355, 360, 365 | The printed distance estimate multiplies the truncated value by 20, 10 or 2 respectively. The pin adds those constants. At the sample's shown distance of `16995.7`, the printed formulas at 360 and 365 give the first two displayed estimates, `16990` and `16994`. |
| 420           | The print includes an equals sign after `FROM Z AXIS` in the radians output following a shot. The same sign is visible in the sample. The pin omits it from this line.                                                                                                |
| 710, 750, 790 | The printed directional reports end the units string with a period, as does the sample. The pin uses a comma in these three strings.                                                                                                                                  |

Both the print and the pin send the above-target path at 790 to `8220`,
a label absent from both listings. The next printed label after 810 is 820,
which reports the explosion coordinates before the distance report at 830.
The first two shots in the sample show the above-target message followed by
both reports. The listing and sample therefore leave the exact source used
for the run unresolved.
[Listing and sample][listing] · [Pinned source][source]

## Public preparation results

On BASIC revision `c7bb9af84f36f15010ccf51ad776ff4399f2c1e4`, exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` each throw a `BasicSyntaxError`
on the exact pin. Both entry points report the same first diagnostic in each
profile. Physical lines and columns are one-based. Offsets are zero-based.

| Profile                | Diagnostic code            | Diagnostic message                                | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `UNEXPECTED_CHARACTER`     | `Unexpected character "\\"`                       | 100         | 1    | 8      | 7      |
| `basic-plus-v4a12-ma2` | `UNSUPPORTED_LEXICAL_FORM` | `This historical lexical form is not implemented` | 100         | 1    | 8      | 7      |
| `edusystem-30`         | `UNEXPECTED_TOKEN`         | `Unexpected token ","`                            | 100         | 1    | 14     | 13     |
| `edusystem-30-mark`    | `UNEXPECTED_TOKEN`         | `Unexpected token ","`                            | 100         | 1    | 14     | 13     |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `This historical lexical form is not implemented` | 100         | 1    | 8      | 7      |

Native, BASIC-PLUS and Altair point to the first backslash statement separator.
Both EDUSYSTEM-30 profiles reach the comma in the pinned divisor. The native
inventory also records the first backslash. Preparation ended before gameplay
in every profile.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The sample opens with the instructions and a single target whose approximate
angles are 354 and 61 degrees. It shows six misses with direction, explosion
coordinates and miss distance. The estimates progress through `16990`,
`16994`, `16995` and `16995.7`, which is then repeated. Before the sixth
shot, a malformed input row produces `ILLEGAL NUMBER AT LINE 400`, and the
prompt repeats. The reply `354.6,61.9,16996` produces the final printed
miss distance of `109.14` kilometers. The page ends there. The hit, the
under-20-kilometer shot, the next-target sequence and the end of the program
are outside the sample.
[Listing and sample][listing]

Historical replay needs interpreter evidence for `RANDOMIZE`, bare `RND`,
`PI`, numeric precision and rendering, and the semantics of backslash
statement groups, inline `IF`, computed `ON ... GOTO` and a bad numeric input
row. It also needs the sample's random state and an explanation of the printed
above-target branch. Source certification, interpreter identification,
required features and historical behavioral acceptance remain open.
[Listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=214
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=215
[previous-entry]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=213
[next-entry]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=216
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L112
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/target.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
