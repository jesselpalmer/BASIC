# Terminal LINE FEED continuation on RSTS V4A-12 MA2

Six synthetic probes on `RSTS V4A-12 V4A12MA2` checked terminal entry,
`LIST` and two successive `RUN`s. `LIST` emitted LF CR (`0A 0D`) at
each continued row break and CR LF (`0D 0A`) at each numbered-line
ending. [Exact terminal input and output](rsts-v4a-ma2-continuation-reference.json)

| Probe                 | Observation                                                                                                                                                                          |
| --------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BALADJ` and `OPNADJ` | After `20 PRINT "LEFT-"` or `20 PRINT "LEFT-`, LINE FEED continued the PRINT onto `A$ "-RIGHT"`. Both spellings listed as entered and printed `LEFT-MIDDLE-RIGHT`.                   |
| `BALCOL`              | LINE FEED after `10 PRINT "ONE"` kept `: PRINT "TWO"` on line 10. RUN printed `ONE`, `TWO` and `THREE` on separate lines.                                                            |
| `OPENON`              | LINE FEED after `10 PRINT "HEAD` ended the open literal and kept `:ON 2 GOTO 30,40` on line 10. The dispatch selected line 40 and RUN printed `HEAD` and `SECOND` on separate lines. |
| `RETROW`              | RETURN after `10 PRINT "ONE"` made the unnumbered `: PRINT "TWO"` produce `ILLEGAL VERB` at entry. LIST omitted the row and RUN printed `ONE` and `THREE` on separate lines.         |
| `SPANN`               | LINE FEED after `10 PRINT "ALPHA` followed by `BETA"` and RETURN produced `SYNTAX ERROR at line 10`. LIST prefixed line 10 with `?` and RUN reported `ILLEGAL STATEMENT at line 10`. |

The balanced adjacent PRINT case models the item boundary at label 2050
in the ANIMAL scan. The original continuation bytes behind the printed
break remain unknown. Source-file import, interpretation of normalized
transcription breaks, and whole-game execution require separate evidence.
[ANIMAL source review](animal-source-review.md) ·
[V04B-17 terminal probes](rsts-v4b-literal-lines.md) ·
[V4A-12 quote probes at RETURN](rsts-v4a-ma2-quotes.md)

## Reproduce the probes

Use Python with `pexpect`, the pinned PDP-11 SIMH build, and the raw disk
from the V4A-12 quote replay. The exact disk and simulator revision are
recorded in the continuation reference. A fresh reconstruction may have a
different raw disk digest. [Build and replay provenance](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-continuation.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw.dsk
```

The runner checks the media hash and uses the quote replay's verified boot
on a private disk copy. The reference records RETURN as `\r` and LINE
FEED as `\n` in `keys`. Entry responses preserve the monitor text after
the indicated row, counted from one. The LIST and RUN bodies retain
carriage returns, line feeds and spaces after stripping the dated monitor
header and final prompt separator.
