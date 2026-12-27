# POETRY source review

The March 1975 third printing of _101 BASIC Computer Games_ credits H. David
Crockett of Fort Worth, Texas, for POETRY on printed and PDF page 169. The
book describes a random selection of single lines, couplets, or quatrains
from 23 presets. Page 170 contains its numbered listing and sample output.
The shared description page gives POET its own credit. POET's listing and
sample appear on page 171. The inspected POETRY pages leave its original
system and BASIC interpreter unidentified. The upstream index calls it
`generic`. [Scan imprint][imprint] · [Description and credits][credit] ·
[POETRY listing and sample][listing] · [POET source review](poet-source-review.md) ·
[Upstream index][upstream]

The scan SHA-256 is
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
The upstream archive for commit `45f75052be3f436f2e575f58d4aa611484268227`
has SHA-256
`ec236bc2e8337af667725ef7ce03d1e90702c088cd8ef8267d52778eb090e864`.
The extracted `poetry.bas` matches its archive member byte for byte. It has
5,028 bytes and 232 physical lines, with 232 line feeds including the final
newline. Its SHA-256 is
`a4ed3577292f2a8b136c0f3af3c5419c29f03dd9dddce8c244ac64864aac6636`,
and its Git blob is `d818d88b17886296dc0fd4661e09478a87a08ef6`.
[Pinned archive][archive] · [Pinned source][source]

## Selected transcription differences

| BASIC labels | Printed and pinned source                                                                                                                                                                                                                                                                                       |
| ------------ | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 130          | The print jumps to 1300, which prints the title before the random selection. The pin jumps directly to 1350, bypassing the title and initial spacing.                                                                                                                                                           |
| 1361–1362    | The print joins `THEN1280` at both count checks. The pin adds a space before `1280`.                                                                                                                                                                                                                            |
| 1420         | The print jumps to 1450, where it tests `X1=3`. The pin jumps to 1456, a label absent from the pinned listing.                                                                                                                                                                                                  |
| 1610–1640    | In the print, `X1=7` branches to the `A7` guard at 1630, and the fall-through at 1640 enters the verse block at 520. The pin jumps unconditionally from 1610 to 1630, which then jumps to 520, skipping both checks.                                                                                            |
| 1690–1770    | The printed `X1=10` test at 1730 reaches the `B1` guard at 1760 via 1750 and can enter the verse block at 660. The pin jumps from 1690 to 1730 and then to 1780. Its test at 1720 follows the unconditional jump at 1710 and has no incoming branch, making the path through the `B1` guard to 660 unreachable. |
| 1890–1930    | The printed `X1=14` test at 1900 reaches the `B5` guard at 1920, which jumps back to 1840 if `B5=1`. The pin's test at 1890 targets `GO TO 850` at 1920, bypassing the guard at 1910 that would branch to 1940.                                                                                                 |
| 2180–2190    | The print has one 2180 for the `X1=21` test, followed by the branch to 2220 at 2190. The pin inserts another 2180 containing `GO TO 2220` immediately before the test, at physical line 213.                                                                                                                    |

[Listing][listing] · [Pinned source][source]

## Public preparation diagnostics

On BASIC revision `e6bb65712dda91721e72a972882db3690f4df067`, the exported
`parseProgram(source, {dialect})` and
`new Basic(undefined, {dialect}).reset(source)` throw the same first syntax
diagnostic for each profile on the pinned bytes. Physical line and column
numbers are one-based. Offsets are zero-based.

| Profile                | Diagnostic code            | Message                                               | BASIC label | Line | Column | Offset |
| ---------------------- | -------------------------- | ----------------------------------------------------- | ----------- | ---- | ------ | ------ |
| `native`               | `DUPLICATE_LABEL`          | `Duplicate line label 2180`                           | 2180        | 214  | 1      | 4650   |
| `basic-plus-v4a12-ma2` | `DUPLICATE_LABEL`          | `Duplicate line label 2180`                           | 2180        | 214  | 1      | 4650   |
| `edusystem-30`         | `DUPLICATE_LABEL`          | `Duplicate line label 2180`                           | 2180        | 214  | 1      | 4650   |
| `edusystem-30-mark`    | `DUPLICATE_LABEL`          | `Duplicate line label 2180`                           | 2180        | 214  | 1      | 4650   |
| `altair-8k-4.0`        | `UNSUPPORTED_LEXICAL_FORM` | `Expected a short historical name or documented word` | 100         | 1    | 5      | 4      |

The duplicate diagnostic points to the second physical occurrence of 2180.
Altair points to `GO` in the opening `GO TO`. The inventory records the
older native baseline's first result, `UNSUPPORTED_STATEMENT` at that same
opening token. [Pinned source][source] · [Native inventory](classic-games-inventory.md)

## Printed sample and remaining evidence

Page 170 prints the same transcript twice. Each copy shows the title, verse
with blank lines and indentation, a repeated two-line passage, the printed
byline, and the terminal's `READY` prompt. Both copies show output only.
They provide one observed verse sequence and termination for comparison.
[Listing and sample][listing]

Historical replay needs the behavior of `RND(-1)` and `INT` at 1350–1360,
initial variable values for the verse-selection guards, `GO TO` and numeric
`THEN` branches, and blank and indented `PRINT` output. The listing uses
implicit assignment at 1281, count-based spacing and final-output branches
at 1330–1363, and `END` at 2360. Whole-listing certification, interpreter
attribution, and behavioral acceptance remain open. [Listing and sample][listing] ·
[Source audit #115][corpus] · [Behavioral acceptance #129][behavior]

[imprint]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=2
[credit]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=169
[listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=170
[upstream]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/README.md#L91
[source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poetry.bas
[archive]: https://codeload.github.com/maurymarkowitz/101-BASIC-Computer-Games/tar.gz/45f75052be3f436f2e575f58d4aa611484268227
[corpus]: https://github.com/jesselpalmer/BASIC/issues/115
[behavior]: https://github.com/jesselpalmer/BASIC/issues/129
