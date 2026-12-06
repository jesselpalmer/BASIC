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

## Record formatting and input fields

The additional channel 1 probes wrote and reopened their own test files. They
compared `INPUT #` fields with `INPUT LINE #` strings to distinguish output
spacing from input parsing.

| Probe                           | Observation                                                                                                                                                                                                                                                                                                                                       |
| ------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `SEMROW` and `ADJROW`           | Two string literals joined without a separator or with a semicolon read back as one string. A trailing semicolon joined text from two `PRINT #` statements into one record.                                                                                                                                                                       |
| `TRLCOM` and `LINROW`           | A trailing comma kept the next `PRINT #` on the same record and inserted 13 spaces between `A` and `B`. `INPUT LINE #` returned that record with CR LF. It also preserved all 17 data characters and CR LF from `PRINT #1%,2%,3%`, including the leading and trailing spaces, and preserved a comma and outer spaces in a separate string record. |
| `MIXROW`, `QTROW`, and `EMPTYF` | A comma-delimited record yielded a signed integer, a string, and a fraction. The input discarded a leading space before the string but kept its trailing space. Quotes protected a comma within a string and were omitted from the value. Adjacent delimiters and leading or trailing delimiters produced empty string fields.                    |
| `SPREAD`                        | A single-target `INPUT #` on `ALPHA,BETA` returned `ALPHA`. The next statement read `GAMMA` from the following record. A third statement trapped `ERR=11`, `ERL=110`.                                                                                                                                                                             |
| `NEWROW` and `BADROW`           | Too few fields trapped `ERR=59`, `ERL=80`. A nonnumeric field trapped `ERR=52`, `ERL=80`. In each case the first target was already changed, the second kept its prior value, and the next `INPUT #` after `RESUME` read the following record.                                                                                                    |
| `MIXCZ` and `ENDSEM`            | An `INPUT #` on a first record containing `AB` then Control-Z then `CD` trapped `ERR=11`, `ERL=70`. Closing a file after writing only `"A";` left no readable record for the tested `INPUT #`, which trapped `ERR=11`, `ERL=60`.                                                                                                                  |
| `REWRIT`                        | Reopening a previously closed file for output and writing one new record replaced its two old records. Reading got `REPLACEMENT`, then trapped `ERR=11`, `ERL=120`.                                                                                                                                                                               |

The terminal transcript shows logical records and their input-visible text.
On-disk block layout, channel limits, and error recovery beyond the captured
sequences remain open.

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
