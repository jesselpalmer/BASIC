# `SQR` on archived RSTS V04B-17

Five authored BASIC-PLUS programs ran on the archived RSTS V04B-17 RK05
installation with two-word floating-point values. The
[reference](rsts-v4b-sqr-reference.json) preserves each submitted program and
its `RUN` output.

The October 1972 BASIC-PLUS manual lists `SQR(X)` in table 3.1, printed page
3-23 (PDF 50). Section 8.4 describes error-handler transfer. Its error table
lists error 54 as `IMAGINARY SQUARE ROOTS` and gives the square root of the
argument's magnitude as the continuation value. The page links refer to the
scan with SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
[Mathematical functions][functions] · [Error handling][trap] · [Error 54][error]

## Printed results and stored words

The programs print each observed value and the length and bytes of its
`CVTF$` string, reading each byte with `ASCII(MID(B$,I%,1%))`. The length
was four in every case, as specified for two-word mode in §11.5, table 11-2.
For bytes `a,b,c,d`, the tables below give the octal words corresponding to
`[256*c+d,256*a+b]`. Calibration gave `[0,0,64,128]` for 1 and
`[0,0,193,160]` for -5, matching the manual's octal examples
`040200 000000` and `140640 000000`. The program also distinguished
`1+2^-23` as `040200 000001` even though `PRINT` displayed both as 1.
The words are reconstructed from the conversion strings.
[Conversion functions][conversion] · [Floating-point format][format]

| Expression       | Printed value | Result words    |
| ---------------- | ------------- | --------------- |
| `SQR(0.)`        | `0`           | `000000 000000` |
| `SQR(1%)`        | `1`           | `040200 000000` |
| `SQR(.25)`       | `.5`          | `040000 000000` |
| `SQR(4.)`        | `2`           | `040400 000000` |
| `SQR(81.)`       | `9`           | `041020 000000` |
| `SQR(16777216.)` | `4096`        | `043200 000000` |

The nonsquare probe recorded three consecutive representable inputs around 2.
All three inputs printed as `2`, and all three roots printed as `1.41421`.

| Exact input | Input words     | Result words    |
| ----------- | --------------- | --------------- |
| `2 - 2^-23` | `040377 177777` | `040265 002363` |
| `2`         | `040400 000000` | `040265 002363` |
| `2 + 2^-22` | `040400 000001` | `040265 002364` |

For these three inputs the result is the nearest representable value. For
a result significand `n` of 11863283 or 11863284, the radicand falls strictly
between the squared midpoints `((2*n-1)/2^24)^2` and
`((2*n+1)/2^24)^2`.

## Negative arguments and control flow

- Without an error handler, line 20 printed the diagnostic for `SQR(-4.)`
  and assigned the replacement 2 (`040400 000000`). Line 50 printed
  the diagnostic again and assigned 3 (`040500 000000`) from
  `1.+SQR(-4.)`. The subsequent `AFTER` marker printed.
- With `ON ERROR GOTO 100` installed, the same addition on line 40
  transferred directly to the handler. It printed `ERR=54`, `ERL=40`
  and the pre-assignment value 7. `RESUME 60` skipped line 50 and the
  resumed code still printed 7 (`040740 000000`). The handler output
  replaced the default terminal diagnostic in this run.

These observations apply to the pinned V04B-17 installation. They cover three
adjacent nonsquares, six zero and exact-square cases, and one negative
radicand in the tested caller contexts. The rounding algorithm, accuracy
across the input range, and broader handler behavior remain open. The
[selected V4A-12 build](rsts-v4a-build.md#authored-probe-and-captured-observations)
has its own independent capture of `SQR(-4.)`.

## Reproduce the capture

Use the archived RK05 disk with SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`,
a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and Python with `pexpect` 4.9.0.
[RK05 disk][disk] · [Pinned SIMH source archive][simh] ·
[Local SIMH build command](rsts-v4b-matrix.md#reproduce)

```sh
python3 scripts/research/capture-rsts-v4b-sqr.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner boots a private copy of the hash-checked disk, isolates SIMH
startup settings, and disables the guest Ethernet devices. It checks
the SIMH banner and RSTS boot identifier and verifies each `LIST` against
the submitted lines. It compares the complete `RUN` body after removing the
monitor title, prompt and final separator. The reference uses LF line
endings and preserves terminal spacing. Pass `--output` with a new path to
record a separate capture.

[functions]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=50
[trap]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=97
[error]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=100
[conversion]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=162
[format]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=226
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
