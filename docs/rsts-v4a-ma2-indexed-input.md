# Indexed numeric INPUT on archived RSTS V4A-12 MA2

Twenty-one synthetic programs examine indexed numeric targets on the reconstructed
`RSTS V4A-12 V4A12MA2` image. The reference records the source submitted and
listed, each typed answer and two matching sets of output for every program.
It preserves question-mark prompts, spaces, CR LF and the final blank before
`Ready`. Typed echo and the dated LIST and RUN headers are checked as part of
the session, outside the stored output chunks.
[Terminal reference](rsts-v4a-ma2-indexed-input-reference.json) ·
[Scalar row evidence](ma2-input-rows.md) ·
[Classic INPUT #121](https://github.com/jesselpalmer/BASIC/issues/121)

| Probes                                 | Archived observation                                                                                                                                                                |
| -------------------------------------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INDNEG`, `INDSUR`, `INDBLK`, `INDINV` | One indexed target accepts a signed response, ignores surplus fields, stores zero for a blank row and retries invalid text.                                                         |
| `INDLST`, `INDCNT`, `INDRPT`, `INDEMP` | An indexed list accepts multiple fields or continued input. An empty field becomes zero. Invalid text repeats the opening prompt and starts at the first target.                    |
| `INDORD`                               | In `INPUT "ORDER";A(I),I,A(I)`, inputs `3,2,4` store 3 in `A(1)`, change `I` to 2 and store 4 in `A(2)`.                                                                            |
| `INDTWO`, `INDFRC`                     | A two-dimensional target stores 2.5 in `A(1,2)`. Subscript 1.9 addresses `A(1)`.                                                                                                    |
| `INDSUB`, `INDERR`                     | An out-of-range element enters the handler with `ERR=55` and `ERL=30` after the terminal response. The earlier assignment survives and the later element stays at its initial zero. |

`INDCNT` shows the opening literal prompt followed by a bare `? ` on continuation.
`IDXBAD` supplies malformed text to an out-of-range target with a handler
installed. The field format error reports `ERR=52` and `ERL=30` before the
target can report error 55. `IDXSQR` supplies a valid field and reports
`ERR=54` and `ERL=30` for a negative square root in the index expression.
These two programs and the two bounds cases resume at line 40 to print the array.

The random sequence distinguishes conversion errors from index evaluation.
`RNGBAD` sends malformed text to `A(3+INT(RND))` and prints the same first
two scaled draws as `RNGCTL`, 25265 and 25619. With a valid field, `RNGVAL`
evaluates the same index, reports error 55 and prints the second and third
draws, 25619 and 24633.

`FIRSTI` enters the handler when the first field is malformed and its target
is a scalar in a list with an indexed target. After entering the handler,
`ACTBAD` issues another indexed INPUT and retries its invalid field with
`ILLEGAL NUMBER` and the original prompt. `DISBAD` also retries after
disabling its handler with `ON ERROR GOTO 0`.

The probes cover numeric arrays declared with `DIM` and chosen index
expressions. The selected runtime uses these captures for its bounded indexed
numeric INPUT support. Other target types and input-device paths need
separate evidence.
[Selected numeric INPUT](ma2-input-rows.md) · [Archived error handlers](rsts-v4a-ma2-errors.md)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build and the reconstructed
pre-REFRESH RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-indexed-input.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The runner checks the raw image and build identification, boots a private copy
with Ethernet disabled and compares LIST and each response boundary byte for
byte.
