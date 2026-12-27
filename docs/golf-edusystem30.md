# GOLF on archived EDUSYSTEM-30

The [March 1975 printing, pages 109–110](https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=109)
credits Howard Kargman and explicitly identifies DIGITAL EduSystem 30. The
description lists the program as DECUS BASIC 8-560, singles out statements
140 and 150 as specific to that system, and directs the operator to enter
`NOLINE` before `RUN`.

The [pinned transcription](../scripts/package/fixtures/classic/golf.bas)
has 3,545 bytes across 135 numbered lines and SHA-256
`e6eb8ea402a4fab51cdd62de4d42ca33ced97c74fd0efcc9fd886ffe66f15fce`.
The [reviewed transcription](../scripts/package/fixtures/classic/golf-mar75-text.bas)
has SHA-256 `b6a6f7810e7f648aaae559e150ece86360532d8d33d08478e2fbca49f4f10d50`.
It restores the character input and constants at 130–150, the course
distance array `A` at 380, 410 and 490, the bound `N(10)` at 440, the
branch to 830 at line 800, the score subscript `M(Q,J)` at 1000, and the
club-range multiplications at 1140–1280. It restores the printed `PRINT`
separators and wording. The right edge of the directions question on line 120
is clipped. The printed sample supplies its ending, `N FOR NO`.

On page 110, line 270 has seven spaces between `YARDS` and `GOOD`, and line
910 has two between `GREEN` and `CHOSE`. The reviewed fixture retains six
spaces and one space at those locations, respectively. The playthrough output
hashes reflect the reviewed fixture. For readability, the fixture also
separates adjacent tokens with spaces outside quoted strings. The capture
removes those spaces before loading the reviewed fixture.

## Pinned transcription on stock EDU30.SV

The capture boots the archived OS/8 DECtape, runs `R EDU30`, and verifies the
`EDUSYSTEM-30` banner. It uses SIMH PDP-8 V4.0-0 built from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`. Before booting a writable copy,
it verifies the tape's SHA-256 is
`281c9c5f125996d3496c7118e4601e20c7f29320e4abc7626d26de01502a081a`.
[SIMH source archive](https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6)
[Archived DECtape](https://www.pdp8online.com/ftp/images/os8/edu30.tu56)

The capture enters all 135 pinned lines exactly as written, sending a terminal
carriage return after each line. `NOLINE` followed by `RUN` reports the following
compiler diagnostics and returns to `READY` before the first game prompt.

```text
S1 140
S1 150
```

The pinned lines compare `Z$` to `"Y"` and `"N"`. The printed listing compares
`Z` to `#Y` and `#N` at the same labels. The pinned transcription is blocked
at compilation on this archived interpreter.

## Reviewed listing playthroughs

The [reference capture](golf-edusystem30-reference.json) records an 18-hole
game and two shorter games on the reviewed March 1975 listing. In the full
course, clock word 0, `N` for directions, and one player produce **79 strokes
against par 72**. The capture records each hole's par and player score. The
terminal shows two traps, three extra trap prompts, the rough, and a shot
sunk on hole 16. It prints `PLAYER NUMBER 1 SHOT 79 FOR 18 HOLES  PAR IS 72`
and returns to `READY` after the final score.

In the first two-hole game, clock word 0 skips directions
when answered `N`, rejects five players, then finishes with 9 and 11 strokes
for two players against par 9. It includes a shot in the rough. With clock
word 660, answering `Y` displays directions, and the round includes two
traps, three extra trap prompts, water with a one-stroke message, and a sunk
shot. The final total is 11 strokes against par 9. The capture excludes
keyboard echo, the OS/8 banner, and the transition back to `READY`. The
capture sets the clock word at `RANDOMIZE` for reproducible runs. The book's
five-hole example does not identify its clock word.

## Prerequisite evidence

The capture includes independent cases for the remaining selected-profile
work.

- **Character constants and input parity.** The compiler emits marked ASCII
  values for `#` followed by the character. For example, `#N` and `#Y` produce
  206 and 217. Default MARK input of `N` produces 206 and compares equal to
  `#N`. SPACE input produces 78 and follows the other branch. The
  [LETTER archive replay](classic-source-review.md#letter) uses SPACE
  parity and compares its input with codes 65–90.
- **Numeric DATA and READ.** READ consumes the prepared pool across
  backslash-separated and comma-separated targets, including indexed
  targets. DATA remains available when execution jumps past its line.
  Subtracting source literals from values READ from DATA gives zero,
  including `1.8`, `- 1.8`, `0.03`, and `.51`. The compiler rejects
  explicit leading plus in DATA with `S1`. Marked character literals such
  as `#N` and `-#Y` retain their compiled numeric values. DATA can share a
  line with other backslash-separated statements, and bare RESTORE rewinds
  the pool. Exhaustion prints
  `ERROR DA AT LINE 0030` and stops before the following PRINT.
- **Rank-two numeric arrays.** `DIM M(4,18)` admits zero and the declared
  inclusive bounds on each axis, retains separate cells, and supplies
  zero for unread cells. `M(4.5,18.5)` is accepted. `M(0,-.5)` reports
  `ERROR SS AT LINE 0030`.

The reviewed listing runs through the library, portable CLI/editor and
[browser playground](https://basic-playground-rho.vercel.app/) under
`edusystem-30-mark`. Choose **GOLF** and answer N to skip directions, or Y
to display them. The application acceptance replays the two two-hole games.

## Reproduce the archive capture

Use Python 3 with `pexpect` installed (`python3 -m pip install pexpect`) and
assertions enabled. The capture rejects optimization enabled by `-O`, `-OO`,
or `PYTHONOPTIMIZE`. From the repository root, substitute your paths to the
pinned SIMH PDP-8 executable and `edu30.tu56`. Each run writes to a fresh
temporary directory. The comparison runs only after the capture and both JSON
normalization steps succeed.

```sh
(
  capture_dir=$(mktemp -d "${TMPDIR:-/tmp}/golf-edusystem30.XXXXXXXX") || exit
  trap 'rm -r "$capture_dir"' EXIT
  python3 scripts/research/capture-edusystem30-golf.py \
    --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
    --output "$capture_dir/captured.json" &&
  python3 -m json.tool --sort-keys docs/golf-edusystem30-reference.json "$capture_dir/expected.json" &&
  python3 -m json.tool --sort-keys "$capture_dir/captured.json" "$capture_dir/actual.json" &&
  diff -u "$capture_dir/expected.json" "$capture_dir/actual.json"
)
```
