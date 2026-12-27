# LETTER on archived EDUSYSTEM-30

The [March 1975 printing, pages 141–142](https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=141)
credits Bob Albrecht’s original and labels the listing and sample EDUSYSTEM 30.
The [pinned transcription](../scripts/package/fixtures/classic/letter.bas)
matches the [upstream file](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/letter.bas)
byte for byte. Its SHA-256 is `cd8b98f301030f3dacde48a8315861befcd113fe8cfe9bcaf318b35db1015568`.
The separate [reviewed transcription](../scripts/package/fixtures/classic/letter-mar75-text.bas)
has two exclamation marks at line 500 and two spaces before the exclamation
marks at line 508. Both files run as listed on archived `EDU30.SV`.

## Complete rounds

The [capture](letter-edusystem30-rounds-reference.json) records three wins in
one `RUN` of each listing, followed by the fourth round’s first prompt.

| Round | Keys     | Letter | Observed result                                                    |
| ----- | -------- | ------ | ------------------------------------------------------------------ |
| 1     | `@AZD`   | D      | Low clues for `@` and `A`, high for `Z`, then a win with 15 bells. |
| 2     | `AAAAAW` | W      | Five low clues, then a win with the slower-round message.          |
| 3     | `[M`     | M      | A high clue for `[`, then a win with 15 bells.                     |

`INPUT $A` takes one key at a time. Values outside A–Z count as guesses and
receive the corresponding numeric clue. After each win, the program prints
`LET'S PLAY AGAIN.....` and jumps back to line 310 to draw the next letter.
The recorder stops at the fourth round’s prompt using SIMH’s Ctrl-E command.
It verifies the complete opening and all round responses before writing the capture.
The two transcripts differ only in the win text from lines 500 and 508.
They retain the bell characters and omit keystroke echo and emulator output.

## Reproduction

Use Python 3.9 or newer with `pexpect` and the PDP-8 simulator built from
[SIMH commit `698dc8a1`](https://github.com/simh/simh/commit/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6).
Obtain the [archived tape](https://www.pdp8online.com/ftp/images/os8/edu30.tu56)
with SHA-256 `281c9c5f125996d3496c7118e4601e20c7f29320e4abc7626d26de01502a081a`.
Each run boots a private writable copy because the BASIC compiler uses tape
scratch blocks. The recorder sets 7-bit input and space parity, so `A` is
read as 65. The default mark parity would give 193. The debugger sets the
clock word at octal `07471` to `2304` during the listing’s `RANDOMIZE` to make
the draws reproducible. These settings require no changes to either listing.

Run from the repository root in Bash or Zsh. On macOS the capture was run with
`/usr/bin/sandbox-exec -p '(version 1)(allow default)(deny network*)'` before
the Python command.

```sh
letter_replay_dir=$(mktemp -d "${TMPDIR:-/tmp}/letter-edusystem30.XXXXXX") &&
  python3 scripts/research/capture-edusystem30-letter.py \
    --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
    --output "$letter_replay_dir/reference.json" &&
  diff -u docs/letter-edusystem30-rounds-reference.json "$letter_replay_dir/reference.json"
```
