# Selected BASIC-PLUS FOR restarts

The selected `basic-plus-v4a12-ma2` profile keeps each executed FOR header's
captured limit and step until the run ends or that header executes again.
Headers that use the same numeric variable retain their own captured values.
A transfer out of a loop preserves that header state. Reentering a header
evaluates and assigns its new start value before evaluating its limit and step.
The initial range check reads the scalar after both evaluations. A block DEF
called by either expression can move the scalar into or out of the range.

NEXT uses its lexically paired header and the scalar's current value. A
terminating NEXT leaves both the scalar and header state intact. A later
assignment can make that same NEXT continue the loop again. A skipped FOR
also retains its limit and step. When a paired header has never executed,
the archive can fall through with a scalar change. The selected profile now
reports a located unsupported-state error at that NEXT before changing its
scalar. The [subroutine probes](ma2-subroutines.md) record this boundary.
Transfers may enter a body before its header has executed; reaching that
header's NEXT requires an executed header.

The [earlier V4A-12 captures](rsts-v4a-ma2-for-restart-reference.json) cover
same-header and same-variable restarts, nested loops and unfinished exits.
The [additional archive probes](rsts-ma2-loop-reentry-reference.json)
match on rebuilt V4A-12 MA2 and archived V04B-17. They distinguish header state from a stack of active variables. They cover an
older I loop that resumes after another I loop completes, a completed loop
that resumes after assigning its scalar, descending and initially skipped
loops, preserved inner state, and entry before a header runs.

These rules let the [reviewed BAGLES source](bagles-rsts-review.md) restart
its digit-validation loops and replay after an early win. The start, limit,
step and values used by NEXT must be exact signed-word integers. The entry
comparison can skip a loop whose header leaves a fractional scalar outside
the range. A zero step still raises a diagnostic.
Whole-program validation pairs every FOR and NEXT before execution. GOSUB
and RETURN preserve the same run-owned lexical map; they do not create or
discard separate callee loop contexts. A fresh RUN clears all captured header
state.

```sh
python3 scripts/research/capture-ma2-loop-reentry.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --v4b-disk /path/to/RSTS11v4B.DSK \
  --v4a-disk /path/to/rebuilt/raw.dsk \
  --output /tmp/rsts-ma2-loop-reentry-reference.json
```

## FOR modifiers

The selected profile accepts a single `FOR` modifier on an ordinary `PRINT`
(including `&`) or assignment (with or without `LET`). The modifier repeats the
attached statement. An empty range skips the body. Descending ranges use the
same captured step and completion rules as an ordinary FOR/NEXT loop.
`GO TO` is accepted as the spaced spelling of GOTO in its existing statement and
conditional-transfer contexts.

The [PRINT FOR archive probes](rsts-ma2-print-for-reference.json) match rebuilt
V4A-12 MA2 and archived V04B-17. They cover ascending, descending and empty ranges,
colon successors, enclosing loops, label entry, compact `10&` spelling and the
spaced GO TO transfer. Ordinary and modifier self-referential bounds, plus a
self-referential STEP, establish that the new start is visible while the limit
and step are captured. These probes exposed and corrected the selected header
assignment order; native and EDUSYSTEM-30 retain their existing policies.

Section 8.7.3 of the [October 1972 BASIC-PLUS manual][manual] defines the
single-statement loop. The [SYNONM archive runs](synonm-rsts-review.md) agree
for the same array assignment expressed with a FOR modifier and as three
separate statements.

Preparation expands each supported modifier into the real FOR header, the
physical body and an implicit NEXT located at the header's loop variable.
Each phase counts toward the instruction budget and supports Step and Stop.
A fresh RUN creates fresh header state.

A top-level ordinary PRINT can pair FOR with one IF or UNLESS. A top-level
assignment can pair FOR with one IF.

- When the condition precedes FOR, the header runs first. Each iteration tests
  the condition before evaluating its body. A skipped body proceeds to its
  implicit NEXT. An empty range skips the condition and body.
- When the condition follows FOR, it runs once before the header. A false IF
  or true UNLESS skips the header, body, and implicit NEXT. The skip makes no
  assignment to the loop variable and evaluates no loop bounds or STEP. An
  admitted loop uses the usual FOR, body, and implicit NEXT phases.

The successor after a colon runs once when the loop completes or is skipped.
When a line starts with a loop that has a condition following FOR, entry through
its line label starts at the condition. That condition is a separate Step and
consumes one instruction. Step highlights the physical IF or UNLESS and its
condition, then the header or the successor. A trapped condition error uses
the usual numbered-line RESUME behavior.

Multiple guards, repeated FOR, PRINT USING modifiers, and modifiers in inline
conditional branches remain unsupported.
[V4A stacked modifier probes](rsts-v4a-ma2-stacked-modifiers.md) ·
[Selected PRINT IF and UNLESS](rsts-print-condition.md#selected-ma2-profile) ·
[Selected assignment IF](selected-ma2-assignment-if.md)

```sh
PYTHONPATH=scripts/research python3 scripts/research/capture-ma2-print-for.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --v4b-disk /path/to/RSTS11v4B.DSK \
  --v4a-disk /path/to/rebuilt/raw.dsk \
  --output /tmp/rsts-ma2-print-for-reference.json
```

[manual]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=110
