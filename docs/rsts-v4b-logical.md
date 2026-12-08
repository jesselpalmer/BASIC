# Logical expressions on archived RSTS V04B-17

Six authored BASIC-PLUS programs ran on the archived V04B-17 RK05 installation
for [issue #124][issue]. The [reference](rsts-v4b-logical-reference.json) records
the submitted lines, entry diagnostics, complete `LIST`, and `RUN` output.

## October 1972 BASIC-PLUS manual

Section 2.5 distinguishes arithmetic and logical expressions and leaves their
legal positions to the statement descriptions. Sections 2.5.4–2.5.5 describe
the relation and logical symbols. Section 3.5 describes `IF` control flow and
gives precedence in an `IF` condition: arithmetic, relations, `NOT`, `AND`,
and then `OR` for the operators probed here.
[Expressions, printed p. 2-5][expressions] ·
[Operators, printed pp. 2-8–2-10][operators] ·
[Precedence, printed p. 3-14][precedence]

Section 6.1 describes one-word signed integers and truncation toward zero on
floating assignment to an integer. Section 6.5 specifies that integer zero is
false, every other integer is true, and the logical operators work on individual
bits. It specifies `-1%` and `0%` as generated true and false values. The
inspected scan has SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
[Integer constants and variables, printed p. 6-1][integers] ·
[Integer logic, printed pp. 6-3–6-4][logic]

## Values, truth and precedence

| Probe                  | Archived result                                                                                                                                                                                                                                                                                          |
| ---------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Comparison values      | All six exact numeric relations (`=`, `<>`, `<`, `<=`, `>`, `>=`) printed `-1` when true and `0` when false for the tested floating variables. Integer assignments stored the same values. Adding the two comparison results separately to `10%` gave 9 and 10, and masking each with `6%` gave 6 and 0. |
| Word results           | `6% AND 3%` gave 2, `6% OR 3%` gave 7, `4% AND 2%` gave 0, and `NOT 5%` gave -6. `NOT 32767%` produced -32768 and OR with `1%` produced -32767. The cases include the full `-1%` and `0%` truth tables for the three operators and assignment of the two small masks to integer variables.               |
| Explicit conversion    | Integer assignments of `1.9`, `-1.9`, and `-.5` produced 1, -1, and 0. The converted values supplied operands for `OR 4%`, `AND 4%`, and `NOT` respectively, giving 5, 4, and -1.                                                                                                                        |
| Unsuffixed right terms | The tested right-hand whole spellings worked with explicit integer left operands. `6% AND 3` gave 2 and `4% OR 2` gave 6.                                                                                                                                                                                |
| Conditional truth      | `IF` chose the false branch for `0%` and the true branch for both `-2%` and `2%`. Disjoint masks gave false, overlapping masks gave true, and their tested union gave true. `NOT` of a conjunction of two comparisons was false when both comparisons were true and true when one was false.             |
| Precedence             | The first and second forms in the table below gave different results. For the last pair in `IF`, only the ungrouped condition entered its `THEN` clause, and the following line executed.                                                                                                                |

| First expression  | Value | Second expression   | Value |
| ----------------- | ----- | ------------------- | ----- |
| `1%+2%=3%`        | -1    | `1%+(2%=3%)`        | 1     |
| `NOT 1%=2%`       | -1    | `(NOT 1%)=2%`       | 0     |
| `NOT 0% AND 0%`   | 0     | `NOT (0% AND 0%)`   | -1    |
| `4% OR 2% AND 1%` | 4     | `(4% OR 2%) AND 1%` | 0     |

## Operand mode boundaries

Entering `PRINT 6 AND 3%`, `PRINT 6% AND 3.0`, `PRINT NOT 5`,
`PRINT NOT -.5`, and `PRINT 2.9 OR 4.9` reported `ILLEGAL MODE MIXING`.
Bare conditions `IF .5`, `IF 1`, `IF 1.`, and `IF A` where `A` is a
floating variable each reported `ILLEGAL CONDITIONAL CLAUSE` at entry. The
monitor kept each rejected line with a leading `?` in `LIST`. During `RUN`,
the preceding valid `PRINT 6% AND 3` emitted 2 and execution stopped at the
first rejected line with `ILLEGAL STATEMENT at line 20`.

## Operand evaluation in `IF`

The multiline integer function `FNA%(X%)` appends its argument as a decimal
digit to a global counter `C%` and returns the argument. Starting from
`C%=0%`, the false-left `0% AND FNA%(1%)` took the false branch and printed
`C%=1`. The subsequent true-left `-1% OR FNA%(2%)` took the true branch and
printed `C%=12`. These right operands ran even though the left value fixed
the bitwise result. With the counter reset before each pair,
`FNA%(3%) AND FNA%(4%)` produced false and trace `34`, and
`FNA%(5%) OR FNA%(6%)` produced true and trace `56`. The traces establish one
call per operand in left-to-right order for these successful `IF` cases.
[Multiline functions, printed pp. 8-1–8-2][function]

## Implementation boundary

This evidence supports a bounded future V04B-17 slice covering integer
`NOT`, `AND`, `OR`, zero/nonzero integer `IF`, and comparison values in the
tested numeric expression positions. Keep kind information when preparing
operands. The accepted unsuffixed right terms and rejected mirror or
decimal-point cases make a single value-based coercion rule insufficient.

General mixed-mode rules, additional statement positions, first-error order,
other logical operators, approximate equality, and string relations require
their own captures. The revision-matched V4A-12 probes verify the IF
agreements and document different entry rules for PRINT and assignments.
The internal MA2 comparison adapter covers a separate numeric predicate
boundary.
[Integer semantics](integer-semantics.md) ·
[Internal MA2 comparisons](ma2-source-comparisons.md) ·
[V4A-12 logical conditions](rsts-v4a-ma2-logical.md)

## Reproduce the capture

Use Python with `pexpect` 4.9.0 and a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`. The RK05 disk's SHA-256 is
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`.
The SIMH source archive's SHA-256 is
`5f4ef171c1d5e9458b9eb5c7fbccbc872f615663a2c140c1aa499cdff798db8f`.
[RK05 disk][disk] · [Pinned SIMH source archive][simh] ·
[Local SIMH build command](rsts-v4b-matrix.md#reproduce)

```sh
python3 scripts/research/capture-rsts-v4b-logical.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner checks the disk hash before booting a private copy. It isolates
SIMH startup settings, disables the guest Ethernet devices, and checks the
SIMH commit banner and RSTS boot identity. It verifies every listed line
against the submitted text and compares entry diagnostics, `LIST`, and `RUN`
against the reference. The reference omits monitor titles, prompts and final
separators, converts CRLF to LF, and preserves terminal spacing. Pass
`--output` with a new path to record a separate capture.

[issue]: https://github.com/jesselpalmer/BASIC/issues/124
[expressions]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=22
[operators]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=25
[precedence]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=41
[integers]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=81
[logic]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=83
[function]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=93
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
