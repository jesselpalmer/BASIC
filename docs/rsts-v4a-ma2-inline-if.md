# Inline conditionals on RSTS V4A-12 MA2

Twenty-eight authored BASIC-PLUS programs exercised inline `IF`, logical line
scope, `ELSE`, and the backslash spelling on `RSTS V4A-12 V4A12MA2`. The
reference preserves the exact terminal keys, entry responses, LIST bodies, and
two RUN bodies per program. Both RUNs agreed within every probe.
[Terminal reference](rsts-v4a-ma2-inline-if-reference.json) ·
[V4A build](rsts-v4a-build.md) · [Branching issue #118][issue] ·
[Transfer issue #126][transfers]

## THEN and colon scope

| Probe              | Archive observation                                                                                                                                                                                                                                                           |
| ------------------ | ----------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `IFTRUE`, `IFASGN` | True inline `THEN PRINT` runs its colon successor. A false `THEN LET` skips the assignment and its colon successor. True `THEN` with an implied assignment updates the variable and runs the following PRINT.                                                                 |
| `IFPREF`           | A PRINT before the colon and false IF has already executed. The false IF skips its own PRINT and the remaining statement on the same numbered line.                                                                                                                           |
| `IFNEST`           | `THEN IF` with two true conditions assigns and prints. An inner false condition under a true outer condition, and a false outer condition, each skip the assignment and colon PRINT. The subsequent numbered PRINT sees the original assigned value.                          |
| `IFCONT`, `IFSPLT` | A false IF skips a colon successor on a continued row. A true IF reaches its continued successor. The body may start on the next physical row immediately after `THEN` when the source is entered with LINE FEED. LIST preserves LF CR within each numbered line.             |
| `IFGOTO`, `IFCALL` | True `THEN GOTO` takes its target without executing its colon successor. `THEN GOSUB` returns to the colon successor. A false `THEN RETURN` skips both RETURN and the colon PRINT. A true `THEN RETURN` returns to the caller without printing its following colon statement. |

## ELSE and continuation

| Probe              | Archive observation                                                                                                                                                                                                      |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `IFELSE`, `IFELNO` | ELSE is accepted after an inline statement and after a literal line target. The statement form takes its true branch and the numbered form takes its false target.                                                       |
| `GTELSE`, `GSEARL` | Direct `IF … GOTO` can take an `ELSE` statement. A `GOSUB` in the earlier THEN clause returns to the next numbered line and skips the ELSE clause and its colon successor.                                               |
| `IFELTL`           | A completed true THEN branch moves to the next numbered line. The ELSE branch can run the colon successor that follows it.                                                                                               |
| `IFELNS`, `IFELDB` | A lone ELSE associates with the inner unmatched IF. An ELSE after the inner THEN/ELSE pair can serve the outer IF. The three double-ELSE paths print `A`, `E`, and `I`, followed by the next numbered output.            |
| `IFELLF`           | ELSE itself can begin a row continued with LINE FEED. The false branch prints its colon successor. The true branch advances to the next numbered line.                                                                   |
| `IFELCO`           | An ordinary statement separated by a colon before ELSE produces `END OF STATEMENT NOT SEEN` at entry on both variants. LIST prefixes both lines with `?`. RUN stops at the first rejected line with `ILLEGAL STATEMENT`. |

## Decimal literals before ELSE

`ELNUM` stores `123451` from `.0123451` immediately before `ELSE` on the same
physical row. `(.0123451)` keeps its fractional value. The decimal accumulator
still keeps its usual seven significant digits when scanning the fractional part.
An explicit exponent, a following operator, or a row continuation before `ELSE`
preserves the ordinary scaling. `ELTYP` confirms the same rule with a typed
comparison and `SQR(2)` in the output. `ELTGS` covers compact `ELSE`, an inner
branch before an outer `ELSE`, and a decimal as the last operand in a sum. LIST
preserves the original literal spelling in every case.

## Omitted closing quotes

`OPTHEN` and `OPELSE` omit a closing quote in a `PRINT` branch. `OPLET` and
`OPASGN` do the same in explicit and implied string assignments. `OPLFEL` starts
`ELSE PRINT` on a continued row. Each program prints `OPEN`. In `OPADJ`, an
adjacent open string ends at the LF CR row break. A semicolon on the continued
row keeps the next numbered `PRINT` on the same output line, producing
`HEADOPENTAIL`. LIST preserves all six omitted delimiters.

## Backslash separator

`BACKSL` tests a backslash directly between two PRINT statements. `IFBKSL`
tests it between PRINT statements following inline `THEN`.
The V4A-12 MA2 archive reports `ILLEGAL SYMBOL` at entry on all three
backslash rows, including the row with a false condition. LIST prefixes each
invalid row with `?`. RUN prints the preceding numbered output and then reports
`ILLEGAL STATEMENT` on reaching the first invalid row. The colon probes above
provide the corresponding accepted statement sequences.

The printed AWARI description identifies DIGITAL PDP-11 BASIC and describes
inline THEN. Its printed listing includes backslashes. This archive establishes
what this reconstruction accepts and leaves the book listing's exact interpreter
revision open. [AWARI description][awari-description] ·
[AWARI listing][awari-listing]

## Selected profile

The selected `basic-plus-v4a12-ma2` profile accepts the 25 archive-accepted
listings above, including explicit LF CR continued rows. Inline branches can
contain a literal target, assignment, ordinary `PRINT`, bounded integer
`PRINT USING`, another `IF`, `GOTO`, `GOSUB` or `RETURN`. The condition and its
chosen statement each count as one Step and one instruction. A literal target
transfers within the condition's instruction. The profile preflights both arms
before running any statement.

A colon before `ELSE` or a backslash between statements reports
`UNSUPPORTED_LEXICAL_FORM` before execution. The profile applies the archived
decimal scaling rule before `ELSE` and supports the physical row endings for
open strings described above. [Language reference](language-v1.md#if-and-goto) ·
[Native inline conditionals](inline-conditionals.md) ·
[Archive continuation evidence](rsts-v4a-ma2-continuation.md) ·
[Integer `PRINT USING`](selected-ma2-print-using.md)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 image with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[V4A build](rsts-v4a-build.md) ·
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-inline-if.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The verifier boots a private copy of the hash-checked disk with Ethernet
interfaces disabled and compares the entry responses, LIST text, and both
RUN bodies without normalizing terminal line endings or spacing.

[issue]: https://github.com/jesselpalmer/BASIC/issues/118
[transfers]: https://github.com/jesselpalmer/BASIC/issues/126
[awari-description]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=20
[awari-listing]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=21
