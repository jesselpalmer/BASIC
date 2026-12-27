# Pinned TRAP playthrough on EDUSYSTEM-30

The [March 1975 listing and sample][scan] identify EDUSYSTEM 30. The
[source review](classic-source-review.md#trap) records the differences in
punctuation, string spacing and the year in a remark. This capture loads
the [pinned source](../scripts/package/fixtures/classic/trap.bas), including
its distinct punctuation, on EDU30.SV from the [archived OS/8 DECtape][tape].

The [capture record](trap-edusystem30-pinned-reference.json) identifies the
exact source, tape and SIMH revision. It verifies three complete rounds
in one RUN. The first round retries the invalid second field, accepts
reversed bounds, gives both directional clues and wins at 23. Six misses
end the second round and reveal 27. The third round wins at 37 on its first
guess. Automatic replay uses the continuing random sequence. After the
fourth round's opening prompt, the harness interrupts the repeating game
and waits for READY.

The output digest removes input echo, the run banner and terminal framing.
The same round outcomes were observed with the separately
[reviewed text](trap-edusystem30-reference.json), which retains its own
source and output hashes. The book's exact interpreter revision remains unknown.

Use Python 3 with `pexpect`, jq and the
[pinned SIMH PDP-8 build](classic-source-review.md#march-1975-listing-and-edusystem-30-reference-run).

```sh
capture_dir=$(mktemp -d "${TMPDIR:-/tmp}/trap-edusystem30.XXXXXX") &&
  python3 scripts/research/capture-edusystem30-trap-pinned.py \
    --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
    --output "$capture_dir/reference.json" &&
  jq -S . docs/trap-edusystem30-pinned-reference.json > "$capture_dir/expected.json" &&
  jq -S . "$capture_dir/reference.json" > "$capture_dir/captured.json" &&
  diff -u "$capture_dir/expected.json" "$capture_dir/captured.json"
```

[scan]: https://bitsavers.trailing-edge.com/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=224
[tape]: https://www.pdp8online.com/ftp/images/os8/edu30.tu56
