# BASIC native language reference — provisional 1.0

This is the authoritative reference for the **currently implemented native dialect**.
It is not the final 1.0 compatibility scope. The
[classic-game roadmap](classic-games-roadmap.md) adds required source-verified
profiles/features before release; none is implemented by this planning change.
The [README](../README.md) covers installation and quick starts;
[terminal editing](terminal.md) documents session workflows. This reference defines current behavior;
publication status and exact candidate evidence are recorded in the
[release readiness issue](https://github.com/jesselpalmer/BASIC/issues/109).

This project defines a small, line-numbered BASIC dialect for writing text
and graphics programs. It does not claim QBasic, GW-BASIC, or another BASIC's
compatibility.
The terminal, embeddable API, and browser use the same parser and runtime.
Graphics require an optional drawing capability provided by the browser host.
Keyboard functions similarly require queued or held-key host capabilities;
the browser captures keys only on its focused game surface.

The [support and compatibility policy](compatibility.md) describes current public
language/API boundaries and reserved names. Final profile/API design must precede
the 1.0 freeze; current valid native programs must retain their meaning.

## Programs and source text

- A program has one or more colon-separated statements per numbered line.
  Labels are decimal integers
  from **1 through 65535**. Leading zeros are allowed and do not change identity:
  `010` and `10` name the same line. Labels such as `10abc`, `1.5`, `-10`, `0`,
  and `65536` are errors.
- A label and its statement are separated by at least one space or tab. Leading
  and trailing spaces/tabs are allowed. Blank lines are ignored; LF and CRLF
  line endings are accepted. Whitespace inside strings is preserved.
- Execute in numeric label order, regardless of source-file order. Reaching the
  end of that order completes the run normally.
- Files must not contain duplicate labels. In the interactive editor, entering
  an existing label replaces that line intentionally.
- A bare label is an editor deletion command. It is not a valid file statement.
- Keywords, function names, and variable names are case-insensitive. String
  values and filenames retain their original case.
- `REM` consumes the rest of its line as a comment, without interpreting quotes,
  punctuation, or keywords in that text. An empty comment is valid.
- Colon sequences preserve each member's physical source span and execute one
  statement at a time. GOTO enters the target line at its first statement; END
  stops the run immediately. A false IF without ELSE skips its physical line.
  Strings, REM text and USING templates retain literal colons. Empty/trailing
  separators, apostrophe comments and backslash separators are unsupported.
  See [statement sequences](statement-sequences.md) for limits and details.

The editor retains source text for each stored line. `LIST` and `SAVE` arrange
lines by numeric label. Runs use an immutable snapshot: later edits affect the
next run, not an execution already in progress.

## Values, names, and expressions

Explicit [native arrays](arrays.md) support `DIM A(64), BOARD(7,7), NAMES$(2)`,
indexed expressions and assignments with optional LET. Bounds are literal,
nonnegative integers, include zero, and declarations apply to the complete
program before execution. Numeric/string elements start at 0/empty string;
scalars keep their existing undefined-name behavior and separate storage.
Indices must be safe integers within bounds. Native has no implicit dimensions,
`%` arrays, square-bracket access or MAT yet. Indexed INPUT and READ reuse the
same explicit declaration and index rules. DIM remains a valid
scalar name outside its declaration form. See the array contract for resource
caps, evaluation order, preflight diagnostics and bounded observations.

There are two value types: finite numbers and strings. Numbers use JavaScript's
IEEE 754 double-precision arithmetic; decimal fractions need not be exact.
Variables are not initialized implicitly. Reading an undefined name is an error.

Names start with an ASCII letter, followed by zero or more ASCII letters or
digits. A final `$` marks a string variable: `NAME$`, `A1$`. Other variables are
numeric: `SCORE`, `N2`. Reserved keywords and built-in function names cannot be
variable names. Names have no significant-length truncation.

Assigning a string to a numeric variable or a number to a `$` variable is a type
error. There is no implicit conversion between numbers and strings.

### Literals

Unsigned decimal literals have the form `digits[.digits]` or `.digits`; a trailing
decimal point is also allowed. An optional E/e exponent has an optional sign and
one or more digits: `1E-3`, `8.84361E-04`, `.5e+2`, `1.e2`. A leading sign is a
unary operator. Hexadecimal, binary, `NaN`, `Infinity` and incomplete exponents
are outside the native grammar. Conversion uses finite IEEE doubles: overflow
rejects, while subnormal values and underflow to zero are permitted. Labels,
jump targets and DIM bounds still require plain decimal integers.

Strings are enclosed in double quotes. Double a quote to include it:

```bas
10 LET MESSAGE$ = "She said ""hello""."
20 PRINT MESSAGE$
```

Backslashes are ordinary characters, not escapes. Strings do not span physical
lines. An unterminated string is a syntax error.

### Operators and functions

| Precedence, highest first      | Meaning                             | Associativity     |
| ------------------------------ | ----------------------------------- | ----------------- |
| Parentheses and function calls | Group or evaluate a built-in        | Explicit grouping |
| `^`                            | Numeric exponentiation              | Left              |
| Unary `+`, `-`                 | Numeric identity and negation       | Right             |
| `*`, `/`                       | Numeric multiplication and division | Left              |
| `+`, `-`                       | Numeric addition and subtraction    | Left              |

Binary `+` also concatenates **two strings**. All other arithmetic requires two
numbers. `"Score: " + 3` is an error; use `PRINT "Score: "; 3` instead. Division by
zero and every non-finite numeric result are errors. Powers bind before unary
minus: `-2^2` is `-4`, `(-2)^2` is `4`, and `2^3^2` is `64`. A sign after `^`
applies to that operand: `2^-2^2` is `0.0625`. Negative bases require integer
exponents; zero to a negative power errors, and native `0^0` is `1`. See the
[numeric contract](numeric-expressions.md) for domains and limits. No JavaScript
`eval` is used.

| Function | Contract                                                                                               |
| -------- | ------------------------------------------------------------------------------------------------------ |
| `ABS(x)` | One numeric argument; returns its absolute value.                                                      |
| `INT(x)` | One numeric argument; floors toward negative infinity. `INT(-1.6)` is `-2`.                            |
| `RND()`  | No arguments; returns a number `>= 0` and `< 1`. The host supplies randomness so tests can control it. |

`INKEY$()` consumes one queued logical key or returns `""`;
`KEYDOWN(name)` returns numeric 1 or 0 for a held logical key. The latter
requires a string name, case-insensitively from `A`..`Z`, `0`..`9`, `UP`, `DOWN`,
`LEFT`, `RIGHT`, `ENTER`, and `SPACE`. Escape remains Stop. See the
[keyboard contract](keyboard.md) for focus, queue limits, host capabilities
and diagnostics. Both functions are reserved and require keyboard support.

Parentheses are required in all function calls. Unknown functions, wrong arity,
and wrong argument types are errors. The runtime starts each run with fresh
variables; it does not promise to restart the host's random sequence.

Comparisons appear only in `IF`. Numbers support `=`, `<>`, `<`, `<=`, `>`, `>=`.
Strings support exact, case-sensitive `=` and `<>`. Mixed types are errors.
There is no Boolean variable type, comparison-as-value, chained comparison,
`AND`, `OR`, or `NOT` in the current native dialect.

## Statements

In these forms, `expression` follows the rules above, `variable` is a name, and
`line` is a literal valid line label. Square brackets describe optional syntax;
they are not written in a program.

| Statement        | Form and behavior                                                            |
| ---------------- | ---------------------------------------------------------------------------- |
| Assignment       | `[LET] variable = expression`; `LET` is optional.                            |
| Output           | `PRINT [items] [;]`; expression/separator rules below.                       |
| Formatted output | `PRINT USING template, value [, value ...] [;]`; bounded format contract.    |
| Input            | `INPUT ["prompt";] target [, target ...]`; scalar or explicit array targets. |
| Line input       | `INPUT LINE target`; one raw string scalar or declared string-array element. |
| Program data     | `DATA literal [, literal ...]`; final statement on its physical line.        |
| Read data        | `READ target [, target ...]`; numeric/string scalars or DIM arrays.          |
| Rewind data      | `RESTORE`; reset the shared run-owned data cursor to the beginning.          |
| Wait             | `WAIT expression`; yield for a duration in milliseconds.                     |
| Conditional      | `IF comparison THEN branch [ELSE branch]`; a label or inline statement.      |
| Computed branch  | `ON expression GOTO/GOSUB label [, label ...]`; one-based truncated index.   |
| Subroutine call  | `GOSUB line`; literal target, shared values, bounded call stack.             |
| Return           | `RETURN`; resume at the real instruction following the caller.               |
| Jump             | `GOTO line` or `GO TO line`; literal targets only.                           |
| Loop start       | `FOR variable = expression TO expression [STEP expression]`.                 |
| Loop end         | `NEXT variable`; the variable is required.                                   |
| Comment          | `REM [any remaining text]`.                                                  |
| Pen color        | `COLOR expression`; select an integer palette index from 0 through 15.       |
| Pixel            | `PSET expression,expression`; draw one logical pixel.                        |
| Segment          | `LINE expression,expression,expression,expression`; draw a line segment.     |
| Circle           | `CIRCLE expression,expression,expression`; draw a circle outline.            |
| Clear            | `CLS`; asks the host to clear text and graphics.                             |
| Completion       | `END`; finishes the run normally and returns control to its host.            |

Unknown statements, extra arguments, and unconsumed tokens are syntax errors.
`CLS` and `END` take no operands. Keywords inside strings are ordinary text.

### Assignment and common classic spellings

Scalar assignment accepts either `LET SCORE = 3` or `SCORE = 3`, including
string variables. `GO TO` is an alias for `GOTO` at statement position; GO
remains an ordinary variable in `GO=2`, `LET GO=2` and `PRINT GO`.
These documented spellings are compatible native extensions, not a historical
profile or permission to guess keywords. PRI, INP, GOT, general keyword splitting
and compact label/statement text remain unsupported. Source spelling and spans
are retained; `LIST` and source export do not insert LET or collapse GO TO.

### Graphics

`COLOR`, `PSET`, `LINE`, and `CIRCLE` use a fixed 320 × 200 canvas and a
16-color palette. Numeric arguments evaluate left to right; coordinates and
radii round to the nearest safe integer, with halves toward positive infinity.
The complete syntax, diagnostics, palette and optional host capability are
defined in the [graphics contract](graphics.md). Hosts without drawing support,
including the terminal, report `GRAPHICS_UNAVAILABLE` at an executed graphics
statement.

### WAIT

`WAIT expression` requires a finite number from 0 through 2147483647, inclusive.
Positive fractions round upward to whole milliseconds; zero still yields to a
host task. Negative or larger values report `INVALID_WAIT_DURATION`. Timing is
approximate, and Stop cancels the pending timer. Use the asynchronous library
methods; synchronous execution reports `ASYNC_WAIT_REQUIRED`. The browser
presents buffered drawing before starting the timer. See
[WAIT and animation](wait.md) for host and debugger contracts.

### Computed dispatch

`ON expression GOTO label,...` and `ON expression GOSUB label,...` evaluate the
numeric selector once, truncate toward zero and require an index from 1 through
the list length. An out-of-list index reports DISPATCH_RANGE; it never falls
through. Each list has 1..4096 literal targets in native range 1..65535; every
target must exist before execution, including unselected/dead targets. Duplicate
targets are valid. Selection and transfer cost one instruction. GOSUB saves the
prepared continuation, including inline-clause scope and same-line returns.

ON/GOSUB/ERROR remain ordinary native scalar/array names. ON-array assignments
and grouped selectors are distinct: a matching `)` followed by `=` identifies
assignment. Native `ON ERROR GOTO ...` uses ERROR as a selector variable and
installs no error handler. GO SUB, ON ... GO TO, GOTO expression OF lists and
compact spelling are outside the native grammar. See
[the native contract](computed-dispatch.md).

The selected BASIC-PLUS profile also supports these ON forms, including compact
spellings. [Selected MA2 computed dispatch](selected-ma2-dispatch.md)

### Selected BASIC-PLUS error handlers

Top-level `ON ERROR GOTO label` installs a handler for signed-word conversion
failures in `CHR$` (error 51), malformed numeric fields during indexed INPUT
(error 52), negative square roots (error 54), and out-of-range array subscripts
(error 55). `ON ERROR GOTO 0` disables it. Inside an active handler, this
reissues the original diagnostic
at the faulting location and ends the run. `ERR` and `ERL` are read-only
signed-word expressions for the last trapped error number and its numbered
line. They start at zero on each run.

`RESUME` and `RESUME 0` require an active error and restart its numbered line
from the first statement. `RESUME label` jumps to the given label even with no
active error. Both forms end the active handler and keep the registers readable.
An indexed INPUT with a malformed field retries inside an active handler.
Other faults inside an active handler follow the runtime diagnostic path.
All nonzero targets must exist before execution.
[Archive observations and selected runtime policy](rsts-v4a-ma2-errors.md)

### Selected BASIC-PLUS numeric functions

`DEF FNA(X)=expression` defines a numeric function named `FNA` through `FNZ`
with one single-letter numeric parameter. `%` on the function name selects a
signed 16-bit result. `%` on its parameter selects a signed 16-bit parameter.
`FNA` and `FNA%` are distinct definitions. Put each definition on its own
numbered line.

A call evaluates its argument once and binds it for the duration of the call.
Other variables read their current program values. Numeric values passed to a
`%` parameter or returned from a `%` function truncate toward zero. A result
outside -32,768 through 32,767 reports `MA2_INTEGER_CONVERSION` on the
converted expression. An unsuffixed parameter or result uses MA2 floating
words. Each instruction can evaluate up to 4,096 function-body expression
nodes across its calls. Exceeding that limit reports `FUNCTION_LIMIT` at the
call site.

For example, `DEF FNA%(I%)=I%+2%` increments a signed word. The interpreter
starts each expression, including a DEF body, in floating literal mode.
Reading a `%` scalar or formal, an explicit word literal such as `2%`, or a `%`
function name switches subsequent bare integers from 0 through 32,767 to word
literals. `ASCII` and `LEN` also switch to word mode at the function name.
The switch takes effect before reading a typed call's argument and persists
through groups, calls, array subscripts, and concatenation within that
expression. A comparison shares the mode across both sides. Separate PRINT
items and assignment sides start in floating literal mode. The declaration of a
`%` formal controls conversion at binding. Its declaration does not switch
literal mode in the caller or definition body.

An operation on two words uses signed 16-bit arithmetic. Addition,
subtraction and multiplication wrap, division truncates toward zero, and
division by zero stops with `MA2_NUMERIC_EVENT` (61). The minimum word
wraps to itself when negated or divided by -1. If either operand is floating,
the operation uses MA2 floating arithmetic. Decimal and exponent literals
are always floating.

Preparation binds definitions across the complete source, including lines that
execution jumps over. It rejects duplicate definitions, undefined calls, wrong
arity, string arguments and bodies that call `RND` or a user-defined function.

A numbered `DEF FNA(X)` can also introduce a straight-line numeric block.
Put the header and `FNEND` on their own numbered lines. Inside the block,
use numeric scalar assignments and finish with one assignment to the function
name. Each right-hand side uses numeric literals, scalar reads, and arithmetic.
Assignments to the parameter affect the current call. Assignments to other
scalars take effect in program state as the call executes. The result uses the
same conversion rules as an expression function.

The terminal editor accepts these assignments before their block header is
entered. Whole-program validation checks their numbered scope before execution.

Ordinary execution steps over the body at the header. Calls execute the
block inside the calling instruction under its function-work limit. Whole-source
preparation rejects transfers to a block's body or `FNEND`.
[V4A-12 archive observations and implementation scope](rsts-v4a-ma2-def-fn.md)

### Selected BASIC-PLUS signed-word scalars

An uppercase letter and optional digit followed by `%` name a signed 16-bit
scalar. `A%` and `A` have independent storage and both read as zero before
assignment. Both `A%=2.875` and `LET A%=2.875` store `2`. A floating
assignment to a word truncates toward zero before the signed range check. An
out-of-range result stops execution with `MA2_INTEGER_CONVERSION` at the
right-hand expression. Division of two words by zero stops with
`MA2_NUMERIC_EVENT` (61) at the division operator. Both failures preserve the
destination's previous value.

An assignment expression starts in floating literal mode even when its target
ends in `%`. `A%=3/2*2` stores `3`, and `A%=3%/2*2` stores `2`.
Explicit word literals are accepted in word assignment expressions,
selected numeric function bodies and arguments, and conditional expressions.
The target and a trailing `IF` condition are separate from the assignment
expression's literal mode.
A false assignment guard skips the entire right-hand expression. Word scalars
can appear in numeric expressions, comparisons and `PRINT`. Word array
storage and word targets in `INPUT`, `READ` and `FOR` are outside the
selected subset. [V4A-12 signed-word scalar observations](rsts-v4a-ma2-word-scalars.md)

### Selected BASIC-PLUS signed-word power

`^` and `**` raise one signed word to another. Selected source accepts
horizontal whitespace between the two stars on the same physical row.
Power groups from right to left and binds before a leading unary sign on
either side. For example, `2%^3%^2%` gives 512, `-2%^2%` gives −4,
and `(-2%)^2%` gives 4.

A result keeps its signed-word kind. Products wrap to the low 16 bits,
negative exponents give 0, and exponents of 0 give 1, including `0%^0%`.
An expression using power accepts explicit word literals and follows the
same source-ordered literal mode as other selected arithmetic. For example,
`2%^3` uses two words, and `(2%^3)/3` gives 2 by word division.
Floating and mixed powers such as `2^3%` and `2%^3.` report
`UNSUPPORTED_OPERATOR` at the operator during execution preflight.
[V4A-12 exponentiation evidence](rsts-v4a-ma2-power.md)

### Selected BASIC-PLUS square root

`SQR(X)` takes one numeric expression. It returns zero for zero and rounds a
positive input's square root to the nearest stored 24-bit MA2 value. A negative
argument raises error 54. A run with no available handler stops with
`MA2_NUMERIC_EVENT` at the function name. `PRINT SQR(2)` displays `1.41421` in
the selected numeric format.
[Square-root behavior and archive observations](rsts-v4a-ma2-sqr.md#selected-interpreter-behavior)

### Selected BASIC-PLUS string slices

`LEFT(A$, count)` takes the first `count` characters. `RIGHT(A$, start)` takes
the characters from position `start` through the end. `MID(A$, start, count)`
takes up to `count` characters starting at `start`. Positions start at 1, and
positions below 1 act as 1. A start past the end or a nonpositive count yields
an empty string. Counts past the available length stop at the end. Empty strings
and trailing blanks follow the same rules.

The first argument can be a selected byte-string literal, scalar, array
element, or concatenation of those values. Numeric arguments use the existing
MA2 expression syntax and truncate
toward zero. A truncated value outside −32768 through 32767 reports
`MA2_INTEGER_CONVERSION` at that argument. The selected source syntax uses the
bare function names with unsuffixed numeric arguments. Slice results can be
printed, assigned to strings, or compared with `=` and `<>`.
[Archive observations](rsts-string-slices.md)

### Selected BASIC-PLUS character codes

`CHR$(X)` truncates a numeric expression toward zero, checks that the result
fits a signed 16-bit word, and returns its low byte as a one-character string.
For example, `CHR$(321)` returns `"A"`. An out-of-range conversion raises
error 51. `ASCII(S$)` returns the first unsigned byte of the string, or zero
for an empty string. `LEN(S$)` counts every byte, including zero bytes and
trailing blanks. Both return words and switch subsequent bare whole literals
to word arithmetic. For example, `ASCII("A")/2` returns 32.

Ordinary PRINT displays bytes 32–126 and 160–254 as printable ASCII. It emits
bytes 7 and 135 as BEL without advancing the column. Other control bytes and
DEL remain outside the selected terminal output domain. String operations
preserve all byte values.
[Archive and selected conversion behavior](rsts-v4a-ma2-character-codes.md)

### Selected BASIC-PLUS string concatenation

`+` joins two byte strings in operand order. String assignments, `PRINT` items
and string comparisons accept concatenation of literals, scalars, array elements
and slice results. Concatenation preserves spaces, empty strings, and byte values
from 0 through 255. Ordinary `PRINT` applies the selected terminal byte rules
above. If the result exceeds 32,767 bytes, execution reports
`MA2_STRING_LIMIT` before committing the assignment or `PRINT`.
[Archive observations](rsts-v4a-ma2-string-concat.md) ·
[Terminal text domain](print-layout-conformance.md#closed-implementation-subset)

### GOSUB and RETURN

`GOSUB label` calls a literal numbered line; bare `RETURN` resumes at the real
following instruction, including on the same physical line. Calls may nest or
recurse up to 1024 active calls. Variables and arrays remain shared. Caller loop
frames are suspended across calls; callee loops are discarded on RETURN. Native
loop entry guards and active-loop-variable ownership remain enforced across
contexts. Missing targets fail complete validation; unmatched RETURN and excessive
nesting are located runtime errors. END/Stop/error/exhaustion/replacement release
all frames. Immediate entry requires a complete program. GOSUB and RETURN remain
valid scalar/array names outside their contextual statement forms. GO SUB aliases
and historical loop transfers are outside the native grammar and runtime.
[Subroutine contract](subroutines.md)

### DATA, READ, and RESTORE

The native [CHANGE statements](change-statements.md) separately convert a string
scalar to a one-dimensional numeric array or back: `CHANGE S$ TO A` and
`CHANGE A TO S$`. Element0 contains the length and elements1..length contain byte
codes0..255. CHANGE requires explicit DIM, bare names and at most32767 characters;
it validates the complete conversion before changing the destination. It costs
one statement and preserves existing CHANGE scalar/array names. These strict,
atomic native rules do not emulate historical partial-overflow continuation.

`DATA` contains finite signed decimal/scientific literals or quoted strings.
It must be the final statement on a physical line; commas separate values,
while quoted commas/colons/backslashes and doubled quotes stay literal text.
Empty quoted strings are valid; omitted fields, unquoted strings, expressions,
comments and targeted RESTORE are unsupported. DATA/READ/RESTORE remain valid
variable and array names outside their contextual statement forms.

Preparation collects all DATA in numeric line order, including after END and
behind skipped branches. Executing DATA is inert and costs one statement.
READ assigns scalar/array targets left to right using native typed assignment,
with no string/number conversion. Earlier successful assignments affect later
array indices. Exhaustion reports OUT_OF_DATA at the unsatisfied target; failed
targets remain unchanged and earlier successful writes remain visible.
Bare RESTORE rewinds the cursor without clearing variables or frames. Calls,
loops, INPUT/WAIT and stepping share the cursor; fresh runs start from zero.
All three statements require complete programs in the library.

Each DATA/READ list permits at most 4096 entries; the program pool permits 262144. See the [data contract](data-statements.md) for source evidence, native
limits, validation, historical conversion differences and feature provenance.

### PRINT

The selected `basic-plus-v4a12-ma2` profile allows a closing quote to be omitted
at LF, CRLF, or end of source on numbered lines. This applies to single- or
double-quoted literals directly after `PRINT` or `&`, or following a top-level
item or semicolon. It also applies to double-quoted literals assigned directly
to a string scalar or array element with or without `LET`. These statements may
follow a colon or serve as an inline `THEN` or `ELSE` body.
The literal includes the entire remainder of the physical line, including
colons and apparent statement keywords. Source and spans preserve the entered
spelling. An explicit closing quote still allows a following colon to separate
statements. See [V4A-12 quote probes](rsts-v4a-ma2-quotes.md).

In exact archived LIST source, the selected profile also recognizes an LF CR
pair (`0A 0D`) as a physical row break within the current numbered line. PRINT
items and colon successors retain that label and their own physical spans.
Consecutive pairs can represent empty continued rows. An open PRINT item after a
top-level comma also closes at this marker. An assignment may put `=` on a
continued row. Its opening subscript parenthesis belongs on the target name’s row.
Branches and instruction limits operate on the existing statements, and line
source, complete Program source and portable documents retain the marker.
A run of LF CR pairs followed immediately by another LF is read as ordinary LF
followed by blank CRLF rows. See [V4A-12 LIST continuation probes](rsts-v4a-ma2-continuation.md).

Ordinary `PRINT` in the selected profile formats stored MA2 numbers with up to
six significant digits. Each numeric field starts with a blank or minus and
ends with a blank. After rounding and dropping redundant fractional zeros,
fixed form fits within six digit positions. Leading zeros after the decimal
point count toward those positions. Larger fields use a mantissa with a leading
decimal point and uppercase `E`, with a blank for a nonnegative exponent or a
minus for a negative one. For example, `PRINT 1/3;1000000` writes
`" .333333  .1E 7 "` followed by a newline. Commas and `TAB` use the selected
terminal layout. [Archived numeric output](rsts-v4a-ma2-float-print.md) ·
[Selected terminal layout](print-layout-conformance.md)

`PRINT USING` uses the [bounded native format contract](print-using.md):
a string template, comma-separated values and optional final semicolon. Each
`#` field requires a safe integer and aligns right; a negative sign consumes
field width. `**` followed by one or more `#` positions adds two digit columns
and fills unused leading columns with asterisks. An immediately following `-` adds a separate
trailing sign column: `-` for negative values, a blank otherwise. Asterisk fields
require that suffix for negative values; all fields still require safe integers
that fit. String
fields and other supported markers are defined in that contract. Unsupported
numeric masks/fractions/overflow/reuse fail explicitly. USING remains an ordinary
name outside this contextual form. This does not enable a historical profile or
change unformatted number spacing.

Adjacent complete expressions may omit a semicolon when either immediately
neighboring item has string type: `PRINT "YOU MADE" M "JUMPS"`, `PRINT A$ B$`,
or `PRINT "value=" A(1)`. Parse each expression greedily: `PRINT 1 -2` is still
subtraction, and an identifier followed by parentheses is still array access,
even with whitespace. Numeric-only `PRINT 1 2` remains invalid; use semicolons.
This native extension adds no numeric padding, zones or historical profile.
See [adjacent items](print-adjacency.md) for source/AST rules and examples.

Evaluate expressions left to right. A semicolon joins their displayed values
without inserting a space. By default, append one newline; a trailing semicolon
suppresses it. Blank `PRINT` emits a newline. Empty items, a leading semicolon,
and comma-based output zones are not supported.

Strings display their contents without quotes. Numbers use their ordinary
finite JavaScript decimal representation with no padding; negative zero displays
as `0`. Large/small results may use exponent notation when displayed, even though
exponent literals are not accepted in source or numeric input.

```bas
10 LET SCORE = 3
20 PRINT "Score: "; SCORE
30 PRINT "Hello, ";
40 PRINT "world!"
50 PRINT
```

The first two output lines are `Score: 3` and `Hello, world!`, followed by a blank
line. `CLS` does not reset variables, change the program, or move the next line.

### INPUT

`INPUT LINE S$` and `INPUT LINE A$(index)` request one unparsed string with an
empty host prompt, preserving spaces, commas, quotes, empty text and Unicode.
No prompt expression, target list, channel or LINPUT/LINE INPUT alias is accepted.
The response limit is65536 UTF-16 units. Native preserves the host's returned
text without synthesizing terminal terminators. String target and array shape
validation precedes effects; indices evaluate once after the guarded await.
Stop/replacement prevents late writes. See [INPUT LINE](input-line.md).

An optional prompt must be a string literal followed by `;`. The host displays
that literal followed by `? `; without a prompt it displays `? `. Input consumes
one complete line without its line ending. A single string target, scalar or
indexed, preserves the entire response including spaces, commas and quotes.

For numeric input, trim surrounding spaces/tabs and require a complete signed
or unsigned decimal value using the literal forms above. Empty, partial,
non-finite, or otherwise invalid input produces a useful retry message and asks
again without assigning the target. Do not use prefix parsing such as accepting
`12oops` as `12`.

Multiple targets require exactly one comma-separated field per target in the
same response. Spaces/tabs outside quoted fields are trimmed; quoted contents
are preserved, and doubled quotes decode to one quote. Empty fields are allowed
for string targets. Numeric fields, including quoted ones, use the same complete
finite conversion. Missing/surplus fields, invalid numbers or malformed quoting
retry the whole row before any assignment. Newline characters are unsupported
inside rows. No fields carry over into the next response.

After row validation, targets assign left to right; `INPUT I,A(I)` uses the new
I for the index. A commit-time bounds/index failure preserves earlier writes
and ends the run without retrying. A list costs one statement regardless of
retries. Permit at most 4096 targets and 65536 UTF-16 units per multi-target
response; an oversized response reports INPUT_LIMIT. Historical continuation,
ignored surplus fields and LINPUT remain unsupported. See the
[INPUT target contract](input-targets.md) for detailed native policies.

Execution waits for input without blocking the host. EOF before a value arrives
ends the run with a source-located input-ended diagnostic; file mode exits with
an error status. Cancellation ends the pending request without assigning it.
Late callbacks cannot resume an old or replacement run. While input is pending,
text such as `RUN` or `EXIT` belongs to the program's input, not the editor.

### IF and GOTO

`IF` contains exactly one comparison and evaluates both operands. Each THEN/ELSE
branch is a literal label or an inline statement, including another IF. A false
condition without ELSE skips to the next numbered line. ELSE binds the nearest
unpaired IF; only the physically last clause continues into following colon
statements. Earlier clauses finish at the next numbered line. Thus
`IF C=1 THEN PRINT "yes" ELSE PRINT "no":PRINT "tail"` prints tail only on the
false path. Explicit jumps/END/RETURN retain their transfer behavior.

`IF comparison GOTO label` is also accepted, with optional ELSE. Existing
literal THEN-without-ELSE trees retain their original AST. New InlineIfStatement
retains both branches; IF conditions and chosen statements count separately for
Step/budgets. Literal branches add no synthetic instruction. Native inline bodies
exclude DIM, DATA, FOR and NEXT; block IF/ENDIF, postfix modifiers and historical
separators remain unsupported. Limit nesting to 128 and all condition/body nodes
to 4096 per physical line. ELSE remains a contextual name; parenthesize ambiguous
ELSE values in PRINT/USING branch expressions. See the
[conditional contract](inline-conditionals.md) for source/loop/call rules.

The selected BASIC-PLUS profile uses the same numbered-line branch scope and
treats explicit LF CR continuation rows as parts of their numbered line. Its
inline branches accept literal targets, assignments, ordinary `PRINT`, bounded
integer `PRINT USING`, nested `IF`, `GOTO`, `GOSUB` and `RETURN`. Both branches
are checked before execution.
Statement modifiers require a top-level statement. An unparenthesized decimal
literal without an explicit exponent loses its fractional scaling immediately
before `ELSE` on the same physical row. For example, `PRINT .125 ELSE` in a
branch prints `125`, and `PRINT (.125) ELSE` prints `.125`.
[Selected profile and archive evidence](rsts-v4a-ma2-inline-if.md#selected-profile) ·
[Integer `PRINT USING`](selected-ma2-print-using.md)

#### Selected BASIC-PLUS logical conditions

`IF` and the top-level assignment `IF` and ordinary `PRINT IF`/`UNLESS`
modifiers accept a signed-word condition. Zero is false and each nonzero word
is true. `NOT`, `AND`, `OR`, `XOR`, `IMP` and `EQV` operate on two's
complement 16-bit patterns. Binary operators evaluate both operands left to
right, including a false left operand in `AND` or a true left operand in
`OR`.

Arithmetic binds before relations. From tighter to looser, logical precedence
is `NOT`, `AND`, the shared `OR` and `XOR` level, `IMP`, then `EQV`.
Operators at the same binary level group left to right. Parentheses may enclose a condition or a
subexpression. Group repeated negations as `NOT (NOT 1%)`. The selected
profile rejects adjacent unparenthesized `NOT` operators. Each logical
operand accepts one unparenthesized relation. Group a relation with parentheses
to use its result in an enclosing relation. A relation inside a condition
produces `-1` for true or `0` for false. String relations compare unsigned byte
values and pad the shorter operand with spaces. All six relation operators work with two strings or two
numeric operands.

`IF 6% AND 3 THEN 100` uses words on both sides of `AND`. Reading `6%`
switches subsequent bare whole literals to word mode. In `IF 6 AND 3%`
the first operand is already floating. An implicit relation result does not
switch literal mode, so `(1=1) AND 2` also mixes operand modes. The whole
program is checked for invalid conditional operands before execution.

Ordinary `PRINT` items, assignment values, function arguments and array
subscripts use their existing expression grammars, including ordinary
arithmetic in their parenthesized groups. Within a condition, `ERROR1%`
is the compact spelling of `ERR OR 1%`. The public AST keeps
`Comparison` for a single ungrouped relation and uses `Ma2Condition` for
other selected conditions. In TypeScript, `parseLine` and `parseProgram`
infer `Comparison` for nested and top-level IF conditions when the options
omit the dialect or specify only non-MA2 dialects. Native `validateProgram`
also returns comparisons. Calls whose options can enable the selected
profile return the `Condition` union. Narrow it by `type` before reading the
condition's fields. The package's `Program`, `ParsedLine`, `Statement` and
`SimpleStatement` types default to `Comparison` for explicit annotations.
Use `Program<Condition>` or the corresponding type argument for trees that
can contain selected MA2 conditions. [V4A-12 archive evidence](rsts-v4a-ma2-logical.md)

`GOTO` and the spaced spelling `GO TO` always jump. Complete-program validation checks every literal target,
including those in unreachable lines, before executing any statements.

```bas
10 INPUT "Guess"; N
20 IF N < 10 THEN 50
30 PRINT "Ten or more"
40 END
50 PRINT "Less than ten"
```

### FOR and NEXT

The loop variable must be numeric. Match each `FOR` to a named `NEXT` by lexical
nesting in numeric program order. Mismatched, missing, or extra partners fail
complete-program validation, even when they would be unreachable.

On entering `FOR`, evaluate start, end, and step once using the current state;
they must be finite numbers. The default step is `1`. A zero step is an error.
After successful evaluation, assign the start to the loop variable. Bounds are
inclusive: a positive step runs while the variable is `<= end`, and a negative
step runs while it is `>= end`. An initially false bound skips to the statement
after `NEXT`, leaving the variable at its start value.

`NEXT` increments the variable by the captured step and checks the bound. If the
bound still holds, resume after `FOR`; otherwise discard that loop frame and
continue after `NEXT`. The variable retains its final value, including the value
that passed the bound. Increment overflow is a non-finite-result error.

Nested loops use separate frames. Executing a nested `FOR` with an already active
loop variable is an error. `LET` and `INPUT` may change an active loop variable;
the next `NEXT` uses that value with the captured step and bound.

A loop body includes the statements after its `FOR` through its `NEXT`:

- A jump into that body requires its loop frame already to be active. Otherwise
  report an error instead of inventing a frame.
- A jump out discards only frames whose bodies do not contain the destination.
  An inner-to-outer jump keeps the outer frame.
- The `FOR` header is outside its own body. Jumping back to that header discards
  its old frame and enters it anew. Surrounding active loops still apply.
- `END`, error, cancellation, and a new run clear all control-flow frames.

In the selected BASIC-PLUS profile, a FOR modifier can repeat a top-level
ordinary PRINT or assignment. PRINT accepts one IF or UNLESS on either side
of FOR. An assignment accepts one IF on either side. A condition preceding
FOR is tested per iteration. A condition following FOR is tested once before
any FOR work and can skip the entire loop. The colon successor runs once after
the loop completes or is skipped.
[Selected BASIC-PLUS FOR modifiers](selected-ma2-loops.md#for-modifiers)

## Interactive session and files

Session commands are unnumbered and case-insensitive. They are available at the
idle prompt. Numbered statements edit the program; they do not run immediately.
Only these session commands are accepted in the idle terminal prompt in the current native dialect.

| Input               | Behavior                                                                     |
| ------------------- | ---------------------------------------------------------------------------- |
| `10 PRINT "Hello"`  | Parse the line and insert or replace label 10.                               |
| `10`                | Delete label 10 if present. Deleting an absent label is harmless.            |
| Blank input         | Do nothing and show the prompt again.                                        |
| `RUN`               | Validate and execute a fresh snapshot from the first numbered line.          |
| `LIST`              | Display the complete stored source in numeric order.                         |
| `NEW`               | Confirm discarding unsaved edits, then clear source and filename.            |
| `LOAD "path.bas"`   | Read and completely validate a candidate, then replace source if authorized. |
| `SAVE ["path.bas"]` | Save the source to a supplied filename, or the current filename.             |
| `EXIT`              | Confirm discarding unsaved edits, then close the terminal session.           |

`SAVE` without either a supplied or current filename reports a useful error.
Paths are quoted strings, including when they contain spaces; doubled quotes
represent a quote in a path. Session commands reject unexpected trailing tokens.

### Validation and preservation of work

Per-line editing checks lexical and statement syntax only. It accepts unresolved
forward jumps and a `FOR` whose `NEXT` has not yet been entered. An invalid edit
leaves the previous line and dirty state unchanged.

`RUN` and `LOAD` perform complete validation: syntax, duplicate labels in files,
all literal jump targets, and loop pairing. Type/value checks that depend on
execution remain runtime checks. An invalid `RUN` leaves stored source intact.
An invalid or unreadable `LOAD` leaves source, current filename, and dirty state
unchanged. No part of a candidate file executes during validation or loading.

Source edits mark the program dirty. Running a program or changing its variables
does not change that flag. Successful `LOAD`/`SAVE` clears it; successful `NEW`
starts a clean empty program. Unchanged edits need not mark a clean program dirty.

`NEW`, `LOAD`, and `EXIT` ask before discarding dirty work. `SAVE` asks before
overwriting any existing destination, including the current filename. Confirm
with `y` or `yes` (case-insensitive); other replies cancel. EOF or Ctrl+C during
a confirmation cancels that operation. A cancelled operation preserves source,
filename, dirty state, and any destination file.

`SAVE` writes the current source, including syntactically valid but incomplete
edits, to a temporary file in the destination directory. Replace the destination
only after the write succeeds. On failure, retain the prior destination and
session state and clean up the temporary file. Because `LOAD` requires a complete
program in 1.0, a saved program with unresolved jumps or loops must be completed
before it can be loaded; saving alone is not a claim that it is runnable.

### Runs, interruption, and EOF

Every `RUN` starts fresh variables, loop frames, and execution state. Runs and
runtime instances do not share mutable language state. Run status distinguishes
running, waiting for input, halted, and error. Empty programs finish normally.

Execute in short yielding batches. Ctrl+C must stop both a busy loop and pending
`INPUT`, preserve source, and return to the interactive prompt. At an idle prompt,
Ctrl+C cancels only the current entry. Starting a new run invalidates callbacks,
queued output, and input work from older runs. An optional instruction limit for
automation reports a source-located error, resets per run, and preserves source.

At idle EOF, a clean session exits normally. If source is dirty, write a warning
and a complete copy of the stored BASIC source to stderr before a nonzero exit;
do not silently discard the only copy. EOF during program input follows the
`INPUT` rule above, followed by the host's terminal-EOF handling if applicable.

File mode (`basic program.bas`) uses the same parser/runtime as `RUN`, accepts
program input, and does not open an editor prompt. Successful completion exits
`0`; file/syntax/runtime/input-EOF errors exit `1`; Ctrl+C exits `130`.
Extra arguments print usage and retain the legacy status `9`.
Program output goes to stdout and diagnostics to stderr, with no unsolicited
file-mode banner. Only the terminal host owns process exit and terminal handles.

## Diagnostics

Errors identify the BASIC label and a useful 1-based column in the original
source. When a label itself is invalid, identify the physical file line/column
instead. Return structured diagnostics so each host can display them consistently.
An example presentation is `Line 20, column 10: Undefined variable SCORE`.

| Source or action                                | Expected result                                            |
| ----------------------------------------------- | ---------------------------------------------------------- |
| `10abc PRINT "Hello"`                           | Invalid line label; no partial numeric parsing.            |
| Two file lines labelled `10`                    | Duplicate-label error before execution.                    |
| `10 PRINT "unfinished`                          | Unterminated string with a source location.                |
| `10 LET A = "text"`                             | Numeric/string type error.                                 |
| `10 PRINT UNKNOWN`                              | Undefined-variable error when executed.                    |
| `10 PRINT 1 / 0`                                | Division-by-zero error.                                    |
| `10 IF A < 1 THEN 20:ELSE 30`                   | Misplaced ELSE after a colon.                              |
| `10 GOTO 999` with no label 999                 | Missing target during full validation.                     |
| Unpaired `FOR` in an edit                       | Edit accepted; `RUN`/`LOAD` reject the incomplete program. |
| `10 FOR I = 1 TO 3 STEP 0` with matching `NEXT` | Zero-step error on execution.                              |

Syntax/runtime failure ends the current run in a usable error state. It does not
clear stored source, terminate the interactive host, or execute later statements.

## Acceptance programs

These programs are executable acceptance fixtures for the implemented dialect.
All three execute through the file/runtime path and the stored editor. `LOAD` and
`SAVE` support complete-program round trips through the terminal session; `SAVE`
also preserves incomplete edits.

### Greeting

```bas
10 INPUT "What is your name"; NAME$
20 PRINT "Hello, "; NAME$; "!"
30 END
```

### Times table

```bas
10 INPUT "Which times table"; N
20 FOR I = 1 TO 10
30 PRINT I; " x "; N; " = "; I * N
40 NEXT I
50 END
```

### Guessing game

```bas
10 LET SECRET = INT(RND() * 100) + 1
20 LET TRIES = 0
30 INPUT "Guess a number from 1 to 100"; GUESS
40 LET TRIES = TRIES + 1
50 IF GUESS < SECRET THEN 100
60 IF GUESS > SECRET THEN 120
70 PRINT "Correct in "; TRIES; " tries!"
80 END
100 PRINT "Too low."
110 GOTO 30
120 PRINT "Too high."
130 GOTO 30
```

With injected `RND() = 0.41`, the secret is 42. Inputs 20, 80, and 42 must produce
low/high feedback and success in three tries. A new run starts the count afresh.

## Migration from the legacy dialect

The earlier `ABS` and `INT` standalone commands printed their result from a
quoted argument. The current runtime replaces them with expression functions:

| Earlier syntax   | Current syntax        |
| ---------------- | --------------------- |
| `10 ABS "-3.14"` | `10 PRINT ABS(-3.14)` |
| `20 INT "-1.6"`  | `20 PRINT INT(-1.6)`  |

The old standalone forms are no longer aliases. Files now validate all syntax
before execution and run in numeric label order; `END` finishes a run instead of
exiting the application. Numbered REPL entries edit stored source; `RUN` executes
it, and blank input is harmless. `NEW` and `EXIT` ask before discarding unsaved
source. The library's legacy `readLine` methods retain immediate execution; they
are separate from the terminal session.

Historical array defaults/conversions and DATA conversion rules, GOTO expression
OF dispatch, user-defined functions, general immediate statements, a broad string library, and sound are
outside the current implementation, but corpus-required features are now
release blockers under [#114](https://github.com/jesselpalmer/BASIC/issues/114).
The [browser playground](playground.md) supports the
[graphics extension](graphics.md); terminal hosts support text programs.

Sources: [implementation backlog](https://docs.google.com/document/d/1V02IrDkBeG98QwgzW1Rx6VgZe4eVkTmSfTdNCD3tUIA)
and [cleanup, MVP, and graphics roadmap](https://docs.google.com/document/d/1onRiRqbrjoVH5w7ByZ_ylk_ZhixE3OqN-nPDYBHImdk).
