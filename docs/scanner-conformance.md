# Internal historical scanner conformance

The initial #117/#116 scanner slice preceded public profile activation. The
`basic-plus-1972-10` spelling identifies a manual revision. Public callers select
the bounded `basic-plus-v4a12-ma2` profile through the parser and runtime API.
This document covers the scanner rules used by that profile. See the
[profile activation record](profile-activation.md) and [release roadmap](classic-games-roadmap.md).

## Evidence and accepted boundary

The [BASIC-PLUS October 1972 manual](https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf)
§2.2 gives labels 1..32767; §2.4 demonstrates compact label/verb/name spelling;
§2.5.2 gives one-letter names with an optional digit; §2.5.1 gives decimal E
notation. Sections 3.1/3.2/3.6 and 5.1 provide REM, assignment, FOR/NEXT and
string forms. Sections 3.5 and 8.2/8.3 provide IF/THEN and computed transfers.
Appendix A.4 identifies additional statement words whose lexical presence must
be rejected before their payloads or before a short-name fallback. These facts
support a closed internal lexical subset, not arbitrary keyword prefix
recognition, unknown abbreviations or all historical source spellings.

Use one Scanner with an immutable internal policy selection. The default policy
retains native token values, raw spelling, maximal names/numbers, label limits,
errors and UTF-16 coordinates. Internal `tokenize` can select the revision-specific
conformance policy. Public source and runtime options select the profile, which
uses the scanner as part of parsing and admission.

The historical conformance subset recognizes contiguous uppercase documented
verbs/delimiters used by the elementary statements: LET, PRINT, INPUT, IF, THEN,
ELSE, GOTO, GOSUB, RETURN, ON, FOR, TO, STEP, NEXT, DIM, DATA, READ, RESTORE,
STOP, END and REM. The reviewed numeric expression vocabulary is ABS, SGN, INT,
FIX, COS, SIN, TAN, ATN, SQR, EXP, LOG, LOG10, PI and RND. LOG10 is matched before
LOG. The parser and runtime enforce their own subset of these recognized function
tokens. A matched documented word has a distinct token span even when adjacent
to its operand. This vocabulary is bounded. No match falls back to a native long
identifier. Short names may have one digit and one `$` or `%` suffix. The
[integer token contract](integer-token-conformance.md) defines the internal
integer literal subset and explicit range limitations.

The scanner retains only lexical clause context: statement starts at labels,
colons and THEN/ELSE; FOR-header TO/STEP; IF THEN and IF/ON transfers; and open
IF clauses for ELSE. A bare short name at statement start must look like an
assignment target. The scanner recognizes `STOP` at statement boundaries and
rejects it in expressions. Known unsupported statement words from Appendix A.4,
such as `MAT`, are rejected before they can split into shorter tokens. `LINPUT`-like
unknown prefixes and misplaced delimiters are rejected. Clause context resets
at physical lines and colons. This is not a second grammar parser: it does not
validate expression shape, list arity, complete headers or every syntax rule.
For example, XTOY can be X/TO/Y in a FOR header. The selected parser validates
the complete header before producing a Program.

Numeric scanning stops at a recognized following word, so `0TO12`, `1STEP-1`
and `6THEN105` retain correct boundaries. E followed by an exponent belongs to
the number; bare E/E3 at name position remains a short variable. Invalid E
forms fail, rather than accepting a numeric prefix. Historical numeric expressions now retain distinct RAW_NUMBER tokens with null
values; labels keep their bounded integer values. The raw spelling reaches the
separate converter without host-number decoding. See [raw numeric tokens](historical-raw-numbers.md).
The selected profile binds those tokens through its numeric representation
policy before execution.

Single- and double-delimited strings protect their literal payload; adjacent
quoted strings are separate tokens in this internal policy rather than native
doubled-quote escaping. REM and `!` protect the complete physical remainder.
The [quote/comment contract](historical-quotes-comments.md) records the primary
evidence, token spans and unchanged native boundary. The separately reviewed
[DATA source mode](historical-data-scanner.md) preserves DATA fields as text
tokens for eventual READ conversion. IMAGE payloads are rejected before scanning
them as expressions. Outside protected payloads, backslashes, unsupported percent forms and lowercase
historical spellings report
an explicit unsupported lexical form. Appendix A.2's approximate equality `==`
also fails explicitly rather than becoming two native equals tokens.
Unknown long names never become native-style
identifiers; unsupported adjacent names are rejected. Short-name/delimiter
composition is admitted only in the lexical clause context described above.

Whitespace inside a lexical word, quote-escape forms, historical terminal
continuation encoding, further vocabulary/abbreviations, integer AST integration and
IMAGE mode and historical DATA AST/runtime integration still require evidence
and implementation. LF/CRLF retain
physical line boundaries; no joining or source rewriting is introduced. This
subset must not be offered as a runnable historical selection merely because a
conformance fixture tokenizes.

## Verification

Assert exact tokens and physical spans for compact manual/corpus forms, including
AWARI's `FORP=PTO1STEP-1` and LIFE2's nested `IFJ<>0THENIFJ<>6THEN105` at pinned
corpus commit `45f75052be3f436f2e575f58d4aa611484268227`. These are lexical excerpts,
not unchanged-source or game passes. Preserve tab/CRLF/fragment offsets, strings,
REM text, inclusive label limits, native long names and native numeric failures.
Check malformed labels/exponents, ambiguous/unsupported payloads, unknown policy
selection and independent calls. Exercise a long bounded-name/number token stream
without recursion or repeated suffix-wide scans. Compare native tokens/ASTs and
all existing examples. Verify that public options and Program metadata accept
the selected `basic-plus-v4a12-ma2` profile and reject the revision spelling
`basic-plus-1972-10`. Extra public option fields cannot select the internal scanner.

Word matching examines a fixed finite vocabulary of bounded-length spellings;
short-name and number scans advance monotonically. Preserve linear source work,
without rebuilding or scanning every remaining suffix. Existing full checks,
installed consumers and checkout/exact-archive browser validation remain required
before publication. The [roadmap](classic-games-roadmap.md) tracks the remaining
historical runtime and corpus gates.
