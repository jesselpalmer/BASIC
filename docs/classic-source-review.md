# Classic source review records

This records evidence and remaining blockers for #115. It does not declare a
whole dialect or the corpus compatible. The [structured ledger](classic-games-ledger.json)
contains all 108 pinned files, raw hashes/sizes, book references, provisional
attribution, observed feature labels, first native diagnostic and explicit
unresolved status. No file has a complete historical compatibility pass. 23MTCH now has the partial
native loss/replay observation described below.

## Evidence rules

A README label is a lead, not a verified dialect. A printed sample identifying
its system is stronger evidence, but still does not replace the relevant manual.
A source spelling that works in BASIC-PLUS need not be valid on DECsystem-10.
Keep these separate: original system attribution, documented compatible forms,
transcription differences, source defects and execution results.

The ledger's feature index is a conservative textual search aid: quoted strings
and leading comments are omitted, compact words are retained and continuation
lines may be missed. It cannot prove completeness, validate grammar, choose a
profile or rewrite a file. Unknown rows remain blockers. Book reference pages
come from upstream README unless explicitly marked verified; companion helpers
retain their parent's reference and an unresolved exact listing page.

The source audit remains open until every row has its own defensible disposition.
Work on an independently verified construct can proceed after its own design is
settled; that does not remove any other file from the release requirement. The
whole-corpus and per-profile gates remain in #109/#114/#115/#116/#129.

## 1CHECK

### Tested corrected native path

The original two fixtures retain the pinned raw bytes and the reviewed one-character
line74 template-delimiter correction. The fixture README records both hashes and
scan provenance; tests assert exactly one changed byte. Raw source still fails
before effects at line74 rather than being repaired by the interpreter.

The corrected listing runs a complete scripted native path through library,
installed ESM/CommonJS and CLI, and the actual browser/static artifact: exact
eight-row 1..64 numbering, the 48-piece opening, illegal 1-to-2 without mutation,
legal 1-to-19 clearing squares1/10 and setting19 (47 pieces), zero to summarize,
MAYBE retry, YES rebuilding 48 pieces, and NO exiting normally at END999. Every
piece-board row is compared with an independent expected string. The loaded
corrected snapshot can rerun after a rejected raw replacement; browser export and
reload preserve its exact bytes, and Stop leaves its source available.

This is a **corrected native path**, not a full historical compatibility pass.
Native unformatted numbers still have compact spelling, so its summary includes
`YOU MADE1JUMPS AND HAD47PIECES`. Historical numeric padding/profile certification
and broader compatibility remain open. No source/game logic is silently changed.

The explicit native array slice now has an independently authored board/move
fixture (`scripts/package/fixtures/arrays/board.bas`) covering the 48-piece start,
an unchanged illegal move, the 47-piece legal jump and fresh reruns. It is a
feature oracle, not the raw or corrected listing and not a whole-game pass.
Native string-involved adjacency and integer PRINT USING are now accepted;
historical formatting and profile certification remain blockers. The ledger's
first-native-diagnostic fields retain their stated
historical baseline commit rather than pretending to be current parser results.

