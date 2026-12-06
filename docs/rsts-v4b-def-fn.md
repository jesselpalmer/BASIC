# `DEF FN` on archived RSTS V04B-17

Five authored BASIC-PLUS programs ran on the archived RSTS V04B-17 RK05
installation. The reference records the submitted lines, complete `LIST`, and
`RUN` output for each program. [Installation log][install] ·
[Probe reference](rsts-v4b-def-fn-reference.json) · [Issue #125][issue]

## October 1972 BASIC-PLUS manual

The page links refer to the scan with SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.

- Section 3.7.3 introduces numbered one-line expression definitions and
  instructs the reader to define each function before its first use. It calls
  the formal arguments dummy variables and gives an example that reads the
  current value of a program variable outside the parameter list. [Printed pp. 3-27–3-28][expression]
- Section 8.1 introduces a numbered `DEF` header without `=`, a result
  assignment to the function name, and `FNEND`. It describes current program
  values for non-parameters and restoration of parameter values after the body
  exits. [Printed pp. 8-1–8-2][body]

## Archive observations

| Probe                         | Observed behavior                                                                                                                                                                                                              |
| ----------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| Forward expression definition | Line 20 calls `FNA` with `A+.5` and prints `18` and `8`. The definition is on line 40, which the `GOTO` at line 30 jumps over. The second call prints `6` and `8`.                                                             |
| Parameter shadowing           | Caller `X` is `12`. `FNB(3)` returns `4` and `FNB(X+2)` returns `15`. The caller's `X` prints `12` after each call.                                                                                                            |
| Current global read           | With argument `3`, `FNC(3)` returns `7` when `B` is `4`, and `12` after the caller changes `B` to `9`.                                                                                                                         |
| Multiline body                | Fall-through past `DEF FND(X)` and its body leaves caller `X=40` and `B=3`. Calls with `2` and `5` return `19` and `32` through `FND=...` and `FNEND`. The caller sees `X=40` after each call and `B` rise to `13`, then `23`. |
| Undefined call                | Source entry and `LIST` succeed. On `RUN`, `BEFORE` prints, then the monitor reports `UNDEFINED FUNCTION CALLED at line 20`. The following `PRINT` is skipped and the monitor returns to `Ready`.                              |

The forward probe shows that the archived one-line function is available before
its definition line is reached in execution. The multiline probe covers one
straight-line numeric body and two successful calls. Zero and multiple
parameters, typed functions, nested or recursive calls, malformed definitions,
argument errors, and unwinding remain separate V04B-17 evidence questions.
All five untyped probes also match the selected V4A-12 MA2 build, where additional
probes exercise typed calls and multiline bodies. EduSystem 30 has its own
capture. [V4A-12 function probes](rsts-v4a-ma2-def-fn.md) ·
[EduSystem 30 function probes](3dplot-edusystem30.md)

## Reproduce the capture

Use the archived RK05 disk with SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`, a PDP-11
SIMH build from commit `698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and Python
with `pexpect` 4.9.0. [RK05 disk][disk] · [Pinned SIMH source archive][simh] ·
[Local SIMH build command](rsts-v4b-matrix.md#reproduce)

```sh
python3 scripts/research/capture-rsts-v4b-def-fn.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner boots a private copy of the hash-checked disk with isolated SIMH
startup settings and disabled guest Ethernet devices. It verifies the SIMH
commit prefix and RSTS boot identifier, then checks `LIST` against the entered
source and both `LIST` and `RUN` against the reference. The capture drops the
monitor titles, prompts and separators, normalizes CRLF to LF, and preserves
terminal spacing. Pass `--output` with a new path to record a capture for review.

[expression]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=54
[body]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=93
[install]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS4B-Install.htm
[issue]: https://github.com/jesselpalmer/BASIC/issues/125
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
