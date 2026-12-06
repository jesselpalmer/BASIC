# Error handling on archived RSTS V4A-12 MA2

Nine authored BASIC-PLUS programs ran on the reconstructed `RSTS V4A-12
V4A12MA2` image. The [reference](rsts-v4a-ma2-errors-reference.json) preserves
the source entry, LIST, and two consecutive RUN transcripts per program. They
cover the control flow behind the error-handler dependency in [issue #128][issue]
and the behavior from [the V4A square-root probes](rsts-v4a-ma2-sqr.md#negative-arguments).
All nine listings matched the numbered lines submitted at the terminal.

| Probe    | Observed behavior                                                                                                                                                                                                                   |
| -------- | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `BASE`   | The first RUN prints `ERR=0` and `ERL=0` at entry. The next RUN prints `ERR=54` and `ERL=0` at entry. Both RUNs then print the imaginary-square-root diagnostic for line 20, print the continuation value 2, and reach `AFTER`.     |
| `TARGET` | `ON ERROR GOTO 100` transfers to line 100 when the first statement on line 30 raises error 54. It skips the colon successor and the normal following line. `RESUME 60` enters line 60, where `ERR=54` and `ERL=30` remain readable. |
| `RETRY`  | The handler changes the argument from -4 to 4. Plain `RESUME` restarts line 30, which begins with the assignment. The colon successor prints result 2. `ERR=54` and `ERL=30` remain readable in line 40.                            |
| `MIDTRY` | Line 30 prints `BEFORE` before the failing assignment. Plain `RESUME` prints `BEFORE` again before retrying the assignment and printing `AFTER 2`, distinguishing a numbered-line restart from retrying only the failing statement. |
| `DISABL` | `ON ERROR GOTO 0` cancels the handler previously installed. The out-of-range subscript on line 40 prints the default diagnostic and ends the run.                                                                                   |
| `REPEAT` | After `RESUME 40` from error 54 at line 30, error 55 on line 40 enters the same handler. The two handler entries print the corresponding errors and numbered lines.                                                                 |
| `HANDLR` | Error 55 at line 30 enters line 100. A second out-of-range subscript on line 110 prints the default diagnostic and ends the run. The handler enters once.                                                                           |
| `NOERR`  | `RESUME 40` executed before any error during the run proceeds to line 40 and skips line 30.                                                                                                                                         |
| `SUBRET` | An error at line 70 within a `GOSUB` enters the handler. `RESUME 80` executes the subroutine's `RETURN`, then the colon successor of the original `GOSUB`.                                                                          |

`BASE` ran first on the fresh monitor. Its second RUN shows that starting a
program again can retain an earlier error number even when `ERL` at entry is
zero. The other eight recorded pairs each produced equal RUN bodies. These
probes cover an arithmetic event and a fatal subscript error. ANIMAL's file
and channel failures, cleanup, and retry sequence still need dedicated
captures. The selected interpreter currently stops on its own source-located
execution diagnostics and does not implement `ON ERROR` or `RESUME`.
[ANIMAL source review](animal-source-review.md#execution-evidence-still-required)

## Replay

Use Python with `pexpect` 4.9.0, the SIMH commit pinned in the V4A build,
and the raw pre-REFRESH RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`. A fresh
reconstruction may have a different disk digest.
[V4A build](rsts-v4a-build.md) ·
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-errors.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The runner boots a private copy of the hash-checked disk with Ethernet
interfaces disabled. It compares the entry responses, LIST text, and both
RUN bodies without normalizing terminal line endings or spacing.

[issue]: https://github.com/jesselpalmer/BASIC/issues/128
