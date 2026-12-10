# Selected BASIC-PLUS assignment IF

The selected `basic-plus-v4a12-ma2` profile accepts one trailing `IF` condition
on a top-level assignment to a supported scalar or array element. The optional
`LET` keyword and compact form have the same behavior. A true condition
executes the assignment. A false condition skips it, including evaluation of
the right-hand value and any target indices. The next colon statement still
executes. A FOR after the condition repeats the guarded assignment and tests
the condition on each iteration. A FOR before the condition runs only if the
condition is true. This position tests the condition once before FOR.
Conditions accept numeric and string relations, signed-word truth values,
and logical operators.
[Selected logical conditions](language-v1.md#selected-basic-plus-logical-conditions) ·
[Selected FOR modifiers](selected-ma2-loops.md#for-modifiers)

A condition attached to the assignment body shares its Step and instruction
budget unit. A condition following FOR has its own Step and budget unit.
Preparation checks both parts before execution, including in
unreachable source. It preserves the exact source and physical locations.
Ordinary PRINT has its own conditional modifier support.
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

Separate V4A-12 probes record `LET` with `IF` and `FOR` in both orders.
[V4A stacked modifier evidence](rsts-v4a-ma2-stacked-modifiers.md)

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
