# NUMBER on EDUSYSTEM-30

The [March 1975 printing, page 162](https://www.bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=162)
labels the listing **NUMBER EDUSYSTEM 30**. The pinned [transcription](../scripts/package/fixtures/classic/number.bas)
has 36 physical lines and SHA-256
`ac9327a25a1dde2c233dba8a09711ce1af537f93d362cc01fb8842d313d0e5e6`.
The [reviewed fixture](../scripts/package/fixtures/classic/number-mar75-text.bas)
restores one space in the title on line 1 and one trailing space inside the quoted
text on line 7. Its SHA-256 is
`131e582b14e81b35861f6ef0fc69e6977bd1ac4da24640098dcca248bb576ab2`.

## Pinned and reviewed play on archived EDU30.SV

The unmodified pin and the reviewed text each completed both games in the
EDUSYSTEM-30 interpreter on the [archived OS/8 DECtape][tape]. For each source
edition the capture starts a fresh interpreter, enters every source line and
issues a new RUN per game. The [pinned result](number-edusystem30-pinned-reference.json)
and [reviewed result](number-edusystem30-reference.json) record identical scores
and winning totals with distinct source and transcript hashes. The capture
also checks the title spacing expected for each edition.

| Path              | Observed result                                                                                                                                                                                                     |
| ----------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Printed sample    | Eight guesses of 3 then nine of 2 reproduce every printed score, three jackpots and a 716-point win.                                                                                                                |
| Supplemental game | A guess of 1 halves 101 to 50.5. A guess of 6 advances the random stream and repeats the prompt without printing a score. The next guess doubles 50.5 back to 101. Four jackpots take this game to a 912-point win. |

Each transcript ends at the final END. The capture excludes terminal echo,
the OS/8 banner and the terminal newline before READY. The halving branch uses
the literal `.5`. The project’s library, CLI/editor and browser evidence uses
the reviewed text. The raw result establishes the two stock interpreter paths
on the named dialect. The exact executable revision of the book session is unknown.

To reproduce from the repository root, use Python 3 with assertions enabled,
`pexpect` installed (`python3 -m pip install pexpect` in an active virtual
environment), and `jq`.
Download [`edu30.tu56` from PDP-8 Online][tape]. The capture validates its
SHA-256, recorded in both reference files. Follow the [PDP-8 build instructions](edusystem50-tss8-reference.md#replay)
to build `BIN/pdp8` from SIMH commit `698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`.

```sh
number_replay_dir=$(mktemp -d) &&
python3 scripts/research/capture-edusystem30-number.py \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
  --source pinned --output "$number_replay_dir/replay.json" &&
jq -S . docs/number-edusystem30-pinned-reference.json > "$number_replay_dir/expected.json" &&
jq -S . "$number_replay_dir/replay.json" > "$number_replay_dir/captured.json" &&
diff -u "$number_replay_dir/expected.json" "$number_replay_dir/captured.json"
```

Use `--source reviewed` and compare with the reviewed reference to reproduce
that edition.

[tape]: https://www.pdp8online.com/ftp/images/os8/edu30.tu56
