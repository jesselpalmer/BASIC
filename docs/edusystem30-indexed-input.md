# EDUSYSTEM-30 indexed numeric INPUT

The OMSI HORSES listing reads the wager into `T(S)`. The archived
`EDU30.SV` stores numeric input in the element selected by the current index
expression. The same rule applies to rank-two arrays and to implicit rank-one
arrays. A later numbered DIM supplies the bounds from the first access.
Input to an array element leaves a scalar of the same name alone.

Within an INPUT list, earlier assignments are visible when resolving later
indices. For example, with `INPUT I,A(I),A(A(I))`, replying `2,3,17` sets
`I` to 2, `A(2)` to 3, and `A(3)` to 17. A malformed field is retried
before an out-of-bounds subscript reports an error at the INPUT line.

The portable profile accepts up to ten numeric targets when all are indexed.
A list containing a scalar accepts up to three targets. The archived
[DIGITS input probe](digits-source-review.md#archived-edusystem-30-observations)
shows the interpreter prompting for a tenth value after receiving nine.
The listing stores all ten values in an implicit array.
The portable profile waits for all fields before committing them. Cancelling
a partial read preserves all targets. The archive checks each subscript after
its own field, so an early invalid subscript may be reported before it prompts
for a later missing field.

The [reference transcripts](edusystem30-indexed-input-reference.json)
omit the OS/8 banner, echoed answers, and final READY prompt. Verify them
against the pinned DECtape with:

```sh
python3 scripts/research/probe-edusystem30-numeric-input.py \
  --simulator /path/to/simh/BIN/pdp8 --tape /path/to/edu30.tu56
```
