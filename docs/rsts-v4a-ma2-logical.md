# Logical conditions on archived RSTS V4A-12 MA2

Seventeen synthetic BASIC-PLUS programs exercised logical conditions on the
reconstructed `RSTS V4A-12 V4A12MA2` image. The terminal reference preserves
each source row, exact entry responses and LIST text, and two matching RUN
bodies per program. It keeps terminal carriage returns, line feeds, and
spaces. The observations below apply to this V4A-12 build.
[Terminal reference](rsts-v4a-ma2-logical-reference.json) ·
[V4A build](rsts-v4a-build.md) · [Logical compatibility #124][issue]

## Conditions and word values

| Probe    | Archived observation                                                                                                                                                                                                                                          |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `TRUTH`  | An explicit word condition takes the false branch for 0 and the true branch for both −2 and 2. `4% AND 2%` is false, `6% AND 3%` is true, and `4% OR 2%` is true. NOT reverses the truth of a compound condition.                                             |
| `CMPPNT` | Conditions combine all six numeric relation spellings (`=`, `<>`, `<`, `<=`, `>`, `>=`) on the tested floating variables. The tested true and false relations also participate in bit masks inside IF.                                                        |
| `RELWRD` | In an enclosing IF comparison, `(A<B)` compares equal to −1 and `(A>B)` to 0 for `A=2.` and `B=3.`. Masking those results with `6%` gives 6 and 0. `NOT 32767%` compares equal to −32768.                                                                     |
| `BINVAL` | Inside conditional comparisons, `6% AND 3%` is 2, `6% OR 3%` is 7, `6% XOR 3%` is 5, `6% IMP 3%` is −5, `6% EQV 3%` is −6, and `NOT 5%` is −6. `0% XOR 0%` is 0, while the tested IMP and EQV on two zero words each give −1. `(NOT 32767%) OR 1%` is −32767. |
| `WORDIF` | `IF 6% AND 3` and `IF 4% OR 2` accept the later bare whole operands and take their true arms. Words assigned from `1.9`, `-1.9`, and `-.5` participate in the shown OR, AND, and NOT conditions. `NOT -1%` takes the false arm.                               |
| `STREL`  | String relations within compound IF conditions select the expected arms for the tested equal, unequal, and ordered single-character strings.                                                                                                                  |
| `COMPAK` | Compact `IFA%ANDB%THEN`, `IFNOT(8.=8.AND3.<4.)THEN`, `IF1<2AND3<4THEN`, and `IF4%OR2%THEN` enter and execute. LIST preserves the submitted spelling.                                                                                                          |
| `MODIFY` | A logical condition can guard PRINT with IF or UNLESS and an assignment with IF. The two PRINTs run, and the false assignment guard leaves the earlier stored value 12 intact.                                                                                |

These word results concern calculations within a conditional expression.
PRINT and assignment positions have their own entry rules. See the
[`VALOFF` position probes](#operand-kinds-and-statement-positions).

## String ordering

In `STRPAD`, the shorter string is padded with ASCII blanks. This makes
`"A"` equal to `"A "` and the empty string equal to a blank. A padded blank
sorts before `!`, and byte 0 sorts before a blank. Bytes 129 and 130 sort in
ascending order, and byte 255 sorts after byte 127.

`BYTEOR` checks every adjacent pair from byte 0 through byte 255 with
`CHR$`. Both RUNs finish the loop and print `BYTE ORDER` from a compound
condition that tests byte 0 against a blank and byte 255 against byte 127.
[Internal and selected string relations](string-relation-conformance.md)

## Precedence and grouping

`BINDIF` checks arithmetic before relations, relations before NOT, NOT before
AND, and AND before OR. Explicit grouping exercises the alternative result in
each pair. `BINLEV` tests more operator pairs in IF. `REVCHK` adds reverse
order cases that distinguish precedence from left association.

| Expression in the condition | Value | Explicitly grouped alternative | Value |
| --------------------------- | ----: | ------------------------------ | ----: |
| `1% OR 2% XOR 3%`           |     0 | `1% OR (2% XOR 3%)`            |     1 |
| `1% XOR 2% OR 1%`           |     3 | `1% XOR (2% OR 1%)`            |     2 |
| `0% IMP 0% IMP 0%`          |     0 | `0% IMP (0% IMP 0%)`           |    −1 |
| `4% XOR 2% AND 1%`          |     4 | `(4% XOR 2%) AND 1%`           |     0 |
| `4% OR 2% IMP 1%`           |    −7 | `4% OR (2% IMP 1%)`            |    −3 |
| `0% IMP -1% EQV 0%`         |     0 | `0% IMP (-1% EQV 0%)`          |    −1 |
| `1%=2%+1%`                  |     0 | `(1%=2%)+1%`                   |     1 |
| `4% IMP 2% XOR 1%`          |    −5 | `(4% IMP 2%) XOR 1%`           |    −6 |
| `0% EQV 0% IMP 1%`          |     0 | `(0% EQV 0%) IMP 1%`           |     1 |

The paired outcomes support left association between OR and XOR and between
the repeated IMP operations shown. The added rows distinguish arithmetic
before relations, XOR before IMP, and IMP before EQV from a left-associated
parse. The tested OR/IMP spelling groups as `(4% OR 2%) IMP 1%`.

## Operand kinds and statement positions

`MODOFF` records `ILLEGAL MODE MIXING` when entering `IF 6 AND 3%`,
`IF 6% AND 3.0`, `IF NOT 5`, `IF NOT -.5`, and `IF 2.9 OR 4.9`.
Bare floating conditions `IF .5`, `IF 1`, `IF 1.`, and `IF A` with an
ordinary numeric variable report `ILLEGAL CONDITIONAL CLAUSE`. Alongside the
accepted right operands in `WORDIF`, these examples establish the operand
order and kind boundary for the tested spellings.

`VALOFF` records the exact rejected logical and relation value positions.
All six tested operator spellings in ordinary PRINT report `SYNTAX ERROR`.
PRINT of a numeric relation also fails with or without parentheses. Word
assignments of logical and relational expressions report either
`MODIFIER ERROR` or `SYNTAX ERROR` at the recorded labels. LIST marks the
invalid source rows with `?`. RUN in both rejection programs prints
`BEFORE` and stops at the first marked line with `ILLEGAL STATEMENT`.

The V04B-17 archive accepts the overlapping assignment and PRINT forms in
its relations-as-values and words-and-conversion programs. The V04B reference
also shows arithmetic on relation results inside PRINT. Its condition and
operand-order programs match the V4A
`TRUTH` and `ORDERS` bodies after normalizing line endings. Treat these as
verified agreements and differences between the two captured builds.
[V04B logical-expression evidence](rsts-v4b-logical.md)

## Evaluation order and faults

The multiline word function in `ORDERS` appends its argument to a counter
and returns that argument. The right operand runs after the fixed false
left operand of AND and after the fixed true left operand of OR. The
traces are 1 and then 12. Two function operands produce traces 34 for AND
and 56 for OR, showing one call per operand in left-to-right order.

In `EAGRHS`, both `0% AND SQR(-1)>0` and `-1% OR SQR(-1)>0` reach the
negative square root. The error handler prints `ERR=54` with `ERL=20` and
then `ERL=30`. Each `RESUME` follows the recorded recovery path to the
next probe or the final `AFTER` output.
[V4A error-handler evidence](rsts-v4a-ma2-errors.md)

The selected profile replays all fifteen accepted listings. Logical
conditions work in IF and in the top-level PRINT and assignment conditional
modifiers. Each logical operand accepts one unparenthesized relation. Group a
relation with parentheses to use its result in an enclosing relation.
Function arguments, array subscripts, ordinary PRINT items and
assignment values still use their existing expression grammars. Use `NOT`
with a parenthesized operand for repeated negation. A separate archive check
rejected `IF NOT NOT 1%` and took the true arm of `IF 1% AND NOT NOT 0%`.
The selected profile rejects adjacent unparenthesized `NOT` operators and
preflights rejected rows before allowing output or state changes.
[Historical integer design](integer-semantics.md) ·
[Selected language behavior](language-v1.md#if-and-goto)

## Replay

Use Python with `pexpect` 4.9.0, the pinned SIMH build, and the raw
pre-REFRESH RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-logical.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The verifier checks the disk hash and build identity, boots a private disk
copy with Ethernet disabled, and checks each entry response, LIST, and
both RUN bodies against the reference.

[issue]: https://github.com/jesselpalmer/BASIC/issues/124
