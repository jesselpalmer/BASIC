# PRINT IF and PRINT UNLESS on archived RSTS

Five authored BASIC-PLUS programs exercised a single trailing `IF` or `UNLESS`
on a numbered `PRINT` statement. The selected `RSTS V4A-12 V4A12MA2`
reconstruction and the archived `RSTS V04B-17 RSTSV4B` installation accepted
the same lines and produced identical output for these programs. The reference
contains each program and the exact output recorded for each installation.
[Probe reference](rsts-print-condition-reference.json)

## October 1972 BASIC-PLUS manual

Section 8.7.1 uses `PRINT` to illustrate suffix `IF`. The statement executes
when its condition is true. Section 8.7.2 illustrates suffix `UNLESS` with
`PRINT`. The statement executes when its condition is false. The one-based PDF
page links refer to the scan with SHA-256
`684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
[§8.7.1, printed p. 8-17, PDF p. 108][manual-if] ·
[§8.7.2, printed p. 8-18, PDF p. 109][manual-unless]

## Observations

| Probe    | Result on both installations                                                                                                                                    |
| -------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `NUM`    | `IF` prints for a true numeric comparison and `UNLESS` for a false one. Each skipped `PRINT` is followed by a colon statement that prints its own marker.       |
| `TEXT`   | `=` and `<>` compare the string variable with a string literal. The two active forms print `IF OPEN` and `UNLESS OPEN`. Both skipped forms produce no output.   |
| `SKIP`   | With `DIM A(2)`, a skipped `PRINT "BODY";A(9)` emits no text, blank line or subscript diagnostic. Both colon successors and the final marker print.             |
| `IFERR`  | The matching `IF` with a true comparison prints `BODY` and immediately reports `SUBSCRIPT OUT OF RANGE at line 30`. Execution stops before the colon successor. |
| `UNLERR` | The matching `UNLESS` with a false comparison produces the same partial output and diagnostic, stopping before the colon successor.                             |

The experiments cover numbered, top-level ordinary `PRINT` with simple numeric
and string comparisons. They leave compact spellings, bare truth values,
compound conditions, stacked modifiers, inline IF branches, `PRINT USING` and
file-channel output untested. A separate V4A-12 capture covers both orders of
FOR with IF and UNLESS.
[V4A stacked modifier evidence](rsts-v4a-ma2-stacked-modifiers.md)

## Selected MA2 profile

The `basic-plus-v4a12-ma2` profile accepts a single trailing `IF` or `UNLESS`
condition on a top-level ordinary PRINT. Conditions accept numeric and string
relations, signed-word truth values, and logical operators. A true condition
runs the PRINT for `IF`, and a false condition runs it for `UNLESS`. A skipped
PRINT leaves the output column untouched and skips all item and index
evaluation. With a single guard, both outcomes fall through to the next colon
statement. A FOR after the condition repeats the guarded PRINT and tests the
condition on each iteration. A FOR before the condition runs only if the
condition admits the loop. This position tests the condition once before FOR.
[Selected FOR modifiers](selected-ma2-loops.md#for-modifiers) ·
[Selected logical conditions](language-v1.md#selected-basic-plus-logical-conditions)

A condition attached to the PRINT body shares its Step and instruction budget
unit. A condition following FOR has its own Step and budget unit. Preparation
checks the condition and PRINT items even in unreachable
source. The selected profile matches the `NUM`, `TEXT` and `SKIP` captures.
On the subscript error in `IFERR` and `UNLERR`, the selected profile retains
its atomic PRINT behavior, so only `BEGIN` is written before the diagnostic.

Assignments accept their own single `IF` modifier.
[Selected assignment IF](selected-ma2-assignment-if.md)

## Reproduce the capture

Use Python with `pexpect` 4.9.0 and a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6` without Ethernet support. The capture
used the local executable with SHA-256
`c4dae0b47b07ba44543740ff10fdebd6c788d3d2033dc794941e7b7bcd49674f`.
[Pinned SIMH source archive][simh] · [Local SIMH build command](rsts-v4b-matrix.md#reproduce)

Use the raw pre-REFRESH V4A image pinned by the quote reconstruction and the
finished V04B RK05 archive. Their size is 2,494,464 bytes each. The capture
checks the exact SHA-256 for each disk before starting a guest. The V4A run
uses the documented manual clock enable during `REFRESH` and runs at the
initial BASIC prompt reached after the missing INIT messages.
[V4A build and boot procedure](rsts-v4a-build.md) ·
[V4A quote reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay) ·
[V04B RK05 disk][disk]

```sh
python3 scripts/research/capture-rsts-print-condition.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --v4a-disk /path/to/raw.dsk \
  --v4b-disk /path/to/RSTS11v4B.DSK
```

The runner boots private scratch copies with isolated startup settings and
disabled guest Ethernet devices. It verifies the SIMH revision and each RSTS
boot banner, checks `LIST` against the complete submitted source, and compares
two successive `RUN`s against the reference. It removes the dynamic monitor
title and the final separator before `Ready`, converts CRLF to LF, and
preserves program spacing and diagnostic text. Pass `--output` with a new path
to record a separate capture.

[manual-if]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=108
[manual-unless]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=109
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
