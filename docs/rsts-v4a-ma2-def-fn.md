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
and an undefined call. Nested calls, recursion, transfers across function
boundaries and parameter restoration after a body error remain untested.
[V04B-17 source and outputs](rsts-v4b-def-fn-reference.json) ·
[V04B-17 observations and manual pages](rsts-v4b-def-fn.md)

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
