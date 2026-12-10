# Internal BASIC-PLUS string relations

The pure internal helper uses a bounded alphabetical ordering by default.
The selected V4A-12 MA2 runtime selects unsigned byte ordering for its
conditional expressions.

## Primary evidence

Visually rechecked the [October 1972 BASIC-PLUS manual](https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf),
SHA-256 `684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`:

- Section 5.1.5 and table 5-1, printed 5-4/5-5 (one-based PDF 70/71), define
  the six string relations by alphabetical sequence, ignore trailing blanks,
  and pad the shorter operand with blanks. The null string equals all-blank
  strings and precedes other strings.
- Table 5-2, printed 5-6 (PDF 72), gives byte codes and explicitly states that
  values N and N+128 remain unequal even where a terminal displays them alike.

The manual documents alphabetical ordering and padding. Its collation
description leaves the order of control, punctuation, digit, lowercase
and high-bit bytes unspecified.

## Default conformance subset

Reuse the [existing byte-string helper boundary](string-conformance.md): both
operands must be strings of at most 32767 code units, with every code unit in
0..255. Validate both complete operands before computing any relation.

For `=` and `<>`, all validated byte strings are accepted. Only ASCII blank
(code 32) padding is ignored; tabs, controls, null characters, lowercase and
high-bit characters stay distinct. Empty and any number of ASCII blanks compare
equal. This does not trim leading or embedded blanks.

For `<`, `<=`, `>`, and `>=`, the closed conformance subset accepts uppercase
letters A..Z and ASCII blanks only. Compare alphabetically at the first unequal
character after conceptual blank padding, with a blank preceding a letter.
Other valid bytes return an immutable `comparison-domain` unsupported outcome,
including if they occur after an earlier unequal prefix.

Return the existing internal logical word representation: -1 for a true
relation, 0 for false, wrapped in immutable value results. Invalid operator
spellings and malformed host argument types throw instead of coercing. The
operation computes the relation from its supplied operands and collation mode.

## Selected V4A-12 MA2 conditions

In the selected runtime, all six relations compare unsigned byte values at the
first unequal position after conceptual blank padding. The `STRPAD` and
`BYTEOR` probes preserve two matching RUNs of the spacing, control and high-bit
cases, including comparisons of every adjacent pair from byte 0 through
byte 255. Both operands retain the helper's length and byte-range checks.
[V4A-12 MA2 string ordering evidence](rsts-v4a-ma2-logical.md#string-ordering)

## Independent verification

Assert all six operators for before/equal/after examples, manual YES/YES-blank
equivalence and empty/all-blank cases. Exercise leading and embedded blanks,
prefixes, every uppercase-letter pair, byte equality including 0/128 and 65/193,
and unsupported ordering bytes in either operand and after an early difference.
Cover exact/over-limit lengths, malformed types/operators, immutable outcomes,
independent calls and native exact equality/ordered-string rejection. Run the
full quality/package gate; integration still requires Linux/macOS distribution
validation. Passing relations closes no game or public profile gate.

The [bounded string-value stage](basic-plus-string-values.md) adds byte-preserving
concatenation and boolean predicate binding through the shared comparison
owner. It uses the default conformance ordering.
