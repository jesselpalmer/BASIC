# Selected MA2 PRINT USING integer images

The selected `basic-plus-v4a12-ma2` profile supports integer images. The October 1972 [BASIC-PLUS Language Manual](https://www.bitsavers.org/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf),
section 10.4.1, describes numeric `#` fields, right justification, printable
image literals, percent markers when a field is too narrow, and a terminal
semicolon that keeps the cursor on the current line. For example, this selected
program prints `ROW:  17 | -4!` followed by a newline:

```basic
10 B$="ROW: ### | ##"
20 A=17
30 PRINT USING B$,A,-4;
40 PRINT "!"
50 END
```

`PRINT USING` can be a THEN or ELSE arm, including on an LF CR continued row.
The colon successor follows the ordinary inline IF scope. A final semicolon
carries the formatted text into the next PRINT on the same output line. The
selected grammar requires commas after the image and between values.
[Archive branch and cursor probes](rsts-v4a-ma2-print-using.md#inline-conditionals)

The image requires one earlier unguarded string literal assignment to `B$`.
Assignments in conditional arms and conditional colon successors count as
writes, as does `READ`. Admission checks the entire source, including both
arms, and requires that this definition be the only write to `B$`.
An image must have one through 72 characters, one to six consecutive `#` per
numeric field, one value per field, and only ASCII letters, digits, blanks,
colon, semicolon, equals, slash, vertical bar, parentheses or question mark in
literal positions. The field widths follow the manual's six significant digits
for the two-word math package. The selected formatter consumes signed 16-bit
integers exactly. It right-justifies values within their fields. An overflow
prints `%` and the full signed integer, with a leading space for positive
values and a trailing space for every overflowed value. The trailing space
occupies a column even at the end of the image or before the next PRINT after
a semicolon. Before writing, the runtime checks the completed text against
the 72-column margin and rejects the whole statement if it would cross it.

Fractional values, decimal images, string fields, asterisk/dollar/comma masks,
exponents, image reuse, dynamic image assignments, and device output remain
outside this selected policy. Unsupported images reject at source admission
before any program effects. A dynamic unsupported value rejects its complete
PRINT before the cursor or host output advances. Earlier successful statements
retain their effects. The public native parser/runtime continue to use their
own documented bounded [PRINT USING contract](print-using.md).
The archive also records value separators and images outside the selected subset.
[PRINT USING archive probes](rsts-v4a-ma2-print-using.md)
