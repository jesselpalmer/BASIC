# Pinned MATHD playthrough on EDUSYSTEM-30

The [March 1975 listing][scan] names EDUSYSTEM 30 and credits Jim Gerrish.
The [source review](classic-source-review.md#mathd) records the differences
in two remarks and the printed bottom edge of a die. The
[pinned listing](../scripts/package/fixtures/classic/mathd.bas) retains
those bytes. The [archived capture](mathd-edusystem30-pinned-reference.json)
identifies that source, the [OS/8 DECtape][tape] containing EDU30.SV and
the pinned SIMH PDP-8 build.

The capture sets the clock word at each `RANDOMIZE` for a repeatable
sequence. The dice roll 1 and 6, 2 and 5, and 3 and 4. A correct answer
finishes the first round. The second round gives one retry and accepts
the corrected sum. Two wrong answers in the third round reveal 7. The
fourth round rolls 1 and 2 and prompts before the harness interrupts and
waits for READY. The distinct [reviewed text capture](mathd-edusystem30-reference.json)
records the same outcomes and the printed five-dash die edge.

Use Python 3 with `pexpect`, jq and the
[pinned SIMH PDP-8 build](classic-source-review.md#march-1975-listing-and-edusystem-30-reference-run).
The capture preserves the terminal output in its transcript digest after
removing simulator framing. The book's exact interpreter revision remains unknown.

```sh
replay_dir=$(mktemp -d) &&
  python3 scripts/research/capture-edusystem30-mathd-pinned.py \
    --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
    --output "$replay_dir/captured.json" &&
  jq -S . "$replay_dir/captured.json" > "$replay_dir/actual.json" &&
  jq -S . docs/mathd-edusystem30-pinned-reference.json > "$replay_dir/expected.json" &&
  diff -u "$replay_dir/expected.json" "$replay_dir/actual.json"
```

[scan]: https://www.bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=152
[tape]: https://www.pdp8online.com/ftp/images/os8/edu30.tu56
