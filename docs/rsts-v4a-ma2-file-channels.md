# Sequential files and channels on archived RSTS V4A-12 MA2

Authored BASIC-PLUS programs exercised sequential disk files and channel 1 on
`RSTS V4A-12 V4A12MA2`. The reference records exact key sequences, source-entry
responses, LIST bodies and two RUN bodies per probe. All programmed lines
entered without inline diagnostics. The two RUN bodies matched for each probe.
The probes use synthetic data in a private guest disk. [Terminal reference](rsts-v4a-ma2-file-channels-reference.json) ·
[V4A build](rsts-v4a-build.md) · [Issue #128][issue]

## Recorded behavior

| Probe                 | Observation                                                                                                                                                                                                                                                                                                      |
| --------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WRITE` and `READ`    | `OPEN … FOR OUTPUT AS FILE 1%`, three separate `PRINT #1%,…` operations and `CLOSE 1%` wrote records for an integer and two strings. `OPEN … FOR INPUT AS FILE 1%` with three `INPUT #1%,…` operations retrieved `2`, `RED` and `BLUE` in order. `WRITE` also printed `CHR$(26%)` to the file before closing it. |
| `EOF`                 | After reading the three records from `WRITE`, the next `INPUT #1,…` transferred to the installed handler with `ERR=11`, `ERL=60`. This probe also used unsuffixed `1` in `OPEN` and `CLOSE`.                                                                                                                     |
| `UNMARK`              | A separate file written and closed without `CHR$(26%)` returned `RED` and `BLUE` on successive reads. The third read transferred to the handler with `ERR=11`, `ERL=110`.                                                                                                                                        |
| `MIDCZ`               | A writer issued `PRINT #1%,CHR$(26%)` between `RED` and `BLUE`. The reader printed `RED`. Its next input transferred to the handler with `ERR=11`, `ERL=100`. The later `BLUE` was absent from the read output.                                                                                                  |
| `MISS`                | Opening a missing input file via a string variable transferred to the handler with `ERR=5`, `ERL=30`.                                                                                                                                                                                                            |
| `RETRY` and `DOLR`    | After a missing open raised `ERR=5` at line 30, the handler changed the filename and used `RESUME 30`. The same `OPEN` succeeded, and `INPUT` retrieved data written by `WRITE`. The retry worked with the plain name and with `$QA1.DAT` in the captured startup context.                                       |
| `FALLBK`              | Opening an absent file and retrying with a `$` prefix each raised `ERR=5` at line 30. The second handler invocation resumed to the fallback line, which printed `FALLBACK`.                                                                                                                                      |
| `UNOPEN` and `CLOSED` | Input on channel 1 before opening it raised `ERR=9`, `ERL=20`. Input after explicitly closing it raised `ERR=9`, `ERL=40`.                                                                                                                                                                                       |

The observed EOF path works both after `CLOSE` without an explicit marker and
when reading encounters the authored Control-Z record. The `$` results describe
the files available in the captured boot context. Account search rules and
file permissions require separate evidence. The supported profile still needs a
file/channel runtime contract. The printed ANIMAL program's full save, reload,
and fallback behavior remains open. [ANIMAL source review](animal-source-review.md#execution-evidence-still-required)

## Replay

Use Python 3 with `pexpect` 4.9.0 and the pinned SIMH revision. Use the exact
raw pre-REFRESH RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[V4A build](rsts-v4a-build.md) ·
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-file-channels.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw.dsk
```

The runner checks the disk hash, writes a private copy, and boots the isolated
simulator with Ethernet devices disabled. It executes the probes in fixture
order on that copy so the probes following `WRITE` can open its data file. It
compares entry responses, LIST and both RUN bodies with terminal carriage
returns, line feeds and spaces intact. The source disk is opened read-only.

[issue]: https://github.com/jesselpalmer/BASIC/issues/128
