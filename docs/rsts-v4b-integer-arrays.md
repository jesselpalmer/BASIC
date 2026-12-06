# Integer arrays on archived RSTS V04B-17

Nine authored BASIC-PLUS programs used `%` array elements on the archived
RSTS V04B-17 RK05 installation. The reference records the submitted source
and exact terminal output for each program. [Installation log][install] ·
[Probe reference](rsts-v4b-integer-arrays-reference.json)

## October 1972 BASIC-PLUS manual

The one-based PDF page links refer to the scan with SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.

- Section 3.6.2 describes zero-based subscripts, zero-initialized numeric
  values, coexistence of a scalar and an array of the same name, and an
  implicit upper bound of 10 in each dimension. Appendix A.1 gives `%`
  forms with one or two subscripts. [Printed pp. 3-20–3-21][arrays] ·
  [Printed p. A-1][types]
- Section 6.1 gives the integer range as −32768 through 32767 and says that
  assigning a floating-point value to an integer variable discards the
  fractional part. Section 8.4 documents error 51 and a zero result if no
  error-handler transfer occurs. [Printed p. 6-1][assignment] ·
  [Printed p. 8-8][error-51]
- Section 6.3 rejects floating-point values provided through `READ` or `INPUT`
  to an integer target. Its scalar `READ` example reports `ILLEGAL NUMBER`.
  [Printed p. 6-2][read]

## Archive observations

| Probe                        | Observed result                                                                                                                                                                                                                 |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Names and defaults           | `A%`, `A`, `A%(1)` and `A(1)` initially print zero. After distinct assignments they print `3`, `8.5`, `4` and `9.5`, respectively. Unwritten elements 0 and 2 in both declared arrays print zero.                               |
| Assignment truncation        | Assignments of `2.8` and `-2.8` to `%` elements print `2` and `-2`.                                                                                                                                                             |
| Assignment endpoints         | Assignments of `32767` and `-32768` print both values exactly. The right-hand literals omit `%`.                                                                                                                                |
| Assignment outside the range | Assigning `32768` at line 30 and `-32769` at line 50 each prints `INTEGER ERROR`. Each assignment replaces its seeded cell with zero and execution reaches the following `PRINT`. The first error leaves the other cell at `9`. |
| `READ` with whole values     | `DATA 7,-8` fills two `%` elements, which print `7` and `-8`.                                                                                                                                                                   |
| `READ` with a fraction       | `READ A(1)` accepts `2.8`. `READ A%(1)` encounters a second `2.8` and reports `DATA FORMAT ERROR at line 50`. The following `PRINT` is skipped.                                                                                 |
| Implicit vector              | With no `DIM`, `A%(0)` and `A%(10)` initially print zero, then print `9` and `-2` after assignment. `A%(11)` reports `SUBSCRIPT OUT OF RANGE at line 40`.                                                                       |
| Implicit matrix, first axis  | `A%(0,0)` and `A%(10,10)` initially print zero. Assignments to the four corners give independent values `3`, `4`, `5` and `6`. `A%(11,10)` reports `SUBSCRIPT OUT OF RANGE at line 40`.                                         |
| Implicit matrix, second axis | `A%(10,10)` prints its assigned value `7`. `A%(10,11)` reports `SUBSCRIPT OUT OF RANGE at line 30`.                                                                                                                             |

The probes cover `%` element access in one- and two-dimensional arrays on
this installation. Mixed ranks for a single name, fractional or negative
subscripts, fractional values near the signed endpoints, signed `%` literal
parsing, typed `INPUT`, `MAT` and error-handler transfers need separate probes.
The selected V4A-12 MA2 build needs revision-matched evidence for these array
behaviors. [V4A-12 build record](rsts-v4a-build.md)

## Reproduce the capture

Use the archived RK05 disk with SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`, a PDP-11
SIMH build from commit `698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and Python
with `pexpect` 4.9.0. [RK05 disk][disk] · [Pinned SIMH source archive][simh] ·
[Local SIMH build command](rsts-v4b-matrix.md#reproduce)

```sh
python3 scripts/research/capture-rsts-v4b-integer-arrays.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner boots a private copy of the hash-checked bytes with isolated SIMH
startup settings and disabled guest Ethernet devices. It checks the SIMH banner
and RSTS boot identifiers, compares exact `LIST` against the submitted source,
and compares exact `RUN` output against the reference. The reference omits the
monitor title and final separator, uses LF line endings, and preserves terminal
spacing. Pass `--output` with a new path to record a separate capture.

[arrays]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=47
[types]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=188
[assignment]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=81
[error-51]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=100
[read]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=82
[install]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS4B-Install.htm
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
