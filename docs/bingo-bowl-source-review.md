# BINGO and BOWL source review

These comparisons use the [March 1975 third printing][book]. The scan SHA-256
is `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
Printed and one-based PDF page numbers coincide for both listings. Both source
files match the hashes in the [pinned ledger](classic-games-ledger.json).

## BINGO

The book leaves the author and origin unknown and reports finding the program
on an in-plant DECsystem-10. The interpretation of its BASIC forms and the
interpreter version still need evidence. Page 37 contains the complete listing,
with 191 numbered rows from 100 through 2150, including the bare label 1266.
Page 38 contains the printed sample. [Description][bingo-description] ·
[Listing][bingo-listing] · [Pinned source][bingo-source]

| Label | Difference or open question                                                                                                                                                                                                                                |
| ----- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 270   | The printed header ends in a semicolon. The pinned file ends it with a comma.                                                                                                                                                                              |
| 280   | The printed condition uses `F>1`; the pinned condition uses `F=1`. With `F` initially 1 and later 6, the pinned condition reverses which card heading prints first. The sample has the player's card first.                                                |
| 600   | The printed line shows an opening quote and a long rule with no visible closing quote. The pinned line also lacks the closing quote. The native baseline's unterminated-string diagnostic therefore leaves the original interpreter's behavior unresolved. |
| 750   | The printed prompt ends with a semicolon and leaves the question mark to the input interaction. The pinned file includes a literal question mark and ends the prompt with a comma.                                                                         |
| 2130  | The three printed win messages end with runs of five, seven and seven periods. The pinned file uses five for each.                                                                                                                                         |

The printed program uses string-vector `MAT READ` at 210, bare `RND` at 360,
880 and 940, and the spaced transfer at 1410. The sample shows two cards, 32
draws, a player win on the leftmost column, and a declined replay. These are
printed observations. Interpreting the rule at 600 and reproducing the draws,
card layout and replay behavior require an interpreter reference run.
[Printed sample][bingo-sample]

## BOWL

The book credits Paul Peraino of Woodrow Wilson High School. Its description
and sample leave the interpreter unidentified. The upstream BASIC-PLUS hint
is a candidate. The complete listing on page 49 has 100 numbered rows from 90
through 8730. [Description][bowl-description] · [Listing and sample][bowl-listing]
· [Pinned source][bowl-source]

| Label      | Difference                                                                                                             |
| ---------- | ---------------------------------------------------------------------------------------------------------------------- |
| 2340       | The printed initialization separates the two assignments with a backslash. The pinned file uses a colon.               |
| 3600       | The printed header uses a colon after the player label, as does the sample. The pinned literal has a semicolon.        |
| 4140, 4320 | The printed lines place a semicolon between `TAB(I)` and the pin glyph literal. Both pinned lines omit that semicolon. |

The printed listing uses backslash-separated statements at 630, 2340, 2790 and
4590, and initializes declared arrays with `MAT ...=ZER` at 1890 and 2430.
It retains `RND(I)` at 2970, compound `NOT`/`AND` conditions for roll analysis,
and an affirmative replay branch at 8640. The sample shows two players in the
first two frames, tabbed pin diagrams, and second-ball outcomes. Its excerpt
ends before the score display and replay interaction. A candidate interpreter
run still needs to establish matrix storage, numeric and terminal behavior,
late-frame scores, and fresh-run and replay outcomes. [Listing and sample][bowl-listing]

[book]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf
[bingo-description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=36
[bingo-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=37
[bingo-sample]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=38
[bingo-source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bingo.bas
[bowl-description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=48
[bowl-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=49
[bowl-source]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bowl.bas
