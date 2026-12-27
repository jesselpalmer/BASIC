# GUNER1 source review

The March 1975 third printing of _101 BASIC Computer Games_ describes GUNNER
and GUNER1 on printed and one-based PDF page 115. It identifies the original
author of GUNER1 as unknown and credits students at Lexington High School in
Lexington, Massachusetts, for the conversion. Page 116 contains the separate
GUNNER listing and sample. Its RSTS/E conversion remark is in GUNNER's listing.
GUNER1's listing and sample appear together on page 117. Page 118 begins HANG.
[Scan imprint][imprint] · [Description and credits][credits] ·
[GUNNER listing and sample][gunner] · [GUNER1 listing and sample][listing] ·
[Next entry][next-entry]

The book describes GUNER1 as the moving-target variant with player-selected
speed and burst radius and a randomized maximum range. Its standalone listing
begins at label 100, takes its own input, and ends at 990. Its only `GOSUB`
at 660 targets its own label 940. The inspected description, listing, and
sample leave its machine, BASIC implementation, and interpreter revision
unidentified. The upstream index supplies the reference page 116 and the
provisional hint `generic`.
[Description and credits][credits] · [GUNER1 listing and sample][listing] ·
[Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive at commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The reviewed `guner1.bas` matches its archive member byte for byte. It has
2,310 bytes and 88 numbered physical lines, with 87 line feeds and no final
newline. Its SHA-256 is
`e8351c046553c756dcea71fba92e29ebf5e0b4402ea2839a7460c8f960eb937c`
and its Git blob is `50147b04f533790c56ad4f66b48e9f8132ee1f5b`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC label | Printed and pinned source                                                                                                                              |
| ----------- | ------------------------------------------------------------------------------------------------------------------------------------------------------ |
| 190         | The printed instructions and sample read `RAMDOMLY`. The pin reads `RANDOMLY`.                                                                         |
| 310         | The printed instructions and sample read `MAXIMUN`. The pin reads `MAXIMUM`.                                                                           |
| 740         | The print has `;K1` in the over-target output. The pin adds `+` before `K1`, yielding `;+K1`. Both retain the semicolon and the adjacent units string. |

The over-target row in the sample renders an unsigned positive distance. It
does not resolve whether the historical interpreter would accept the added
unary plus or format the result differently.
[GUNER1 listing and sample][listing] · [Pinned source][source]

## Public preparation results

On BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` yield the same first result
within each profile on the exact pin. Rejections are `BasicSyntaxError`s.
Physical lines and columns are one-based. Offsets are zero-based.

| Profile                             | First result                   | Message                                                                                                      | BASIC label | Line | Column | Offset |
| ----------------------------------- | ------------------------------ | ------------------------------------------------------------------------------------------------------------ | ----------- | ---- | ------ | ------ |
| `native`                            | `UNSUPPORTED_STATEMENT`        | `Unsupported statement "RANDOMIZE"`                                                                          | 120         | 3    | 5      | 48     |
| `basic-plus-v4a12-ma2`              | Preparation succeeds           |                                                                                                              |             |      |        |        |
| `edusystem-30`, `edusystem-30-mark` | `UNSUPPORTED_EDUSYSTEM30_FORM` | `EDUSYSTEM-30 supports only numeric DIM declarations named with a letter and optional digit in this profile` | 110         | 2    | 9      | 38     |
| `altair-8k-4.0`                     | `UNSUPPORTED_LEXICAL_FORM`     | `Unsupported or misplaced historical word`                                                                   | 640         | 55   | 5      | 1614   |

The EDUSYSTEM-30 diagnostics point to `A$` in `DIM A$(3)`. The Altair
diagnostic points to `STOP`. The ledger retains the native inventory
baseline at label 110. BASIC-PLUS accepts the raw source at both entry points.
Historical attribution and execution still require separate evidence.
[Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and replay limits

The sample starts at the instructions prompt and shows replies `YES`,
`100` for speed, and `5000` for distance. It shows six successive maximum
range announcements without repeating setup. The first two rounds are
direct hits. The third round shows a short result, a changed target range,
and a hit after two attempts. The fourth is a direct hit with a visible
left-arrow editing mark in the input echo. In the fifth, an overshoot is
followed by the player's defeat. The sixth ends at the elevation prompt
with the printed Control-C marker. The `READY` at the end of the listing
column is separate from that sample ending.
[GUNER1 listing and sample][listing]

Replaying the sample requires historical `RANDOMIZE` and `RND(0)` behavior
and the random stream, including how the numeric `FOR` bounds affect its
advancement. Further evidence is needed for the numeric precision, prompt
continuation and spacing of adjacent `PRINT` items, input editing, and how
Control-C interrupts the terminal session. The sample leaves the out-of-range,
input-retry, and label 640 `STOP` paths unobserved. Source and dialect
certification, required features, and behavioral acceptance remain open.
[GUNER1 listing and sample][listing] · [Source audit #115][corpus] ·
[Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credits]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=115
[gunner]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=116
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=117
[next-entry]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=118
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L66
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/guner1.bas
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
