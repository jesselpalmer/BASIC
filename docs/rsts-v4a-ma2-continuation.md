# Terminal LINE FEED continuation on RSTS V4A-12 MA2

Synthetic probes on `RSTS V4A-12 V4A12MA2` checked terminal entry,
`LIST` and two successive `RUN`s. `LIST` emitted LF CR (`0A 0D`) at
each continued row break and CR LF (`0D 0A`) at each numbered-line
ending. [Exact terminal input and output](rsts-v4a-ma2-continuation-reference.json)

| Probe                                                | Observation                                                                                                                                                                          |
| ---------------------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `BALADJ` and `OPNADJ`                                | After `20 PRINT "LEFT-"` or `20 PRINT "LEFT-`, LINE FEED continued the PRINT onto `A$ "-RIGHT"`. Both spellings listed as entered and printed `LEFT-MIDDLE-RIGHT`.                   |
| `BALCOL`                                             | LINE FEED after `10 PRINT "ONE"` kept `: PRINT "TWO"` on line 10. RUN printed `ONE`, `TWO` and `THREE` on separate lines.                                                            |
| `OPENON`                                             | LINE FEED after `10 PRINT "HEAD` ended the open literal and kept `:ON 2 GOTO 30,40` on line 10. The dispatch selected line 40 and RUN printed `HEAD` and `SECOND` on separate lines. |
| `RETROW`                                             | RETURN after `10 PRINT "ONE"` made the unnumbered `: PRINT "TWO"` produce `ILLEGAL VERB` at entry. LIST omitted the row and RUN printed `ONE` and `THREE` on separate lines.         |
| `SPANN`                                              | LINE FEED after `10 PRINT "ALPHA` followed by `BETA"` and RETURN produced `SYNTAX ERROR at line 10`. LIST prefixed line 10 with `?` and RUN reported `ILLEGAL STATEMENT at line 10`. |
| `IFFALS`                                             | A false numbered IF skipped the colon successor on the continued row. RUN reached the next label and printed `NEXT`.                                                                 |
| `ONRETN`                                             | A continued ON GOSUB returned to the same label's next statement. RUN printed `HEAD`, `SUB` and `TAIL`.                                                                              |
| `NUMROW`                                             | `20 PRINT "NOTLABEL"` after LINE FEED was parsed under label 10 and produced a syntax error.                                                                                         |
| `TWOROW`                                             | Two continued rows added an adjacent PRINT item and a colon successor. RUN printed `HEADTAIL` and `LAST`.                                                                            |
| `REMON`                                              | REM consumed the continued row, including its apparent PRINT statement. RUN printed only `NEXT`.                                                                                     |
| `COMAOP`                                             | An open PRINT item after a comma ended at LINE FEED. The quoted item on the next row printed immediately after it.                                                                   |
| `STRCOM` and `STRNXT`                                | An open PRINT item after a comma ends at RETURN. The comma and opening quote may share a row or be separated by a continuation. RUN prints both items in separate zones.             |
| `COMBLK`                                             | An open comma-separated PRINT item ended at LINE FEED, then RETURN ended the numbered line on the empty continued row. RUN printed `A` and `B` in separate print zones.              |
| `BLANK` and `BEND`                                   | Two LF CR pairs preserve an empty continued row, including before a numbered-line CR LF.                                                                                             |
| `OPNSUC` and `OPNEND`                                | An open adjacent PRINT item closes at the LF CR continuation or the ordinary CR LF ending.                                                                                           |
| `OPNSAM`, `OPNNUM`, `OPNFUN`, `OPNVAR`, and `OPNRND` | The archive also accepts an open adjacent PRINT item on the same row after a string, number, parenthesized call, variable, or bare RND.                                              |
| `ASGN` and `ASGBLN`                                  | An implicit scalar assignment can put `=` one or two continued rows after its variable name.                                                                                         |
| `ARRYOK`, `IMPLPA`, and `LETARY`                     | An array assignment may continue after `(`. Splitting the target name from `(` produces an illegal expression, with or without `LET`.                                                |
| `ARYEX` and `READPA`                                 | Continuing between the array name and its opening `(` in PRINT or READ also produces an illegal expression.                                                                          |
| `DIMPA` and `DIMOK`                                  | DIM rejects LINE FEED between the array name and its opening `(`. LINE FEED after `(` preserves the declaration and the sample prints `YES`.                                         |
| `SPLITN`, `SPLITK`, and `SPLITO`                     | LINE FEED between the digits of a number, the parts of `GO TO`, or the characters of `<=` does not join the spelling.                                                                |
| `DATASP`                                             | A continued unquoted DATA field combined `HELLO` and `WORLD` as `HELLOWORLD`.                                                                                                        |

The selected interpreter imports exact LIST bodies under the
`basic-plus-v4a12-ma2` dialect. LF CR advances the physical source position
within the current numbered line. Consecutive pairs can represent empty rows.
A run of pairs followed immediately by LF is read as ordinary LF followed by
blank CRLF rows. The ordinary grammar handles the continued PRINT items, colon
successors and branches. REM consumes the rest of that numbered line, including
continued rows. Continued DATA remains outside the selected profile. Numbered
terminal edits retain LF CR within unchanged lines. The playground displays
each continued row once and retains the marker outside the edited text.
Its recent Undo and Redo history also restores the exact markers for reverted
edits.

The balanced adjacent PRINT case models the item boundary at label 2050
in the ANIMAL scan. The original continuation bytes behind the printed
break remain unknown. A normalized LF or CRLF retains its ordinary
numbered-line meaning.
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
