# String slices on RSTS V4A-12 MA2 and V04B-17

Nine authored BASIC-PLUS programs produced identical entry diagnostics,
`LIST` text and `RUN` output on `RSTS V4A-12 V4A12MA2` and
`RSTS V04B-17 RSTSV4B`. Each installation was captured independently.
[Probe source and terminal output](rsts-string-slices-reference.json)

## October 1972 BASIC-PLUS manual

Table 5-3 on printed page 5-13 (one-based PDF page 79) gives the spellings
`LEFT(A$,N%)`, `RIGHT(A$,N%)` and `MID(A$,N1%,N2%)`. For a string containing
the alphabet, its examples take the first 7 characters, start at position
20 and read through the end, and take 5 characters starting at position 15,
respectively. The results are `ABCDEFG`, `TUVWXYZ` and `OPQRS`. The inspected
scan has SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
[Table 5-3][manual]

## Terminal observations

With `A$="ABCDE"`, both revisions print `AB` for `LEFT(A$,2%)`, `BCDE` for
`RIGHT(A$,2%)`, and `BC` for `MID(A$,2%,2%)`. Position 1 gives the full
string with `RIGHT` and `A` with `MID(A$,1%,1%)`.

Replacing each function name with `LEFT$`, `RIGHT$` or `MID$` in an otherwise
identical call produces `ILLEGAL SYMBOL at line 20` at entry. The monitor
retains the line with a leading `?` in `LIST`. `RUN` reports
`ILLEGAL STATEMENT at line 20` and skips the following `PRINT`.

| Function on `"ABCDE"` | Arguments in capture order                  | Results in capture order                    |
| --------------------- | ------------------------------------------- | ------------------------------------------- |
| `LEFT`                | `0%`, `-1%`, `6%`, `2.9`                    | `""`, `""`, `"ABCDE"`, `"AB"`               |
| `RIGHT`               | `0%`, `-1%`, `5%`, `6%`, `2.9`              | `"ABCDE"`, `"ABCDE"`, `"E"`, `""`, `"BCDE"` |
| `MID`                 | `(0%,2%)`, `(-1%,2%)`, `(6%,2%)`, `(2%,0%)` | `"AB"`, `"AB"`, `""`, `""`                  |
| `MID` (continued)     | `(2%,-1%)`, `(4%,5%)`, `(2.9,2.9)`          | `""`, `"DE"`, `"BC"`                        |

All three edge programs reach a trailing `PRINT "AFTER"`. The tested calls
on an empty source each return an empty string. With `A$="AB "`,
`LEFT(A$,3%)` returns `"AB "`. The tested `RIGHT(A$,2%)` and
`MID(A$,2%,2%)` both return `"B "`.

These results cover the supplied strings and indices. Signed word conversion
limits, evaluation order, error-handler transfers, and broader byte-string
coverage require separate evidence. The captures use synthetic programs and
leave ANIMAL execution and its channel I/O open.
[ANIMAL source review](animal-source-review.md) ·
[Internal string contract](string-conformance.md)

## Reproduce the captures

Use Python with `pexpect` 4.9.0 and a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6` that reports `no Ethernet`.
The pinned SIMH source archive SHA-256 is
`5f4ef171c1d5e9458b9eb5c7fbccbc872f615663a2c140c1aa499cdff798db8f`.
[SIMH source archive][simh] · [Local build command](rsts-v4b-matrix.md#reproduce)

The archived V04B-17 RK05 disk has SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`.
The V4A-12 MA2 raw pre-REFRESH RK05 disk has SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
The reconstruction's eight generated DOS payloads, MA2 input payload and two
reconstructed absolute-loader images matched the build record. The V4A capture uses the
documented manual clock enable and initial BASIC prompt after the missing INIT
messages. Exact replay requires the retained V4A raw disk with the digest
above. A new reconstruction may yield a different raw disk digest.
[Archived V04B disk][disk] · [V4A build procedure](rsts-v4a-build.md) ·
[V4A build record](rsts-v4a-build.json)

```sh
python3 scripts/research/capture-rsts-string-slices.py \
  --system v4a --simulator /path/to/pdp11 --disk /path/to/raw.dsk
python3 scripts/research/capture-rsts-string-slices.py \
  --system v4b --simulator /path/to/pdp11 --disk /path/to/RSTS11v4B.DSK
```

The runner checks each disk's size and digest, then boots a private copy with
isolated SIMH startup settings and guest Ethernet devices disabled. It checks
the simulator revision, the no-Ethernet build marker and the system boot
identity. It compares `LIST` with submitted source, including the monitor's
`?` prefix for the rejected lines. The default mode checks entry diagnostics,
`LIST` and `RUN` against the shared reference. The `--output` option writes a
fresh observation for one system to a new path. The capture omits monitor
titles, prompts and separators, converts CRLF to LF, and preserves terminal
spacing.

[manual]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=79
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