- Upstream file: `1check.bas`, pinned by the ledger's raw SHA-256.
- Supplied verbatim by Jesse in this conversation as well as available upstream.
- Author in the book: David Ahl. Description is printed page 163; the listing and
  sample run are printed page **164**, PDF page **166**, leaf **n165** of the
  [available scan](https://archive.org/details/101basiccomputer0000davi/page/n165/mode/1up).
- The first scan's catalog year is 1974; the follow-up below independently
  verifies the March1975 third-printing imprint named by upstream. Do not call
  every transcription difference an OCR error.
- Scan PDF SHA-256:
  `c8a7549a649e9b6a99d80cab9ec8e3d78f6a872f127daee617fe692c40b92867`.

### Reviewed difference

Line 74 in the supplied/upstream transcription places `;` after `B$`; the scan
visibly places `,` there. Both reviewed DEC manuals use a comma between the
format expression and the item list. A correction must retain the raw source
and replace that one character only. Record a corrected hash and patch; do not
silently apply it in the interpreter or count it as an unchanged-source pass.
Spacing in the format string is preserved from the chosen fixture; the available
scan has spacing differences, so it is not a byte-identical book transcription.

### Whole-listing review and attribution limits

The complete listing on printed page 164 was visually compared with all **85
numbered source lines**, from 5 through 999, in the pinned 86-physical-line file.
The description/author page 163 and listing/sample page 164 are one-based PDF
165/166 in the same hash-pinned scan above. The review checked labels, variables,
arithmetic operands, array references, branch targets and loop bounds. It found
no additional verified arithmetic or control-flow difference in the readable
text; that is narrower than byte-for-byte source certification.

The follow-up [March 1975 scan](https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf)
has SHA-256 `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`
(26,006,648 bytes, 252 PDF pages). Its **printed/PDF page2** explicitly lists
third printing, March1975; this edition identity comes from the imprint, not the
archive filename. Description and listing/sample are printed/PDF163/164 in this
copy. These page numbers must not be reused as PDF indices for the earlier scan.
The later scan was visually inspected at 250dpi, including all85 numbered labels
and the sample. It resolves the three faint separators in the earlier copy:

| Labels  | Reviewed agreement / remaining uncertainty                                                                                                                                                                                   |
| ------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 5-68    | Instruction text, numbered-board introduction and DIM A(64) are present. Quoted content is resolved separately below; physical typesetting is not byte-certified.                                                            |
| 70-98   | Numbering loop, array initialization, central clearing loops, M=0 and GOTO 340 agree. Line72 matches the March1975 copy; line74's comma remains the minimal fixture's sole correction.                                       |
| 100-112 | F/T input and the zero-to-summary branch agree. Both INPUT separators, including110, are visibly semicolons in the March1975 copy, matching the fixtures.                                                                    |
| 118-290 | Coordinate arithmetic, range/diagonal/occupancy checks, illegal-move branch and three-cell update/M increment agree. The March1975 illegal-move text, including three periods, matches the fixture.                          |
| 310-410 | Eight-row nested printing loops and return to input agree. Line360 visibly ends with a semicolon in the March1975 copy, matching the fixtures.                                                                               |
| 490-999 | Sum, M/S summary operands, YES/NO branches and END agree. Line562's INPUT separator is visibly a semicolon, matching the fixtures. Raw/minimal quoted spaces at550/580/610 differ; the separate fixture resolves them below. |

The March1975 glyphs at110/360/562 have upper dots as well as lower comma tails;
compare the clear semicolon at100 and comma after B$ at74 on that same page.
They support the preserved semicolons, not three further source corrections.
The corrected fixture still changes **only line74**. Its raw/corrected hashes,
2042-byte sizes and86 physical lines remain unchanged. Matching the printing
named by upstream removes the earlier edition-comparison limitation for this
review; it does not make that upstream transcription lossless.

The [follow-up quoted-text review](1check-reviewed-text.md) checks all25 literals
on23 labels at400dpi and resolves the three remaining differences at550/580/610.
A third fixture, `1check-mar75-text.bas`, adds exactly those three spaces to the
minimal correction; raw and minimal fixtures stay unchanged. In the March1975
copy, line72's format spacing and line230's three terminal periods match the
preserved source, and line78 has no extra trailing blank. The new fixture's exact
native output, game paths, retries/reruns and source round trips are checked
across direct/installed library, CLI and browser/extracted-static hosts.
The later sample retains the same seven-move prefix, discontinuous12-to26 input
and35-jump/13-piece summary described below. This quoted-text review is not a
physical-typesetting facsimile or original-machine-file certification.

The description credits David Ahl at Digital Equipment Corp., Maynard. The
listing header reads `1CHECK 05:54 PM 25-JUN-73`, and the footer says READY.
Neither page explicitly identifies a computer, interpreter or version. Author,
company, timestamp, prompt shape and compatible syntax are attribution leads,
not proof of BASIC-PLUS, DECsystem-10 or a particular math package. Dialect status
therefore remains unverified. No complete source/dialect certification follows
from this label/formula review.

### Printed sample continuity and opening oracle

Read the sample's left column before its right column. Its first seven visible
moves are `1->19`, `2->20`, `3->21`, `8->22`, `16->30`, `24->38`, `64->46`.
Each is a legal diagonal jump from the shown opening board and removes one
piece. Independently applying the described checker rules gives 47, 46, 45, 44,
43, 42 and 41 pieces, matching the seven printed intermediate boards. After the
seventh move the board is, by rows from squares1-8 through57-64:

```text
00011110
10001100
11111100
11000101
11000111
11000111
11111101
11111110
```

The next visible input at the top of the right column is `12->26`. Square12 is
empty in the preceding board: the earlier `3->21` jump cleared it as a midpoint.
The intervening visible jumps do not refill it. That next printed jump therefore
cannot follow this prefix as an uninterrupted legal move. This establishes a
sample discontinuity; it does not establish why or how the sample was assembled.

The sample eventually reports **35 jumps and 13 remaining pieces**, a total
consistent with 48 initial pieces, but it does not supply a continuous input
history proving that outcome. Do not fabricate intervening moves, swap the
counters or use the visible sample alone as a complete replay oracle.

The bounded acceptance extension uses the unchanged one-byte-corrected fixture:
play those seven opening jumps, attempt 12->26, then enter0/NO. Assert every
opening board, one illegal move with no mutation, seven jumps/41 pieces and
normal END999. Run it through direct/installed ESM/CommonJS, CLI and actual
browser/extracted-static acceptance. Its output is native; this is a verified
opening-path oracle with an explicit sample gap, not historical certification.

### Construct evidence

| Used form                                      | BASIC-PLUS October 1972 evidence | Interpretation                                                                                                                  |
| ---------------------------------------------- | -------------------------------- | ------------------------------------------------------------------------------------------------------------------------------- |
| `M=0`, `A(J)=1`                                | Sections 3.2 and 3.6.2           | LET is optional; an indexed target is an array element.                                                                         |
| `DIM A(64)`                                    | Section 3.6.2                    | Bounds include element 0; numeric elements start at zero. DIM declarations are known before execution, even when written later. |
| `INPUT "JUMP FROM";F`                          | Section 3.3.3                    | A literal prompt followed by semicolon and a target is documented.                                                              |
| Adjacent text/number PRINT items               | Section 3.3.2                    | Distinct items can omit semicolons; numeric output has padding.                                                                 |
| `PRINT USING B$,J,...`                         | Section 10.4.1                   | Template expression, comma and formatted values; `##` fields right-justify the integers.                                        |
| `INT`, `ABS`, arithmetic, IF/GOTO and FOR/NEXT | Sections 2.5, 3.5, 3.6 and 3.7   | These elementary forms are documented. The game uses integer-valued indices on legal moves.                                     |

This establishes a **BASIC-PLUS-compatible first implementation target**, not
proof that the unknown original platform was BASIC-PLUS. DECsystem-10's reviewed
INPUT section does not establish this inline prompt form; do not infer it from
PRINT or transplant the INPUT grammar between the dialects.

### Behavioral oracle and remaining historical checks

Initial board: rows 1, 2, 7 and 8 contain eight pieces; rows 3 through 6 are
`11000011`. There are 48 pieces and 16 empty squares. Jump 1 to 2 is illegal and
must leave the board/count unchanged. Jump 1 to 19 is legal: square 1 and midpoint
10 become empty, square 19 gains a piece and 47 pieces remain after one jump.

A replay scenario supplies `1, 2, 1, 19, 0, MAYBE, YES, 0, NO` as successive INPUT
responses. The summaries are one jump/47 pieces, then zero jumps/48 pieces after
restarting. MAYBE repeats the YES/NO question. NO ends normally. Numbering is
1..64 in eight aligned rows; the piece board is also eight rows with separate
padded numeric cells. Exact output must use the chosen profile's format rules.

The original game does not fully validate negative or fractional square input.
Do not repair its move logic inside the interpreter. Invalid subscripts need a
source-located runtime error under the eventual documented profile rules. The
exact historical fractional-subscript conversion still needs stronger evidence;
this first oracle deliberately uses integral square numbers.

The corrected native path above executes these move/retry/replay checks with
native output spelling. The complete label/formula comparison and printed-sample
discontinuity are recorded above. Remaining: settle the unclear transcription/
edition details, certify the dialect and its exact output/subscript rules, and test
the remaining verified forms and input paths. No full historical compatibility
pass is recorded yet.

## 23MTCH

- Upstream file: `23mtch.bas`, pinned by the ledger's raw SHA-256.
- Listing and sample: printed page **227**, PDF page **229**, leaf **n228** of the
  [same scan](https://archive.org/details/101basiccomputer0000davi/page/n228/mode/1up).
- The printed sample explicitly identifies **EDUSYSTEM 30**. Upstream README's
  empty dialect field is not evidence of a generic or Microsoft dialect.
- The listing uses explicit LET, GO TO, RND(0), integer checks and semicolon PRINT.
  The scanned GO TO at line 340 is clear; source spacing varies elsewhere.

GO TO is an established spelling (Dartmouth Fourth Edition section 1.7.4 also
uses it). It can be introduced as an unambiguous native grammar extension without
claiming EduSystem compatibility or changing existing native numeric formatting.
The native name GO must remain available in LET/expressions; no globally reserved
GO keyword or arbitrary keyword splitting is necessary for this spelling.

### Reviewed output-layout difference

The complete printed listing and adjacent sample on page 227 were reinspected
from the same PDF identified above (one-based PDF page 229, leaf n228). The
downloaded PDF again has SHA-256
`c8a7549a649e9b6a99d80cab9ec8e3d78f6a872f127daee617fe692c40b92867`.
The catalog describes a 1974 book, while the pinned repository describes a 1975
third printing. The observation is therefore a reviewed difference between these
sources, not proof of an OCR error or of a defect in every edition.

At label **380**, the pinned transcription is:

```bas
380 PRINT "I TOOK";C;"..."
```

The printed listing has a **semicolon after the closing quote of the last item**.
That terminal separator is absent from the pinned line. The difference affects
whether the following output continues on the same line. The printed sample
corroborates the listing: after a computer turn, its `I TOOK` output and the next
`THERE ARE NOW` output share a physical line. The quoted spacing around the
ellipsis also differs visibly; no complete byte-identical transcription or
automatic correction is inferred from the typography.

This is sufficient for `sourceStatus: reviewed-difference`, with all source,
dialect, feature and behavioral blockers retained. It does not certify every
character in the listing or establish EduSystem's complete PRINT semantics.
The raw fixture remains the exact pinned 1,211 bytes / 44 physical lines with
SHA-256 `6406621c19cfac9961d0b4fa36ba50d322f4697648b1021fe99cace6ef9d8896`.
A separately named corrected fixture now applies only that terminal semicolon.
The original partial native regression below still exercises the unchanged
pinned transcription. The correction leaves every other byte, including quoted
spacing, intact; it is not a full scan-normalized transcription.

### Separately tested terminal-semicolon correction

`23mtch-corrected.bas` inserts exactly one ASCII semicolon before the newline at
label 380. Its 1,212 bytes have SHA-256
`6e20090bfdebc2f4760baa7568d53d6a64e18310f2f9daf6e95a883666956364`.
The original 1,211-byte fixture and its hash remain unchanged. The fixture README
retains attribution and archival provenance; no additional source, whitespace,
message or game logic is edited.

Both fixtures now have independently expected complete native output for the
seven-moves-of-one loss/replay path. The correction suppresses exactly six
newlines: for example `I TOOK1...THERE ARE NOW21MATCHES.` is one line rather than
two. Invalid human moves 0, 4, 1.5 and 24 reprompt without changing the 23-match
state. Computer choices remain 1, 3, 3, 3, 3, 3; remaining counts are 21, 17, 13,
9, 5, 1, followed by loss and replay at 23. EOF bounds the next round at label 230. Repeated runs reset state. Entering 2 still reaches the explicit native
RND(0) arity error at label 330 before any random callback.

The shared oracle runs through direct/installed ESM/CommonJS and real file CLI,
including editor LOAD/LIST/SAVE and portable file execution. Browser tests import
both sources, assert the entire transcript including submitted-input echoes,
then Stop, export exact bytes, reload and exercise the blocked branch. Those
cases also run against the extracted static archive. These are corrected/raw
native path checks, not EduSystem output/profile certification or a complete
historical-game pass. The full listing, exact quoted spacing, dialect numeric
and random rules, other game paths and final corpus acceptance remain open.

### Tested partial native path

Seven successive human moves of 1 produce computer moves `1,3,3,3,3,3`, leaving
21,17,13,9,5,1 after the computer turns. Taking the final match loses. The source
then jumps back to initialize M to 23 and asks for a new move. This path does not
execute RND(0), and is useful as an unchanged-source control-flow regression.

Direct and installed ESM/CommonJS acceptance execute this unchanged-source
loss/replay path and check every remaining-match count, computer move, result
and replay initialization. Browser automation imports the source, plays that
path, stops, reruns and observes the blocked branch. Native EOF bounds the
library observation at the next prompt without editing the game.

It is not a full compatibility pass: choosing 2 on the first turn reaches the
RND(0) branch, which the native runtime currently rejects for arity. Classic
numeric spacing also remains absent. Test/record the blocked branch as well as
the successful partial path; do not hide it by rewriting RND or removing code.
A certified EduSystem profile and complete game/formatting checks remain required.

### March 1975 listing and EDUSYSTEM-30 reference run

The [March 1975 third printing](https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=227)
has the listing and sample together on printed and PDF page 227. The scan's
SHA-256 is `311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.
Visual comparison accounts for all 44 statement labels and confirms the same
numeric expressions, input checks and branches. In particular, line 250 checks
for fractional input and line 320 uses `<>`; scan OCR misreads both.

The scan shows terminal semicolons at both 220 and 380. The pinned transcription
omits both; the existing one-byte correction covers 380. At 220 the semicolon
keeps the question on the same line as the `INPUT` question mark. A character-cell
review of all 14 quoted literals resolves the printed-text differences.

| Label | Difference from the 380-only correction                           |
| ----- | ----------------------------------------------------------------- |
| 110   | One space between the two sentences                               |
| 115   | No space after the comma in the choice list                       |
| 120   | No space after the ellipsis or after the comma in the choice list |
| 220   | Terminal semicolon before the `INPUT` at 230                      |
| 420   | Three exclamation marks after the result word                     |

The listing's three consecutive periods at 380 and punctuation at 450 agree
with the pinned text. The sample and OCR can visually suggest extra spaces there.
The separate `23mtch-mar75-text.bas` fixture applies only the table's changes to
the 380-only correction. It has 1,210 bytes, 44 physical lines and SHA-256
`6b4ce01cdd00a638a415801bd912f9cbfe8ae02d1e42c6b41e759246f1f94ecc`.
The preserved raw and 380-only fixture bytes remain intact. The sample supplies
game and layout evidence. The capture records terminal bytes for the archived
build.

The [January 1973 DEC handbook, §7-5](https://deramp.com/downloads/mfe_archive/011-Digital%20Equipment%20Corporation/00%20Digital%20Handbooks/08%20PDP-8%20Family/Edusystem%20Handbook/EduSystemHandbookJan73.pdf#page=293)
specifies a fresh random value on each `RND(X)` call, with a required dummy
argument whose value does not select the result. A new `RUN` starts the same
sequence unless the program uses `RANDOMIZE`. Line 330 multiplies the draw by
three, truncates it with `INT`, and adds one. The listing has no `RANDOMIZE`.

The [archived OS/8 DECtape](https://www.pdp8online.com/ftp/images/os8/edu30.tu56)
contains `EDU30.SV`. Booting it under SIMH PDP-8 produced an `EDUSYSTEM-30`
banner and confirmed that two `RUN`s produce the same first 12 draws. Varying
the argument from −2 to 9 produced the same sequence. A division-by-zero
argument reported `D0` before each draw and execution continued in this build.
That diagnostic is evidence for argument evaluation, separate from the literal
zero needed by 23MTCH.

| Printed round | Human inputs          | Computer moves  | Counts after computer moves | Result                                                               |
| ------------- | --------------------- | --------------- | --------------------------- | -------------------------------------------------------------------- |
| First         | `3, 1, 2, 1, 1, 0, 1` | `3, 3, 2, 3, 3` | `17, 13, 9, 5, 1`           | `0` retries at one match; the player takes the last match and loses. |
| Replay        | `2, 3, 3, 2, 1, 1`    | `1, 1, 2, 3, 3` | `20, 16, 11, 6, 2`          | The player leaves one match and wins; the next round resets to 23.   |

The first round makes zero RNG calls. The replay's five computer moves match
the first five draws in the reference run. A third-round probe, beyond the
printed sample, enters `2` and observes a computer move of `2`, leaving 19.
This uses the sixth draw in the same `RUN`; a seed reset at replay would have
produced a computer move of `1`. The capture stops at the next question because
the original source automatically starts another round after each result.

The [offline capture](edusystem30-reference.json) records the values, moves and
transcript hashes for the preserved 380-only fixture, its line-220-semicolon
probe and the reviewed March 1975 fixture. The three runs agree on game outcomes.
The line-220 probe isolates the joined prompt. To reproduce, install
`pexpect`, build the PDP-8 simulator from the capture's pinned SIMH commit, and
download the tape separately. The script verifies the tape and fixture hashes and boots
disposable writable tape copies because the interpreter needs scratch blocks.

```sh
python3 scripts/research/capture-edusystem30.py \
  --simulator /path/to/simh/BIN/pdp8 \
  --tape /path/to/edu30.tu56 \
  --output /tmp/edusystem30-reference.json
diff -u \
  <(python3 -m json.tool docs/edusystem30-reference.json) \
  <(python3 -m json.tool /tmp/edusystem30-reference.json)
```

The [recovered RNG transition](edusystem30-rng.md) uses exact words from the
same archived build. The [bounded EDUSYSTEM-30 profile](edusystem30-profile.md)
matches the archived game transcript through library, CLI and browser. The
partial native path remains available for the raw and one-byte-corrected sources.
A [separate archived run of the exact pinned listing](23mtch-edusystem30.md)
records both sample rounds and compares its terminal output with the reviewed text.

## LETTER

The [March 1975 printing, pages 141–142](https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=141)
credits Bob Albrecht's original and identifies this adaptation as
EDUSYSTEM 15/30/35. The listing and sample headings name EDUSYSTEM 30.
The pinned [raw listing](../scripts/package/fixtures/classic/letter.bas) has
24 lines and SHA-256
`cd8b98f301030f3dacde48a8315861befcd113fe8cfe9bcaf318b35db1015568`.
The [reviewed listing](../scripts/package/fixtures/classic/letter-mar75-text.bas)
sets two exclamation marks at 500 and two spaces before the exclamation
marks at 508. All other bytes match the pinned listing.

The existing [EDU30.SV tape](https://www.pdp8online.com/ftp/images/os8/edu30.tu56)
runs both listings with SIMH's 7-bit TTI and space parity. The default mark
parity sets bit seven, so `INPUT $A` returns 193 for A instead of 65. With
space parity, the same instruction consumes one keystroke, writes its ASCII
code and emits no prompt. The listing prints the question before it reads.

The [capture](letter-edusystem30-reference.json) pins the SIMH build, tape,
listing and output excluding input echo and the OS/8 run banner. For a
repeatable game, it sets the clock word to octal 2304 at the `RANDOMIZE`
instruction. The first round guesses A, Z and D, prints both clues, and
rings 15 bells. The second takes six guesses, prints the slower-round
message and starts a third round.

The [three-round archive replay](letter-edusystem30.md) captures the exact
pinned listing and the reviewed listing with the same seed and keystrokes,
including clues for two keys outside A–Z and the first prompt of round four.

An isolated sequence probe skips a loop whose start exceeds its end, runs
a zero-to-zero loop once and executes the next backslash statement after a
false line-target IF. The public profile follows those observed paths.

```sh
python3 scripts/research/capture-edusystem30.py --letter \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
  --output /tmp/letter-edusystem30-reference.json
diff -u \
  <(python3 -m json.tool docs/letter-edusystem30-reference.json) \
  <(python3 -m json.tool /tmp/letter-edusystem30-reference.json)
```

The [public EDUSYSTEM-30 profile](edusystem30-profile.md) runs the reviewed
listing through the library, portable CLI and browser. Its line-oriented
hosts submit one ASCII character at a time. The public comparison normalizes
host input echo and excludes the archived run banner.

## TRAP

The [March 1975 printing, pages 224–225](https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=224)
credits Steve Ullman's original and Bob Albrecht's revisions. The listing
and sample identify EDUSYSTEM 30. The pinned [raw source](../scripts/package/fixtures/classic/trap.bas)
has 46 lines and SHA-256
`a7b881e91d474194732766ee4f6bc42ba6d6af76d8e4fb122fd2a1f9a1380b23`.
The [reviewed source](../scripts/package/fixtures/classic/trap-mar75-text.bas)
has SHA-256 `c814cd6a28870e3459a28b1a1e3e3b48722565adbf2afe5d86c26cfd34d092ba`.
It corrects the year in the remark at 40 and the commas at 100 and 340.
It restores one trailing space inside each string at 140, 160, 170, 280,
300, 320 and 420. All other bytes agree with the pinned source.

The [archived EDU30.SV capture](trap-edusystem30-reference.json) runs the
reviewed bytes from a fresh RUN. The first guess submits 23 on one line,
retries a bad second field, then submits 20. The reversed bounds exercise
the swap subroutine and trap the number. Both directional clues follow
before the exact win. Six wrong guesses reveal 27 on the second round,
and a third-round win at 37 confirms the replay uses the continuing RNG.
The capture removes input echo and the OS/8 run banner.

A second program verifies that numeric INPUT keeps unused comma fields
for later statements, skips empty fields and spaces, and retains earlier
values when a later field needs retyping. The [public profile](edusystem30-profile.md)
uses the shared call stack, stages paired values until the statement completes,
and matches both archive transcripts.

```sh
python3 scripts/research/capture-edusystem30.py --trap \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
  --output /tmp/trap-edusystem30-reference.json
diff -u docs/trap-edusystem30-reference.json /tmp/trap-edusystem30-reference.json
```

## LITQZ

The [March 1975 printing, page 150](https://www.bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=150)
credits Pamela McGinley and identifies EDUSYSTEM 30. The pinned
[raw source](../scripts/package/fixtures/classic/litqz.bas) has 46 lines and
SHA-256 `7a5413791f32b84ab360d4a842aeb30b8c479ff302c9bc220a1cb50f85d95c8b`.
The [reviewed source](../scripts/package/fixtures/classic/litqz-mar75-text.bas)
has SHA-256 `ce16e0971e65cd37913d0a3be885c5fdd3769eb988fb24f377e56522baccc526`.
It restores backslashes at 53, 63 and 73 and one trailing space inside
each literal at 10, 12, 13, 44, 46, 54, 64, 74, 94 and 205. All other bytes
match the pinned source, including the unterminated last line.

Two independent [EDU30.SV captures](litqz-edusystem30-reference.json) agree.
Each includes the printed three-correct sample, a perfect quiz and a quiz
with zero correct answers. The first two end at `STOP` (96 and 130) and the
last ends at `END` (999). A separate probe uses both spellings inside a
backslash sequence and confirms that the statements after them do not run.
Both return to `READY` with the same terminal newline, and the archive
rejects `CONT`. The public transcript excludes input echo, the OS/8 banner
and the terminal newline before `READY`.

```sh
python3 scripts/research/capture-edusystem30.py --litqz \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
  --output /tmp/litqz-edusystem30-reference.json
diff -u docs/litqz-edusystem30-reference.json /tmp/litqz-edusystem30-reference.json
```

## MATHD

The [March 1975 printing, page 152](https://www.bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=152)
identifies EDUSYSTEM 30 and credits Jim Gerrish in the listing. The
[pinned transcription](../scripts/package/fixtures/classic/mathd.bas) has 68 lines
and SHA-256 `0bd1003eeffa08a8d6dd35ef125de3e067611bcbee9c913c593f80e7217efe9e`.
The [reviewed text](../scripts/package/fixtures/classic/mathd-mar75-text.bas)
restores the comma at 15, the printed spelling `DERRIVED` at 16, and the
five-dash bottom of the die at 360. Its SHA-256 is
`c93150f295767386f555c4a0e8d2f105ad922dac462384c33d4b233a8fa6d1e2`.

The [archive capture](mathd-edusystem30-reference.json) injects a known 12-bit
clock word at each RANDOMIZE. Eight dice show all six faces. The first sum
is correct, the second is corrected on retry, and the third is revealed
after two wrong answers. The next dice appear before Ctrl+C ends the session.
The capture removes the OS/8 banner, input echo and SIMH monitor messages.
A separate probe verifies that `A`, `A0`, `A9`, `T1` and `T2` are distinct
numeric scalars and read zero before assignment.

```sh
python3 scripts/research/capture-edusystem30.py --mathd \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
  --output /tmp/mathd-edusystem30-reference.json
diff -u <(python3 -m json.tool docs/mathd-edusystem30-reference.json) \
  <(python3 -m json.tool /tmp/mathd-edusystem30-reference.json)
```

## LIFE2

### Pinned source and March 1975 review

Brian Wyvill is credited on printed page 147. The pinned upstream
[life2.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/life2.bas)
has 1,944 bytes and 79 physical lines, including its final unterminated line.
Its SHA-256 is `047474f16b61cac8e57fb573ef9c783c5c5eabe6f8eed13ac7bcee610f6a9dde`.

The description begins on printed page 146. The listing and sample run are on
printed page 148 of the March 1975 third printing. It is PDF page 150 in the
[Internet Archive scan](https://archive.org/details/101basiccomputer0000davi/page/n149/mode/1up)
and PDF page 148 in the
[Bitsavers scan](https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=148).
The March 1975 PDF has SHA-256
`311c1be8d3c9361ee9badb59b5a43c43a5b0bf4803298943be1cb617b8f33ad7`.

The [reviewed fixture](../scripts/package/fixtures/classic/life2-mar75-reviewed.bas)
has 1,941 bytes, 79 physical lines and SHA-256
`7994b561062b02ba16c467350e83aff60c693659f94ab7b121d98a17ef728789`.
It preserves the pinned transcription's spacing outside the following edits.

| Labels                  | Reviewed difference                                                                                            |
| ----------------------- | -------------------------------------------------------------------------------------------------------------- |
| 13                      | Put the same eight neighbor-offset pairs in printed order.                                                     |
| 500                     | Remove the second period from the board title.                                                                 |
| 510, 511, 519, 535, 580 | Use the letter O in the five `TO` loop delimiters. The scan's digit zero has a different, slashed glyph.       |
| 574, 575                | Separate the result PRINT from `RUN` with a colon.                                                             |
| 575                     | Remove the leading space inside the winner literal.                                                            |
| 700                     | End the coordinate-label PRINT at its colon and separate the final `CHR$(13)` from indexed INPUT with a colon. |

The four-character mask at 700 is dark in the scan. The fixture retains the
pinned `@@@@` reading, the two carriage returns and the order of the indexed
INPUT targets. The source review leaves the original interpreter attribution
open. BASIC-PLUS is the upstream README's dialect hint.

### Printed board replay

The [sample fixture](../scripts/package/fixtures/classic/life2-sample.json)
contains the seven printed boards, beginning with the six opening pieces and
ending with Player 1's win. The input is masked in the scan, so the coordinate
sequence is a reconstruction. The [board test](../scripts/life2-sample.test.ts)
uses a separate five-by-five Life model to verify every printed board from
those coordinates. It accepts coordinates in column,row order, following the
listing's `INPUT Y(B),X(B)` and subsequent row-first array lookup.

The final turn selects the same empty coordinate for both players. Line 741
clears the cell one row and one column away. That cell is also empty in this
replay.

### Annotated page 149 replay

The second sample prints the coordinates, all 12 boards, four rejected moves,
two same-coordinate moves and a Player 2 win. One input appears as
`5,3\3\2`. Replacing the final 3 with 2 gives the next printed board. The
[sample fixture](life2-annotated-sample.json) records the accepted value and
the corresponding keystrokes separately.
[Annotated transcript, page 149](https://archive.org/details/101basiccomputer0000davi/page/n150/mode/1up)

| Archived build      | Editing `5,3` to `5,2`                                             | Result after the 12th board                                |
| ------------------- | ------------------------------------------------------------------ | ---------------------------------------------------------- |
| RSTS V4A-12 MA2     | DEL (Rubout) produces the printed `5,3\3\2` echo and enters `5,2`. | `ILLEGAL STATEMENT at line 575` before the winner message. |
| Altair 8K BASIC 4.0 | The underscore key produces `5,3_2` and enters `5,2`.              | `PLAYER 2 IS THE WINNER`, then a fresh opening prompt.     |

Both builds reproduce every board and retry from the reviewed listing. The
Rubout echo is a terminal behavior shared by multiple DEC environments.
The RSTS user guide and the 1972 DECsystem-10 BASIC handbook both document
it. Version 17A of DECsystem-10 BASIC documents `CHR$` but excludes character
codes 10 through 13. The book listing calls `CHR$(13)` twice at 700. Compare
the terminal echo, the carriage returns and the outcome when evaluating
another candidate.
[RSTS System User's Guide, §§2.2.3 and 3.4](https://ftpmirror.your.org/pub/misc/bitsavers/pdf/dec/pdp11/rsts_e/V06/DEC-11-ORSUA-D-D_RSTS_SystemUserGuide_Jul75.pdf) · [DECsystem-10 BASIC manual, §§4.2 and 8.6.2](https://bitsavers.trailing-edge.com/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf)

The [capture record](life2-annotated-reference.json) pins both results. Use
the simulator and image setup described below for each build.

```sh
python3 scripts/research/capture-life2-rsts.py --annotated \
  --simulator /path/to/pdp11 --disk /path/to/uninitialized-rk05.dsk \
  --output /tmp/life2-annotated-rsts.json
python3 scripts/research/capture-life2-altair.py --annotated \
  --simulator /path/to/altairz80 --image /path/to/8kbas40.bin \
  --output /tmp/life2-annotated-altair.json
```

### RSTS V4A-12 MA2 reference run

A fresh [selected RSTS build](rsts-v4a-build.md) listed all 79 lines of the
reviewed fixture. It flagged `RUN` as an illegal verb at 574 and 575 during
entry. The exact listing still reached all seven printed boards, including the
same-coordinate message and final winning board. At the result branch it
reported an illegal statement at 575. A separate all-dead opening reached the
same error at 574.

A diagnostic variant substitutes `END` for `RUN` at only those two labels.
It reproduces the same boards and prints the Player 1 and draw results before
returning to Ready. The coordinate prompt emits the two mask strings with
carriage returns before the indexed input. An isolated execution of the exact
line 741 clears an occupied offset cell, preserves a separate occupied cell
and sets B to 99.

The [capture record](life2-rsts-reference.json) stores the observed boundaries
and transcript hashes. They omit the RUN command and its time header, normalize
CRLF to LF, and preserve standalone carriage returns, spacing and input echo.
The [capture script](../scripts/research/capture-life2-rsts.py) boots a disposable
copy of the raw RK05 disk before REFRESH. It compares LIST and the archived
boards to the committed fixtures. Run it with the pinned SIMH PDP-11 binary and
`pexpect` installed.

```sh
python3 scripts/research/capture-life2-rsts.py \
  --simulator /path/to/pdp11 --disk /path/to/uninitialized-rk05.dsk \
  --output /tmp/life2-rsts-reference.json
diff -u \
  <(python3 -m json.tool docs/life2-rsts-reference.json) \
  <(python3 -m json.tool /tmp/life2-rsts-reference.json)
```

### Altair 8K BASIC archive run

An archived 1976 Altair 8K BASIC 4.0 image runs all seven printed LIFE2 boards
and prints Player 1's win. The numbered RUN returns to the opening prompt.
A second game in the same session uses six isolated opening pieces and prints
a draw after the empty generation. It returns to the opening prompt again.
The capture interrupts that third game at line 700. The archived image is
`8kbas40.bin` from the [Altair BASIC binary archive](https://deramp.com/downloads/mfe_archive/010-S100%20Computers%20and%20Boards/00-MITS/40-Software/BASIC/Altair%20BASIC%204.0/Binaries/).

The Altair editor treats `@` as line erase, including inside a quoted literal.
Typing reviewed line 700 yields a syntax error. The capture enters the reviewed
source with a four-character placeholder in that literal, locates the stored
line using all 79 linked line headers, and replaces those four program bytes
through the SIMH monitor. A before/after RAM comparison checks the exact
four-byte change. LIST then matches the reviewed source after ignoring spaces
outside quotes. The interpreter executes its own tokens for the complete
listing, including both original numbered RUN statements.
[MITS 1975 BASIC reference, keyboard input and commands](https://www.bitsavers.org/pdf/mits/MITS_AltairBASIC_1975.pdf)

The [capture record](life2-altair-reference.json) pins the archived image and
the replay. It normalizes CRLF to LF and retains standalone carriage returns
and printed spacing. The replay includes separate digests for the terminal
transcript and for program output plus prompts, with typed responses omitted
from the latter. The output-and-prompts digest is the reference for hosts
where program output and input echo travel through separate callbacks.
Use `pexpect` and build `altairz80` from the SIMH revision pinned for the
RSTS capture.

```sh
python3 scripts/research/capture-life2-altair.py \
  --simulator /path/to/altairz80 --image /path/to/8kbas40.bin \
  --output /tmp/life2-altair-reference.json
diff -u \
  <(python3 -m json.tool docs/life2-altair-reference.json) \
  <(python3 -m json.tool /tmp/life2-altair-reference.json)
```

#### Altair rules for a selected LIFE2 profile

The same capture replays the exact listing with a partial coordinate row,
an out-of-range row and a repeated occupied coordinate. A single column
value yields `?? `. Completing that row with 6 prints the game's
`ILLEGAL COORDS. RETYPE` and emits the coordinate mask again. The game
accepts `1,1` once and rejects the duplicate at the next prompt.

| Area            | Observed on Altair 8K BASIC 4.0                                                                                                                                                                                                                                                                                                                                                                                                                                                  | Scope for LIFE2                                                                                                                                                                                    |
| --------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Compact source  | `DIMN1`, `FORM=1TO2`, `READK1(M)`, `NEXTM` and nested `THENIF` run directly. A false IF skips the rest of its physical line. Scalar `K1` and array `K1()` hold separate values.                                                                                                                                                                                                                                                                                                  | Preserve the reviewed source and physical locations through parsing. Cover the one-letter names with optional digit and the compact forms in the listing.                                          |
| Arrays          | Explicit DIM includes subscripts zero through the declared maximum. Positive fractional subscripts truncate. A negative fraction reports `?FC ERROR`. An index past the maximum reports `?BS ERROR`. Access before DIM creates a default array and a later DIM reports `?DD ERROR`.                                                                                                                                                                                              | LIFE2 declares all arrays before use. Reuse storage for its explicit shapes while applying the Altair subscript conversion and diagnostics. Dynamic DIM and implicit arrays need separate support. |
| Indexed INPUT   | The initial prompt is `? `. A partial row commits its fields and prompts `?? `. An empty reply leaves the remaining values intact. An empty comma-delimited field is zero. Extra fields are ignored after the requested values and print `?EXTRA IGNORED`. A malformed field writes its parsed numeric prefix, or zero if it has none, then prints `?REDO FROM START` and returns to the initial prompt. Earlier writes stay visible. Indices are evaluated in assignment order. | Process numeric targets left to right, including changes to index variables within the same INPUT. Keep continuation prompts and writes within one cancellable instruction.                        |
| Terminal output | Numeric fields include one leading space for a nonnegative sign and one trailing space. Fractions smaller than one omit the leading zero. TAB moves forward to a zero-based column and emits nothing if already at or beyond it. CHR$(13) emits a carriage return and resets the column. A semicolon continues the line. Without it, PRINT adds CRLF even after a literal carriage return. Submitting an INPUT response resets the print column.                                 | Track the print column across statements and keep standalone carriage returns in host output. Match the game transcript with input echo excluded and preserve the mask in terminal presentation.   |
| In-program RUN  | Bare RUN re-enters the first line, clears scalar and array values, rewinds DATA, drops active call and loop frames, and skips the rest of the RUN line. A partial output line retains its column.                                                                                                                                                                                                                                                                                | Restart the loaded Program in the active driver with fresh execution state. Preserve the host, output, cancellation and debugger ownership. Admit bare RUN for the game.                           |

The capture records each isolated probe with its numbered source, replies and
output between prompts. The [selected Altair profile](altair-life2-profile.md)
uses the same archive reference for the library, CLI/editor and browser. The
original March 1975 interpreter attribution remains open.

### Other archive boundaries

| Build                            | Probe result                                                                              | First blocker for the exact listing                      |
| -------------------------------- | ----------------------------------------------------------------------------------------- | -------------------------------------------------------- |
| BASIC/CAPS-11 V01-01             | TAB and CHR$(13) print correctly. A colon and a numbered RUN each produce a syntax error. | Syntax error at line 10, the first colon-separated line. |
| BASIC-11/RT-11 V2.1              | TAB and CHR$(13) print correctly. A colon and a numbered RUN each produce a syntax error. | Syntax error at line 10.                                 |
| Microsoft BASIC-80 5.21 for CP/M | TAB, CHR$(13) and the colon probe run. The terminal accepts the literal @ characters.     | Syntax error at the compact DIM on line 1.               |

The DEC builds were booted from the [CAPS-11 tape archive](https://archive.decromancer.ca/bitsavers.org/bits/DEC/pdp11/caps-11/)
and the [RT-11 V5.3 SIMH disk set](https://archive.decromancer.ca/bitsavers.org/bits/DEC/pdp11/simh_images/).
The BASIC-80 build is included in [Schorn's CP/M 2 simulator disk](https://schorn.ch/altair.html).
The Altair replay establishes a later working historical configuration. The
separate DECUS edition below has a verified BASIC-PLUS replay.

### Original interpreter investigation

The March 1975 author page credits Brian Wyvill of Bradford University.
The listing and its sample run carry no machine or interpreter identifier.
Wyvill recalls being a graduate student in Bradford in early 1972.
[Printed author credit](https://www.cs.brandeis.edu/~storer/LunarLander/zzzOtherStuff/101BasicComputerGames_1975-OnLineText.pdf#page=147) · [Wyvill's account](https://www.brianwyvill.com/blog/climbing-gf3t4)

#### Publication chronology

The March 1975 scan preserves a preface dated July 1973 that names LIFE-2
among the submissions. In his later account, Ahl says the original collection
used several BASIC dialects. The July date precedes the DECUS package's
September 1973 date. The LIFE-2 listing and sample run from the first printing
still need comparison with the DECUS and March 1975 versions.
[Preface, pages 7–9](https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=7) · [Ahl's account](https://www.mocagh.org/miscgame/cc-catalog8.pdf)

The same book identifies Geoff Wyvill's Bradford-affiliated AWARI as DIGITAL
PDP-11 BASIC. The AWARI credit names the system and leaves the interpreter
revision unspecified. The LIFE-2 description identifies Brian Wyvill as the
author of the game and its write-up and leaves his system unspecified.
[AWARI source review](awari-source-review.md) ·
[LIFE-2, page 147](https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=147)

#### DECUS BASIC-PLUS edition

DECUS RSTS-11-14, _Games, Puzzles and Recreation—2_, is catalogued as a
September 1973 release for RSTS V4A-12 or RSTS/E V05-21. The companion PDP-11
catalogue entry 110024 identifies BASIC-PLUS as the source language. The
surviving `LIFE2.BAS` credits Wyvill at Bradford and directs players to
Ahl's write-up.
[RSTS package catalogue](https://pdp-11.trailing-edge.com/rsts11/rsts-11-014/index.html) · [PDP-11 catalogue entry](https://www.ibiblio.org/pub/academic/computer-science/history/pdp-11/decus/110024.html) · [Archived LIFE2 source](https://pdp-11.trailing-edge.com/rsts11/rsts-11-014/LIFE2.BAS)

The DECUS edition includes an introduction and author credit, uses five characters
in each coordinate mask and branches to line 1 with `GOTO 1` after a win or
draw. The reviewed book listing uses four characters in each mask and ends
those branches with bare `RUN`. On RSTS V4A-12 MA2, the archived DECUS source
listed back with both continuation lines intact and reproduced all seven
printed win boards. After the win, `GOTO 1` printed the introduction again,
then line 10 hit `OUT OF DATA`. A fresh terminal `RUN` rewound DATA and
reached the two-board draw, followed by the same restart error. The
[capture record](life2-decus-rsts-reference.json) pins the source and
transcript hashes.

This establishes BASIC-PLUS for the DEC-distributed edition. The catalogue
dates the package, while the surviving extraction and the replay establish
the listing and its behavior. Wyvill's submission and the source system for
the exact March 1975 listing and sample output remain unverified.

Download the linked `LIFE2.BAS` without converting its line endings. With
the [same RSTS setup](#rsts-v4a-12-ma2-reference-run), run:

```sh
python3 scripts/research/capture-life2-rsts.py \
  --simulator /path/to/pdp11 --disk /path/to/uninitialized-rk05.dsk \
  --decus-source /path/to/LIFE2.BAS --output /tmp/life2-decus-rsts-reference.json
diff -u \
  <(python3 -m json.tool docs/life2-decus-rsts-reference.json) \
  <(python3 -m json.tool /tmp/life2-decus-rsts-reference.json)
```

#### Bradford computing records

A 1967 UK parliamentary inventory lists a Zebra and an ICT 1909 at Bradford.
A departmental report dated December 1967 records computation on the 1909.
A September 1971 fisheries study independently documents running its analysis
on Bradford University's ICL 1909. That puts the 1909 in use close to
Wyvill's time as a graduate student. The report names the machine and leaves
the operating system and programming language unspecified.
[Parliamentary inventory](https://hansard.parliament.uk/Commons/1967-03-06/debates/aa082011-c2a9-4d23-8aa2-fd0389869448/Computers) · [Bradford departmental report](https://ismar.org/wp-content/uploads/TAMU/1968/TAMU-NMR-Newsletter-112-January-1968.pdf) · [September 1971 study, page 118 note 20](https://ageconsearch.umn.edu/record/233398/files/us-fisheries-marine-095-01.pdf#page=131)

ICL's contemporary GEORGE 3 Mark 7 operator manual excludes the unsuffixed 1909. A 1975 Purdue report lists MAXIMOP on an ICL 1909. The preservation
catalogue describes a surviving ICL-CES BASIC binary that runs under both
GEORGE 3 and MAXIMOP. The Computer Conservation Society records recovery of
the MAXIMOP issue tape. Bradford's use of MAXIMOP and the game's interpreter
remain open.
[ICL operator manual, preface](https://www.icl1900.co.uk/techpub/tp4310.pdf) · [Purdue report, table I](https://docs.lib.purdue.edu/cstech/117/) · [ICL preservation catalogue](https://icl1900.co.uk/icl1900/proglang.html) · [Resurrection 84, page 9](https://computerconservationsociety.org/resurrection/pdfs/res84.pdf)

The PiDP-8/I archive identifies its LIFE2 as an OS/8 copy in a collection
of ports and re-ports. The adaptation has a separate provenance.
[PiDP-8/I source archive](https://tangentsoft.com/pidp8i/dir?ci=release&name=src/basic-games)

#### Records to compare

- Compare the LIFE-2 listing and sample run in the July 1973 or April 1974
  printing. Check the restart at 574 and 575, the coordinate mask at 700,
  and any interpreter or terminal header. The Smithsonian's copy is the
  April 1974 printing, catalogue number 2014.3067.01. The Internet Archive
  item dated 1974 in its metadata has the third printing's March 1975 date
  on its scanned copyright page.
  [Smithsonian copy](https://www.si.edu/object/book-101-basic-computer-games%3Anmah_1465425) · [Internet Archive copyright page](https://archive.org/details/101basiccomputer0000davi/page/n3/mode/1up)
- Look for a dated submission or a Bradford computing service record from
  1971–73 that names the BASIC offered and how users accessed it. The Bradford
  archive holds calendars, correspondence and committee papers for this
  period. Wyvill's 1975 thesis is a separate lead for the systems he used.
  [Bradford University Archive, UNI](https://www.bradford.ac.uk/library/special-collections/our-collections/university-of-bradford-archive) · [Wyvill thesis record](https://dblp.org/rec/phd/ethos/Wyvill75)

## Attribution and fixture policy

The [book's archival record](https://archive.org/details/101basiccomputer0000davi)
marks it Public Domain and links a report of Ahl's 2022 dedication. The upstream
repository has no license metadata. Those facts do not license unrelated modern
files or certify every contributor's source independently.

This first slice uses small attributed test fixtures, retains the raw bytes/hash
and identifies the book/page and any correction. Test fixtures are excluded from
npm production archives. Do not vendor all 108 files, manuals, modern adaptations
or upstream documentation under this repository's MIT license by assumption.
Before distributing any additional source, retain its actual provenance and
attribution evidence as part of #115. No scanned manual is bundled.

## Manual references

- [BASIC-PLUS Language Manual, October 1972](https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf),
  reviewed using [archival OCR and PDF](https://archive.org/details/bitsavers_decpdp11rsDBASICPLUSLangManOct72_10455777).
- [DECsystem-10 BASIC Conversational Language Manual, March 1974](https://bitsavers.org/pdf/dec/pdp10/TOPS10_softwareNotebooks/vol06/DEC-10-LBLMA-A-D_BASIC_Conversational_Language_Manual_Mar74.pdf),
  especially sections 6.1/6.2, 8.6.4 and chapter 11.
- [Dartmouth BASIC Fourth Edition, January 1968](https://archive.org/details/bitsavers_dartmouthdition_3679804),
  sections 1.7.4 and 2.1. This is not evidence for later Dartmouth features.
