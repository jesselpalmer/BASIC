# SYNONM source review

The March 1975 description and listing, pages [212–213][book], credit Walt
Koetke of Lexington High School, Massachusetts. The listing explicitly identifies
Dave Ahl's conversion to RSTS/E BASIC-PLUS. The author's earlier interpreter
and the printed sample's random sequence remain unverified.

The [pinned fixture](../scripts/package/fixtures/classic/synonm.bas) preserves
upstream bytes. The [reviewed listing](../scripts/package/fixtures/classic/synonm-mar75-text.bas)
restores the period after MEANING at 110 and the comma after SYNONYM at 140.
The word sets, random draws, HELP table and responses retain the printed source.

The [earlier adaptation](../scripts/package/fixtures/classic/synonm-ma2.bas)
expands the assignment modifier at 232 into an ordinary FOR/assignment/NEXT
at 231–233 and uses END at 420. The public example uses the reviewed listing
with its original [assignment FOR form](selected-ma2-loops.md#for-modifiers)
and program STOP.

The [October 1972 BASIC-PLUS manual, §3.9][stop-manual] describes a halt
at STOP with a monitor message and optional continuation. The archived
SYNONM comparison excludes that monitor message from program output. In the
selected profile, numbered STOP halts at the actual statement location
with no error or host output. Fresh RUN starts from the beginning. The
historical monitor and its CONT command remain outside the selected profile.

## Exact pinned play on archived RSTS/E

The [recorded pinned session](synonm-pinned-rsts-session.json) enters and lists
every line of `synonm.bas` on RSTS/E V04B-17 BASIC-PLUS with `RANDOMIZE`
intact. After one wrong answer and two HELP requests, it finishes ten
distinct word sets and reaches the historical `STOP at line 420` and Ready.
Two independent RUNs tested different sequences and both finished. The
listed archive build establishes a complete run on the BASIC-PLUS dialect
of the published RSTS/E conversion. The version used for the book
sample remains unknown.

Use Python 3 with `pexpect`, the pinned SIMH PDP-11 revision and the
[V04B-17 disk](nicoma-source-review.md#archived-rsts-v04b-17-replay).
The command checks the source and disk image, then verifies the full opening,
the retry, two distinct hints from the first word's DATA group, and a praise
response for each of ten distinct word sets. It verifies the exact completion
message and STOP notice followed by Ready. The JSON output includes the final
praise, completion message and STOP notice. It omits the checked Ready prompt.
The recorded word order and praise can vary with the archive clock.

```sh
replay_dir=$(mktemp -d) &&
  python3 scripts/research/capture-synonm-rsts.py --pinned-v4b \
    --simulator /path/to/simh/BIN/pdp11 --v4b-disk /path/to/RSTS11v4B.DSK \
    --output "$replay_dir/synonm-pinned-rsts-session.json"
```

## Complete archived drill with reviewed and adapted text

The [reference](synonm-rsts-reference.json) compares the reviewed and adapted
listings on reconstructed RSTS V4A-12 MA2 and archived V04B-17. All four runs
match through the ten-word completion. RANDOMIZE is omitted only during
archive capture to use the stock initial stream; the public fixture retains it,
and acceptance supplies a zero entropy word.

The session submits an incorrect answer and requests two different HELP hints
before answering correctly. It then answers all ten randomly selected word
sets, without repeating a set. The complete output includes the selected
praise and the final SYNONYM DRILL COMPLETED message. Fresh RUN clears the
used-word table, DATA cursor and string arrays and repeats the archived drill.
This establishes the behavior of the reviewed listing in the selected profile.
Full 1.0 acceptance for the pinned listing remains open.

## Play SYNONM

Choose **SYNONM · BASIC-PLUS reviewed source** in the [playground][playground].
Type an uppercase synonym or HELP. Complete ten questions to finish the drill.
The library, installed CLI/editor and browser verify the archived session on
fresh runs. The editor saves, reloads and saves the portable document again to
verify its exact source and dialect. The browser also verifies the saved
document on reload and exports the same source and dialect.

```sh
python3 scripts/research/capture-synonm-rsts.py \
  --simulator /path/to/simh/BIN/pdp11 --v4a-disk /path/to/raw-v4a.dsk \
  --v4b-disk /path/to/RSTS11v4B.DSK --output /tmp/synonm-rsts-reference.json
```

[book]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=212
[playground]: https://basic-playground-rho.vercel.app/
[stop-manual]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf
