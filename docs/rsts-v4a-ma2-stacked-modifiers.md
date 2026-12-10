# Stacked statement modifiers on archived RSTS V4A-12 MA2

Twelve synthetic programs exercised pairs of trailing modifiers on numbered,
top-level statements in `RSTS V4A-12 V4A12MA2`. The archive accepted ordinary
`PRINT` with `IF` or `UNLESS` and `FOR … TO … STEP …` in either order. It also
accepted `LET` with `IF` and `FOR … TO … STEP …` in either order. Each probe
records the submitted keys, any source-entry diagnostics, the exact
LIST body, and two successive RUN bodies.
[Terminal reference](rsts-v4a-ma2-stacked-modifiers-reference.json) ·
[V4A build](rsts-v4a-build.md) · [Loop compatibility #126][issue]

## Accepted pairs

In the tested pairs, the rightmost modifier controls the statement and the
modifier to its left. Section 8.7.6 of the October 1972 BASIC-PLUS manual
describes processing modifiers from right to left.
[BASIC-PLUS Language Manual, §8.7.6][manual]

The six programs below seed `I=8` and use `FOR I=1 TO 3 STEP 1`. The IF
condition is `I<>2` and the UNLESS condition is `I=2`. The LET programs start
with `A=0` and run `LET A=A+I` in the body.

| Probe    | Modifier order | Body and successors                                                                                   |
| -------- | -------------- | ----------------------------------------------------------------------------------------------------- |
| `PRIFOR` | IF, FOR        | PRINT emits 1 and 3. The next numbered line runs once with `I=3`.                                     |
| `PRFORI` | FOR, IF        | PRINT emits 1, 2 and 3. The colon successor and next numbered line each run once with `I=3`.          |
| `PRUNFR` | UNLESS, FOR    | PRINT emits 1 and 3. The colon successor and next numbered line each run once with `I=3`.             |
| `PRFRUN` | FOR, UNLESS    | PRINT emits 1, 2 and 3. The next numbered line runs once with `I=3`.                                  |
| `LTIFOR` | IF, FOR        | LET accumulates `A=4`. The colon successor and next numbered line each run once with `A=4` and `I=3`. |
| `LTFORI` | FOR, IF        | LET accumulates `A=6`. The next numbered line runs once with `A=6` and `I=3`.                         |

## Evaluation and skipped work

In the function probes, each call appends its argument to a string trace and
returns the argument. Digits 1 or 4 mark the FOR start, 2 the limit, 3 the STEP
expression, 5 the condition, and 6 the PRINT item.

| Probe    | Archived observation                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `ORDINF` | With IF followed by FOR, trace `1235656` shows one evaluation of start, limit and step, then one guard and one PRINT item per iteration.                                                                      |
| `ORDOUT` | With FOR followed by a true IF, trace `512366` shows one guard evaluation before the loop expressions, then two PRINT items. A skipping outer UNLESS produces trace `5` and leaves the seeded `I=8`.          |
| `EMPTRY` | In an empty ascending range from 4 to 2, both orders assign `I=4` and reach the next line. IF followed by FOR produces `423`. FOR followed by a true IF produces `5423`. Both traces stop before the body.    |
| `LETSTP` | With the false outer `IF 0% AND 1%`, the colon successor prints `A(1)=7` and `I=8`. With the false inner `IF 0%`, it prints `A(1)=7` and `I=3`. Both guards skip the assignment with out-of-range subscripts. |

## Rejected forms

`BADIF` and `BADREV` use bare `IF 1` in opposite orders. Both report
`ILLEGAL CONDITIONAL CLAUSE at line 20` on entry. LIST marks line 20 with
`?`. RUN prints `BEFORE` and stops at that row with
`ILLEGAL STATEMENT at line 20`. This tests the same operand kind rejected
by the earlier single-IF probes.
[V4A logical-condition evidence](rsts-v4a-ma2-logical.md#operand-kinds-and-statement-positions)

## Selected MA2 profile

The selected runtime accepts one IF or UNLESS on either side of FOR on
top-level ordinary PRINT and one IF on either side of FOR on a top-level
assignment. It reproduces both RUNs for PRIFOR, PRFORI, PRUNFR, PRFRUN, LTIFOR,
LTFORI, and LETSTP.

Supplementary V4A probes ORDNUM and EMPNUM use a numeric global inside the same
block DEF to trace evaluation. ORDNUM records the digits 1235656, printed in
two fields to preserve their precision. EMPNUM records 423 and leaves I at 4.
The selected runtime reproduces both RUNs for those probes. ORDINF's string
global assignment inside block DEF is outside the selected function grammar.

The numeric OUTNUM, OUTSKP and OUTEMP probes exercise the condition following
FOR. They record 512366 before normal completion, 5 before a skipped loop with
I still at 8, and 5423 for an empty range that leaves I at 4. Further probes
cover compact PRINT and assignment, skipped bounds and indices, a preserved
PRINT column, and plain RESUME restarting the numbered line. Multiple guards,
repeated FOR, inline branch modifiers and PRINT USING modifiers remain outside
the selected profile.
[Selected FOR modifiers](selected-ma2-loops.md#for-modifiers) ·
[Selected PRINT IF and UNLESS](rsts-print-condition.md#selected-ma2-profile) ·
[Selected assignment IF](selected-ma2-assignment-if.md)

## Replay

Use Python with `pexpect` 4.9.0, a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and the raw pre-REFRESH
RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-stacked-modifiers.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

Before reading the disk, the verifier requires each named probe exactly once in
its documented group and checks a pinned SHA-256 of the submitted keys. The
manifest maps `acceptedProbes` and `rejectedProbes` to objects keyed by probe
name, with each probe's ordered `keys` array as its value. The digest uses ASCII
JSON with sorted object keys, no separator spaces, and no final newline. Binding
the exact keys to each name preserves the behavior each probe exercises even if
someone substitutes a different program and its matching outputs. The schema
version and source-entry response row numbers must be JSON integers.

The verifier checks the disk size and hash, boots a private copy with isolated
startup settings and Ethernet disabled, and checks the SIMH revision and guest
banner. Replay compares actual entry responses, the LIST body, and two RUN
bodies with the recorded results, preserving carriage returns, line feeds, and
spaces. It removes the monitor timestamp and the final separator before `Ready`
from each LIST and RUN frame.

[manual]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=112
[issue]: https://github.com/jesselpalmer/BASIC/issues/126
