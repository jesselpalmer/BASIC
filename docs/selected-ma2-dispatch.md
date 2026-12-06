# Selected MA2 computed dispatch

The selected `basic-plus-v4a12-ma2` profile accepts `ON expression GOTO` and
`ON expression GOSUB` with a nonempty list of up to 4096 literal line labels.
The shared parser preserves the original selector, list, and source spans,
including compact forms. Complete program preparation checks the numeric
selector and every label before execution, including labels in unreachable
statements and unselected list entries.

The driver evaluates the selector once with selected MA2 arithmetic and
truncates toward zero. The result selects a one-based list index. An invalid
index stops with a `DISPATCH_RANGE` diagnostic at the selector before changing
control flow. GOTO and GOSUB use the same transfer paths as literal targets.
GOSUB saves the prepared successor, so RETURN reaches any same-line colon
tail and keeps the selected profile's lexical FOR state. The dispatch consumes
one instruction.

Sections 8.2 and 8.3 of the October 1972 BASIC-PLUS manual describe computed
transfer and range errors. The V04B-17 captures confirm that 1.9 selects the
first target, 2 selects the second, and an out-of-range selector stops without
executing the following statement. A computed call returns to a colon
successor. The archive accepts an unresolved unselected target in the
`UNSEL` probe. The selected profile requires every literal destination to
exist. GOTO expression OF lists remain outside this slice.
[BASIC-PLUS manual][manual] · [Archive captures][reference] ·
[Selected error handling](rsts-v4a-ma2-errors.md)

## Verify the archive captures

Run the synthetic probes with the pinned SIMH build and archived RK05 disk.
The capture checks the disk bytes and uses an isolated scratch image and
startup configuration. [RSTS V04B archive and SIMH setup](nicoma-source-review.md)

```sh
python3 scripts/research/capture-ma2-dispatch.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

[manual]: https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=96
[reference]: rsts-ma2-dispatch-reference.json
