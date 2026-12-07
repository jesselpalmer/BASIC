# Error handling on archived RSTS V4A-12 MA2

Twenty-seven authored BASIC-PLUS programs ran on the reconstructed `RSTS V4A-12
V4A12MA2` image. The [reference](rsts-v4a-ma2-errors-reference.json) preserves
the source entry, LIST, and two consecutive RUN transcripts per program. They
cover the control flow behind the error-handler dependency in [issue #128][issue]
and the behavior from [the V4A square-root probes](rsts-v4a-ma2-sqr.md#negative-arguments).
All twenty-seven listings matched the numbered lines submitted at the terminal.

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
| `REGIS`  | After error 55 on line 31, the registers print 55 and 31. `ERR/2` prints 27 and `ERL/2` prints 15, confirming signed-word division.                                                                                                 |
| `NORES`  | Plain `RESUME` with no pending error prints the no-error diagnostic and ends the run.                                                                                                                                               |
| `ZERO`   | `RESUME 0` restarts the faulting numbered line and prints the corrected square root.                                                                                                                                                |
| `REGDEF` | A numbered `DEF FNA` reads both error registers and returns their sum.                                                                                                                                                              |
| `NEWTRP` | Replacing the target while handling error 55 leaves the handler active. A second error 55 ends the run without entering the replacement handler.                                                                                    |
| `FNARG`  | An error inside an expression function reports the numbered definition line. Plain `RESUME` reaches the definition line and falls through to its numbered successor.                                                                |
| `WAITER` | An error while evaluating a `SLEEP` duration transfers directly to the handler.                                                                                                                                                     |
| `READSQ` | A square-root fault while computing a `READ` target's subscript raises error 54. The next `READ` receives the second DATA item.                                                                                                     |
| `READBS` | An out-of-range `READ` target subscript raises error 55. The next `READ` receives the second DATA item.                                                                                                                             |
| `OFFBOU` | Disabling the handler during error 55 prints the original subscript diagnostic at line 30 and ends the run.                                                                                                                         |
| `OFFSQR` | Disabling the handler during error 54 prints the original square-root diagnostic at line 20 and ends the run.                                                                                                                       |
| `OFFCLR` | Disabling the handler after `RESUME 40` continues at the next statement and preserves `ERR=55` and `ERL=30`.                                                                                                                        |
| `CMPREG` | Bare `ERR` and `ERL` end expressions immediately before `THEN`, `IF`, `UNLESS` and `FOR`. The branch and modifiers use the retained error 55 and source line 30.                                                                    |
| `FORREG` | Bare registers precede the compact `TO`, `STEP` and computed `GOTO` clause words. The loops print 30, 31, 54 and 55, and dispatch reaches the first target.                                                                         |
| `GOSEP`  | A bare register can precede `GO TO` without a separating space. The computed transfer selects the first target.                                                                                                                     |
| `SUBREG` | A bare register can precede `GOSUB` without a separating space. The computed call selects the first target and returns.                                                                                                             |
| `QREG`   | Either register can adjoin a PRINT string. A double-quoted string immediately after a register can terminate at the physical line end.                                                                                              |
| `ELSREG` | A compact `ELSE` follows a bare register in each `PRINT` arm. The selected branches print the trapped subscript error 55 and numbered line 30.                                                                                      |

`BASE` ran first on the fresh monitor. Its second RUN shows that starting a
program again can retain an earlier error number even when `ERL` at entry is
zero. The other recorded pairs each produced equal RUN bodies.

## Selected interpreter behavior

Top-level `ON ERROR GOTO label` installs a run-owned handler. `ON ERROR GOTO 0`
disables it. Disabling an active handler reissues the original fault at its
source location and ends the run. An armed handler transfers on out-of-range
`CHR$` conversion (51), negative `SQR` (54), and out-of-range array subscripts
(55). Bare signed-word `ERR` and
`ERL` record the latest trapped error number and faulting label, including the
definition label for a fault in a function body. Both start at zero on every
selected run. They can precede compact clause words such as `THEN` and `TO`
and adjoin string items in `PRINT`.
The archived monitor can retain `ERR` between RUN commands.

Plain `RESUME` and `RESUME 0` restart the numbered line in `ERL`, including
earlier colon statements on that line. They raise `RESUME_WITHOUT_ERROR` when
there is no active error. `RESUME label` transfers to an explicit line whether
or not a handler is active. Every nonzero handler and resume target must exist
before execution. A successful `RESUME` clears the active error and leaves
both registers readable. Installing a different handler preserves an active
error. The interpreter keeps the GOSUB return stack and counts the faulting
statement, each handler statement, and `RESUME` as individual steps. A fault
while evaluating a `SLEEP` duration can enter the handler without starting a
host wait. These steps still count toward the async scheduler's yield interval.

The selected runner stops with its source-located diagnostic on an unarmed
error or another fault during handling. Malformed numeric fields during
indexed INPUT are an exception. An armed handler receives error 52 for that
case, and INPUT retries the row when it cannot enter a handler.
[Archived indexed INPUT](rsts-v4a-ma2-indexed-input.md)

The archived monitor's default
continuation value for negative `SQR` is outside this slice. Assignment and
PRINT keep their existing commit points. `READ` consumes the current DATA item
before computing the target subscript. The selected handler mapping also covers
`CHR$` conversion from the character-code archive. Archived sequential-file
errors have separate reference captures. ANIMAL’s full save, reload, and
fallback sequence still requires verification.
[Character-code evidence](rsts-v4a-ma2-character-codes.md) ·
[File-channel evidence](rsts-v4a-ma2-file-channels.md) ·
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
