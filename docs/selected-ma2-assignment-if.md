# Selected BASIC-PLUS assignment IF

The selected `basic-plus-v4a12-ma2` profile accepts one trailing `IF` comparison
on a top-level assignment to a supported scalar or array element. The optional
`LET` keyword and compact form have the same behavior. A true comparison
executes the assignment. A false comparison skips it, including evaluation of
the right-hand value and any target indices. The next colon statement still
executes. Numeric comparisons use MA2 values. String comparisons use the
existing selected equality and inequality rules.

The guard and its assignment form one step and use one unit of the instruction
budget. Preparation checks both parts before execution, including in
unreachable source. It preserves the exact source and physical locations.
Assignments require a comparison and permit only a single `IF` modifier on a
top-level statement. Ordinary PRINT has its own conditional modifier support.
[Selected PRINT IF and UNLESS](rsts-print-condition.md#selected-ma2-profile)

Section 8.7.1 of the October 1972 BASIC-PLUS manual describes suffix `IF` and
its statement scope. The printed and pinned ANIMAL listings use a
string-comparison assignment modifier inside the function at label 3000.
[BASIC-PLUS manual, §8.7.1][manual] ·
[Printed ANIMAL source review](animal-source-review.md#printed-syntax-and-differences) ·
[Pinned ANIMAL source][animal]

The archived RSTS V04B-17 probes cover true and false numeric and string
assignments, entry through a line label, a colon successor after a false guard,
and a skipped assignment whose array accesses would otherwise fail. The
selected profile reproduces the exact program output for all four probes.
[Archive captures](rsts-ma2-assignment-if-reference.json)

```sh
python3 scripts/research/capture-ma2-assignment-if.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --v4b-disk /path/to/RSTS11v4B.DSK \
  --output /tmp/rsts-ma2-assignment-if-reference.json
bun ./node_modules/prettier/bin/prettier.cjs \
  --stdin-filepath docs/rsts-ma2-assignment-if-reference.json \
  < /tmp/rsts-ma2-assignment-if-reference.json | cmp docs/rsts-ma2-assignment-if-reference.json -
```

[manual]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=108
[animal]: https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/animal.bas#L63
