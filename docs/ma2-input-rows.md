# Selected BASIC-PLUS numeric INPUT rows

The `basic-plus-v4a12-ma2` profile accepts floating numeric target rows such as
`INPUT X,Y`, `INPUT A(1),I,A(I)`, and a single indexed target such as
`INPUT "VALUE";A(1,2)`. These forms retain the shared `InputTargetsStatement`
AST and physical locations. Scalar and array names have one letter and an
optional digit. Indexed targets use the selected numeric array rules for
dimensions, rank, and integer conversion. Default arrays have upper bound ten
in each dimension.

The [archived probes](ma2-input-rows-reference.json) run on reconstructed
RSTS V4A-12 MA2 and archived V04B-17. Both systems agree on these observations:

- Commas separate numeric fields; surrounding spaces are ignored.
- Empty fields are zero. A blank line supplies one zero field.
- A short response commits supplied fields, then requests another line for the
  remaining targets. Continuation uses an empty literal prompt.
- Fields after the last requested target are discarded, including surplus text.
- An invalid numeric field restarts the complete target list and repeats the
  original literal prompt. Earlier assignments remain visible until overwritten.
- Stopping at a continued or retried prompt preserves earlier assignments. A new
  RUN allocates fresh selected state.

The monitors differ in retry wording. V4A-12 prints `ILLEGAL NUMBER at line N`;
V04B-17 prints `DATA FORMAT ERROR at line N`. The selected V4A profile uses the
former text, including its captured trailing space and newline. The reference
records V04B's differing output separately. Quoted numeric fields follow the
same invalid-field path. Complete signed decimal and scientific fields use MA2
conversion. Unsupported conversion events remain source-located failures.

The [archived indexed INPUT probes](rsts-v4a-ma2-indexed-input.md) cover
single elements, mixed target rows, and the interaction with
`ON ERROR GOTO`. After converting a field, INPUT evaluates that target's
subscripts and assigns the value before moving to the next field. Earlier
assignments remain committed if a later subscript fails. An installed handler
that is ready to take a fault receives error 52 for an invalid numeric field
in a row with an indexed target, error 54 for a negative square root in the
subscript, and error 55 for an out-of-range subscript. A malformed indexed row
retries when the handler is absent, disabled, or already handling an error.
String and integer-suffixed targets stay outside these numeric rows.

Single-scalar INPUT still uses strict one-field input. Scalar-only lists keep
the original retry path. The response limit is 65,536 characters per physical row, and a selected numeric
field is limited to 255 characters. Printable ASCII is accepted; tabs, line
breaks and other controls remain gated. Source target count retains the shared
4,096-target limit.

A run owns each pending read. After every await, a generation/abort check precedes
any field assignment. Runtime-owned callbacks keep partial commits and retry
writes under the synchronous mutation guard. One whole INPUT costs one Step or
instruction-budget unit regardless of continuations and retries. Stop or a valid
replacement aborts an uncooperative provider; its late response cannot mutate a
fresh run. A rejected replacement retains the existing pending row and source.

```sh
python3 scripts/research/capture-ma2-input-rows.py \
  --simulator /path/to/simh/BIN/pdp11 --v4a-disk /path/to/raw-v4a.dsk \
  --v4b-disk /path/to/RSTS11v4B.DSK --output /tmp/ma2-input-rows-reference.json
```
