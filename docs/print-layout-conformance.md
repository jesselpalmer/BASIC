# Internal BASIC-PLUS PRINT layout conformance

Design for #119/#116, recorded before implementation. This pure internal layer
does not activate a historical profile, add public PRINT syntax, or alter native
output. It handles settled layout operations after expression evaluation.

## Primary scan evidence

Visually checked §3.3.2, printed pages 3-6 through 3-9 (one-based PDF pages
33 through 36) of the October 1972 [BASIC-PLUS manual](https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf),
SHA-256 `684b54d7218a2fb581bf324b175c1e37dc609e718218a81a51b22c31a1e936bd`.
The same manual's printed page 10-14 (§10.4.3) defines TAB(X).

| Location | Settled rule                                                                                                                                                              |
| -------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| 3-6      | A number has a leading sign position (blank or minus) and a trailing blank. Bare PRINT ends a line.                                                                       |
| 3-7      | A 72-character terminal has five zones of 14 columns. A comma advances to the next available zone; the sixth entry begins a new line. Consecutive commas skip zones.      |
| 3-7/3-9  | A final comma suppresses the statement's final newline and leaves subsequent output in the next zone.                                                                     |
| 3-8      | Semicolons add no separator spaces. A comma moves at least one column, possibly onto a new line. Strings receive no added leading or trailing blanks.                     |
| 3-9      | A final semicolon also suppresses the statement's final newline.                                                                                                          |
| 10-14    | TAB(X) moves forward with spaces to zero-based column X; if the print head is already past X, it emits no spaces. A standard Teletype has printable columns 0 through 71. |

The manual notes more zones on terminals wider than 83 columns. This first
conformance layer deliberately selects the documented 72-column configuration;
it does not infer terminal width from the host. Its zone starts are zero-based
columns 0, 14, 28, 42 and 56. Its cursor is the column of the next character,
0..72 inclusive. A comma always advances beyond the current cursor: a cursor
already at column 14 advances to 28. A comma beyond the fifth zone emits one
logical newline and sets the cursor to zero. Logical newlines use `\n`; eventual
host adapters own terminal CR/LF encoding.

## Closed implementation subset

The layout accepts printable ASCII and BEL text, comma, semicolon, bounded TAB
positions and an internal integer operation limited to -46500..46500. The
selected formatter supplies ordinary numeric fields as text. Integer zero has
no negative-zero encoding. TAB positions are accepted only as integral 0..71
values. Fractional and out-of-range arguments require a later profile event
policy. The selected ordinary PRINT boundary maps verified high-bit
printable bytes and BEL to the layout's ASCII domain. Other controls and
terminal movement sequences remain outside that domain.
[Character-code terminal evidence](rsts-v4a-ma2-character-codes.md#ascii-len-and-print)

The operation list permits consecutive separators so the manual's skipped-zone
behavior can be checked. The selected source candidate accepts consecutive commas
between ordinary PRINT items, preserving each physical location and passing the
extra commas to this layout. Leading separators and a final run of multiple commas
remain unsupported. A final ordinary item or an empty list emits one newline.
A final separator suppresses that extra newline.

## Selected ordinary PRINT margin

The [archived WAR session](war-rsts-reference.json) from V4A-12 MA2 and V04B-17
shows ordinary `PRINT` dividing text at column 72, including text following a
trailing semicolon on a previous statement. The card-score output also puts a
formatted integer's trailing blank on the next line when its last digit fills
column 72. BEL occupies no column in the archived score lines.

Selected ordinary `PRINT` uses one logical newline before the next printable
character when the cursor is already at 72. A row that ends exactly at 72 adds
only the statement's normal terminating newline. With a trailing semicolon the
cursor stays at 72 until a later printable character or line change. BEL is
emitted at its original position and leaves the cursor unchanged. After a
wrap, TAB and comma use the new row's cursor. The layout's default margin
policy still requires each item to fit the remaining space. Selected `PRINT
USING` uses that policy.

Allow at most 4096 operations and 65536 output characters per call, checking
sizes before padding/output allocation. Return a frozen completed text/cursor
pair or an explicit frozen unsupported outcome, with no partial text. Malformed
host argument types/operators throw TypeError and an invalid initial cursor
throws RangeError. Input operations are not mutated or retained. No Host call,
runtime state, instruction, Step or asynchronous ownership is introduced by the
pure layout. TAB pads only when its target exceeds the current cursor, without
moving backward or wrapping. The selected candidate now binds top-level
`PRINT TAB(X)` as a print control with one numeric MA2 expression, distinct from
native TAB array/name parsing. Whole-source admission rejects malformed and
literal out-of-domain positions before effects; a dynamic invalid position
rejects its complete PRINT without a partial host write. The historical error
continuation policy remains unsettled.

Traversal uses the initially checked array length and numeric indices, ignoring
caller iterators. Each payload is read once so validation and formatting consume
the same value even when callers supply accessors.

## Verification and remaining integration

Independently assert the manual's `3,2,5,6,1,-1` five-zone wrap and `1,2,,3`
skipped-zone examples. Check semicolon packing, trailing separators across calls,
bare PRINT, empty text, signs/zero/endpoints, exact zone boundaries, fifth-zone
transition, cursor validation and atomic margin/resource failures. Assert native
compact numeric output, existing names and native comma rejection remain intact.
Test selected margin splits, exact fits, BEL, cursor carry and wrap-induced
output limits. Run the full quality/package gate plus Linux/macOS
browser/archive validation.

Selected ordinary `PRINT` formats stored MA2 numbers before submitting their
text and punctuation to this layout. [Archived V4A floating-point PRINT probes](rsts-v4a-ma2-float-print.md)
record the decimal formatting and numeric fields at comma boundaries. Selected
[bounded integer PRINT USING images](selected-ma2-print-using.md) also use this
layout. Arbitrary terminal widths, other terminal controls, other `PRINT USING`
forms and complete corpus outcomes remain open under the #109 release gate.
