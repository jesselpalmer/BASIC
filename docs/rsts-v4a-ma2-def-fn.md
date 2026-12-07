# Typed and block `DEF FN` on RSTS V4A-12 MA2

The selected two-word `RSTS V4A-12 V4A12MA2` build ran authored probes for
integer and string functions, multi-statement bodies, parameter binding and
function diagnostics. The reference preserves exact terminal entry responses,
LIST bodies and two consecutive RUN bodies for each probe. Both RUN bodies
agreed within each probe. [Terminal reference](rsts-v4a-ma2-def-fn-reference.json) ·
[V4A-12 build](rsts-v4a-build.md) · [Issue #125](https://github.com/jesselpalmer/BASIC/issues/125)

## Function body and result

| Probe                 | Observation                                                                                                                                                                                                                                                                                                                                                                            |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `INTEXP`              | `FNA%` was callable before execution reached its expression definition. Calls with integer arguments `3%` and `-3%` returned `5` and `-1`.                                                                                                                                                                                                                                             |
| `BODYLF`              | A `DEF FNG%(A$)` header, colon-prefixed assignments and `FNEND` shared one logical line entered with terminal LINE FEED. A trailing assignment `IF` wrote the string parameter on the first call and skipped the write on the second. The calls returned `9` and `1`, the caller's `A$` stayed `CALLER`, and the global `J%` advanced to `6` and `7`. LIST preserved the LF CR breaks. |
| `FALLTH`              | Ordinary execution skipped the body between `DEF` and `FNEND`, leaving `I%=30%` and `J%=2%`. Calls returned `10` and `13`. A write to the integer parameter remained local, while the caller saw `J%` advance to `3` and `4`.                                                                                                                                                          |
| `COLON`               | A `DEF` header and colon-delimited body on one physical row returned `8` and `3` for different string arguments.                                                                                                                                                                                                                                                                       |
| `MIXARG`              | A function with string and integer parameters accepted both arguments in order and returned `7` and `4` from the same guarded body.                                                                                                                                                                                                                                                    |
| `CASTEX` and `CASTBL` | The expression body `I%+.75` and its equivalent result assignment in a block returned `2` and `-1` for `I%=2%` and `I%=-2%`. The integer result discarded the fractional part toward zero.                                                                                                                                                                                             |
| `REASSN`              | The body printed `BODY` after assigning its function result. It reached a second result assignment before `FNEND`, and the caller received the latter result (`9`).                                                                                                                                                                                                                    |
| `RESULT`              | A call that skipped the only result assignment returned zero at the start of each RUN. The next call assigned `8`, and another call that skipped the assignment returned `8`.                                                                                                                                                                                                          |
| `NOARGS` and `EMPTY`  | The archive accepted both bare zero-argument calls and definitions and their empty-parentheses forms. Each probe returned `5`.                                                                                                                                                                                                                                                         |
| `STRRES` and `TWOTYP` | A `$` expression function concatenated its string argument with a suffix. `FNB` and `FNB%` had separate definitions in the same program and returned `3.5` and `5`.                                                                                                                                                                                                                    |

`BODYLF` isolates the printed ANIMAL function structure, using an integer
result, a string parameter and a guarded assignment. The capture uses authored
source and confirms the syntax and effects shown in the table. Original source
bytes, control flow through the full printed function and whole-program behavior
remain separate questions. [ANIMAL source review](animal-source-review.md) ·
[Archive continuation bytes](rsts-v4a-ma2-continuation.md)

## Control flow in function bodies

Ten additional V4A-12 MA2 probes cover numbered branches, nested calls,
recursion, subroutines, and error transfers. Every LIST matched the submitted
numbered rows.

| Probe                | Observed behavior                                                                                                                                                                                                                                      |
| -------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `CHOICE`             | A function with a string formal branches between numbered result assignments. Its calls return 7 and 2 for different arguments, and the caller’s string remains `CALLER` after each call.                                                              |
| `INNER`              | `FNB%` observes its formal `I%=3` before and after calling `FNA%`. The inner call receives 5, changes its formal to 15, and returns that value. `FNB%` returns 18, and the main program observes its original `I%=40`.                                 |
| `RECUR`              | A bounded self-call starts with argument 3. The return expression adds each frame’s current formal after its recursive call returns. The result is 6, the entry counter is 4, and the main program sees `I%=40`.                                       |
| `SUBIN` and `SUBOUT` | A `GOSUB` inside a function targets a subroutine within the numbered body or beyond `FNEND`. The subroutine updates the current formal from 3 to 8, and `RETURN` reaches the colon successor. Both calls return 8 and restore main-program `I%=40`.    |
| `GTOOUT`             | A `GOTO` leaves the numbered function body and reaches an outside `PRINT` with the updated formal `I%=7`. The destination then executes `END`.                                                                                                         |
| `GTOIN`              | A main-program `GOTO` enters the numbered function body and prints the main-program `I%=40`. Reaching `FNEND` reports `FNEND WITHOUT FUNCTION CALL at line 130`.                                                                                       |
| `TRPOUT`             | An error handler outside the body observes `ERR=54`, `ERL=120`, and the changed formal `I%=7`. `RESUME 40` bypasses `FNEND` and reaches the caller’s later numbered line. `I%=7` is still visible and the original assignment target `K%=9` is intact. |
| `TRPIN`              | The same body error transfers to an outside handler, which also sees `ERR=54`, `ERL=120`, and `I%=7`. `RESUME 130` enters the body. Execution reaches `FNEND`, the call returns 7, and the caller observes its restored `I%=40`.                       |
| `NOTRAP`             | Without an `ON ERROR` handler, negative `SQR` in the body reports `IMAGINARY SQUARE ROOTS at line 120` and continues with value 2. Adding the changed formal 7 gives result 9, and the caller observes its restored `I%=40`.                           |

[Exact terminal records](rsts-v4a-ma2-def-fn-reference.json) ·
[Archived error transfers](rsts-v4a-ma2-errors.md)

## Function name and argument diagnostics

| Probe                 | Observation                                                                                                                                                                                                                                                                                                          |
| --------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NAMERR`              | `PRINT FNAB%(3%)` reported `SYNTAX ERROR` at entry. `DEF FNAB%(I%)=I%` reported `ILLEGAL FUNCTION NAME` at entry. LIST prefixed both rows with `?`. RUN reported `ILLEGAL STATEMENT` on the call line.                                                                                                               |
| `UNDEFI`              | An undefined `FNE%` call listed successfully. RUN printed `BEFORE`, then `UNDEFINED FUNCTION CALLED at line 20`.                                                                                                                                                                                                     |
| `LATNUM` and `LATFLT` | When a numeric argument of the other numeric type appeared before the definition, the definition line reported `INCONSISTENT FUNCTION USAGE` at entry. Both programs listed their source and completed RUN, converting `2.75` to integer `2` and integer `2%` to floating `2` before addition of `.5`, respectively. |
| `NUMBEF`              | Placing the integer definition before the same `2.75` call produced no entry diagnostic, and the call still returned `2`.                                                                                                                                                                                            |
| `LATECT` and `LATETY` | A missing argument or swapped string and integer arguments appeared before the definition. Entry warned `INCONSISTENT FUNCTION USAGE` on the definition line. RUN printed `BEFORE`, then `ARGUMENTS DON'T MATCH` on the definition line.                                                                             |
| `EARLCT`              | A missing argument appeared after the definition. Entry reported `ARGUMENTS DON'T MATCH` on the call line, which LIST prefixed with `?`. RUN printed `BEFORE`, then `ILLEGAL STATEMENT` on the call line.                                                                                                            |

The same five authored untyped programs captured on V04B-17 ran on the selected
V4A-12 build. Their complete LIST and RUN bodies matched the respective V04B-17
records after normalizing CR LF to LF. These comparisons cover forward calls,
parameter restoration, current global reads, a straight-line numeric block,
and an undefined call.
[V04B-17 source and outputs](rsts-v4b-def-fn-reference.json) ·
[V04B-17 observations and manual pages](rsts-v4b-def-fn.md)

## Numeric expression functions in the selected interpreter

The selected interpreter accepts numbered one-argument expression definitions
with an optional `%` on the function or its single-letter formal. A `%` result
and a `%` formal use a signed word. Numeric conversions into that word truncate
toward zero. Body evaluation keeps the numeric kind through operations, so the
function can return a wrapped word or promote an operand to MA2 floating words
when it encounters a floating operand. The call binding stays local while its
body reads current globals. [Language reference](language-v1.md#selected-basic-plus-numeric-functions)

| Additional probe               | Observed behavior                                                                                                                                                                                                                      |
| ------------------------------ | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `WORDS`                        | Word addition, subtraction and multiplication wrap across the signed-word boundary. Negative word division truncates toward zero.                                                                                                      |
| `WORDRT`, `WHOLE` and `COMP`   | A word return is usable in arithmetic, assignment and comparison. Bare whole literals following a word token can use word arithmetic. A literal with a decimal point or exponent stays floating. `3/2` alone divides in floating mode. |
| `NEGOVF` and `DIVOVF`          | Negating -32,768 or dividing it by -1 returns -32,768.                                                                                                                                                                                 |
| `DIVZER`                       | Word division by zero reports a diagnostic on the definition line, returns the numerator in this probe, and continues.                                                                                                                 |
| `ARGOVF`, `RETOVF` and `RTCTX` | Out-of-range conversions report integer errors, produce zero in the recorded cases, and continue. A `%` result name does not make an otherwise floating subexpression evaluate as a word.                                              |
| `SAME`, `INTCAL` and `UNTSLT`  | The `%` formal and the unsuffixed global with the same letter remain separate. Word and floating operations can compose in one body. Numeric intrinsics accept word results and use their own floating operations.                     |
| `TREE`, `FRM` and `BIG`        | A word subexpression can wrap before a later operation promotes it. A bare literal larger than 32,767 is floating.                                                                                                                     |
| `ORDER`                        | `1+FNA%(32767)` returns 32,768 and `FNA%(32767)+1` returns -32,768. The typed name affects the literals that follow it.                                                                                                                |
| `ARGCTX`                       | `FNC%(3/2*2)` returns 2 with an unsuffixed formal. `FND(3/2*2)` returns 3 with a word formal. The argument mode follows the call spelling and preceding tokens.                                                                        |
| `MODEFX`                       | The word literal mode stays active across nested calls, groups and floating operations. `FNB(3%)+3/2` returns 4 with a floating result from `FNB`.                                                                                     |
| `CMPCTX`                       | `FNA%(1)=3/2` is true, its reversal is false, and `FNB(1%)=3/2` is true. The left side can change how subsequent literals on the right are read.                                                                                       |
| `DEFCTX`                       | `DEF FNA%(I%)=3/2*2` returns 3. A DEF body starts in floating literal mode regardless of the signature. Reading a word formal within a body switches the mode.                                                                         |
| `ARRCTX`                       | The typed first index in an array reference makes `3/2*2` in the second index yield 2. The right-hand side of a numeric assignment starts a fresh mode and yields 3.                                                                   |
| `SLCCTX` and `STRCTX`          | Word literal mode persists through slice arguments, concatenation, and both sides of a string comparison. Separate PRINT items and assignment sides start fresh.                                                                       |

The selected profile runs the forward typed definitions and word arithmetic
covered by the compatible probes. It supports explicit `%` literals inside
function bodies and arguments, keeps its existing whole-source checks, and
stops at numeric execution errors. The archived entry warnings and continuation
paths remain archive evidence. Numeric expression results such as `3.5` are
usable in assignments and ordinary `PRINT`.
[Selected numeric PRINT](rsts-v4a-ma2-float-print.md#selected-profile-implementation)

## Straight-line numeric blocks in the selected interpreter

The selected interpreter runs the numbered numeric bodies in `FALLTH`,
`CASTBL`, and the V04B-17 `multilineBody` comparison. A block's last assignment
sets its result. Earlier numeric scalar assignments run left to right,
including colon-separated assignments. Updates to the formal stay local to the
call. Updates to other numeric scalars remain visible after each assignment.

The `LETBLK` capture verifies that a jump to the numbered DEF header skips
the body in ordinary flow and that both ordinary and result assignments can
use an explicit `LET`. The `BLMODE` capture verifies that each assignment
starts a fresh literal mode and that word operands can switch it within the
right-hand side. `BLFWOR` enters the floating scalar assignment before the
block header, then lists the sorted program and returns the signed-word
arithmetic result. `BLFARG` uses an explicit word literal when updating a
floating formal. `BLTYES` verifies that a block can have a floating formal and word
result or a word formal and floating result. The `BLKERR` capture reports
division by zero on the body's numbered line. The selected interpreter locates
the error at the operator and preserves completed global assignments.

Block admission covers scalar arithmetic and supports the same typed numeric
names as expression functions. Direct transfers into body labels, branches in
bodies, intrinsic and user-function calls in bodies, array operations, string
parameters and results, and multi-argument definitions remain archival
observations. [Language reference](language-v1.md#selected-basic-plus-numeric-functions)

## Replay

Use Python 3 with `pexpect` 4.9.0, the pinned PDP-11 SIMH build, and the raw
pre-REFRESH RK05 disk from the V4A-12 quote replay. A fresh reconstruction may
produce a different raw image digest. [Build and replay provenance](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-def-fn.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw.dsk
```

The runner checks the media hash, boots a private disk copy and verifies the
SIMH and RSTS identifiers. It compares numbered or continued terminal entries,
LIST and both RUN bodies for the typed probes, then replays the five V04B-17
comparison programs on the same V4A-12 session. In the typed reference, `\r`
and `\n` in `keys` denote terminal RETURN and LINE FEED. LIST and RUN retain
carriage returns, line feeds and spaces after stripping the monitor header and
prompt separator.
