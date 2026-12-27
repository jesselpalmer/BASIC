# 23MTCH on archived EDUSYSTEM-30

The exact [pinned listing](../scripts/package/fixtures/classic/23mtch.bas)
runs on `EDU30.SV` from the archived OS/8
[DECtape](https://www.pdp8online.com/ftp/images/os8/edu30.tu56) and completes
both rounds from the printed sample. The interpreter identifies itself as
`EDUSYSTEM-30`. The [March 1975 source review](classic-source-review.md#march-1975-listing-and-edusystem-30-reference-run)
identifies the listing and printed sample on page 227. The
[reviewed March 1975 fixture](../scripts/package/fixtures/classic/23mtch-mar75-text.bas)
was run separately on the same archived build.

| Sample round | Player inputs         | Computer moves  | Counts after computer moves | Result                                             |
| ------------ | --------------------- | --------------- | --------------------------- | -------------------------------------------------- |
| First        | `3, 1, 2, 1, 1, 0, 1` | `3, 3, 2, 3, 3` | `17, 13, 9, 5, 1`           | `0` retries at one match. Taking that match loses. |
| Replay       | `2, 3, 3, 2, 1, 1`    | `1, 1, 2, 3, 3` | `20, 16, 11, 6, 2`          | The player leaves one match and wins.              |

Both listings reset the board to 23 after each result. The first round uses
no random draws. The replay moves match the first five choices calculated
from the archived [`RND(0)` sequence](edusystem30-reference.json). Entering
`2` at the opening of the third round uses the sixth draw. The computer takes
`2`, leaving 19. A fresh `RUN` starts the sequence again, so the same opening
`2` produces a computer move of `1`, leaving 20.

The game output differs at the six labels identified in the source review.
The pinned introduction retains its spaces at 110, 115 and 120, and the
loss message at 420 has two exclamation marks. The pinned prompt puts the
INPUT question mark on a new line in all 15 prompts because line 220 omits the
semicolon. In all 11 computer turns, line 380's missing semicolon puts the
next count on a new line. The reviewed fixture joins both pairs and prints
three exclamation marks in the loss message.

The [capture](23mtch-edusystem30-reference.json) records both fixture hashes,
the transcripts and the fresh-run observations. Joining each transcript array
with LF recovers the normalized text through the last INPUT question mark.
The capture removes carriage returns and NULs, preserves the banner,
form-feed and spacing, and includes the verified input echoes. The reviewed
transcript SHA-256 matches the earlier capture of the same fixture.

## Reproduce

From the repository root, use Python 3 with assertions enabled and `pexpect`
(`python3 -m pip install pexpect==4.9.0` in an active virtual environment).
Build `BIN/pdp8` at SIMH commit `698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`
and download the archived `edu30.tu56` tape linked above. The script checks the
source and tape hashes and verifies each disposable writable tape copy before
boot. [Pinned PDP-8 build instructions](edusystem50-tss8-reference.md#replay)

```sh
(
  scratch=$(mktemp -d "${TMPDIR:-/tmp}/23mtch.XXXXXX") || exit 1
  trap 'rm -rf "$scratch"' EXIT
  python3 scripts/research/capture-edusystem30.py --matches \
    --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56 \
    --output "$scratch/captured.json" &&
    python3 -m json.tool --sort-keys \
      docs/23mtch-edusystem30-reference.json "$scratch/expected.json" &&
    python3 -m json.tool --sort-keys "$scratch/captured.json" "$scratch/actual.json" &&
    diff -u "$scratch/expected.json" "$scratch/actual.json"
)
```

This run covers the two printed rounds, a third-round opening and a fresh
start. [Issue #129](https://github.com/jesselpalmer/BASIC/issues/129) tracks
independent and user acceptance.
