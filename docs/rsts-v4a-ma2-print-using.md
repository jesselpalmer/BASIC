# PRINT USING delimiters and branches on RSTS V4A-12 MA2

Seventeen authored BASIC-PLUS programs exercised formatted output on the pinned
`RSTS V4A-12 V4A12MA2` build. Thirteen entered without diagnostics. Four produced
an entry diagnostic and LIST marked the rejected row with `?`. The two RUN
bodies agreed for every program. [Exact terminal reference](rsts-v4a-ma2-print-using-reference.json) ·
[V4A build](rsts-v4a-build.md) · [Formatted output issue #120][format] ·
[Branching issue #118][branch]

## Image and value delimiters

| Probes                       | Archive observation                                                                                                                                                                                                                        |
| ---------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------ |
| `UCOMMA`, `USEMIM`, `USEMIT` | A comma after the image begins the value list. Replacing it with a semicolon produces `SYNTAX ERROR` on terminal entry, whether or not a value follows. RUN reaches the rejected numbered line and prints `ILLEGAL STATEMENT`.             |
| `USEMIV`, `USMDLM`           | Both comma and semicolon separate values after the image delimiter. Two values occupy successive fields in the same image, including in an inline THEN arm.                                                                                |
| `UCURSR`, `UTRLCO`, `USMDLM` | A trailing semicolon leaves the cursor on the output line for the next PRINT. A trailing comma or no trailing delimiter ends the output line in these probes. A colon after the complete formatted statement begins an ordinary successor. |
| `USTRNG`                     | The archive accepts a literal image and reads a string variable's current image. The chosen inline arm uses its own image variable. A later assignment changes the image used by the next formatted statement.                             |

## Inline conditionals

| Probes             | Archive observation                                                                                                                                                                                                                               |
| ------------------ | ------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| `UTHEN`, `UARMS`   | A true THEN arm runs its colon successor when there is no ELSE. A false THEN skips the rest of that numbered line. With ELSE present, the true arm advances to the next numbered line and the false arm can run a colon successor following ELSE. |
| `USEMEL`, `UCONT`  | A trailing semicolon in either arm preserves the cursor for the next PRINT. The false arm also runs on a continued physical row, and LIST retains LF CR before that ELSE.                                                                         |
| `UBADTH`, `UBADET` | A semicolon replacing the image comma in either unchosen arm causes a syntax diagnostic at entry. RUN prints the previous line, then reports the entire rejected IF as an illegal statement.                                                      |
| `UDECN`            | A bare `.25` directly before ELSE on the same physical row formats as `N25.00`. Parentheses around the number, a trailing semicolon before ELSE, and a top-level PRINT each preserve the fractional scaling and format it as `N 0.25`.            |

The decimal observation also occurs in ordinary inline PRINT and assignments.
The decimal image makes the change in scaling visible in the formatted output.
The selected interpreter runs `UTHEN`, `UARMS`, `USEMEL` and `UCONT` with its
bounded integer-image contract. The probes also record other separators and
images for future compatibility work. [Selected integer image contract](selected-ma2-print-using.md) ·
[Inline conditional evidence](rsts-v4a-ma2-inline-if.md#decimal-literals-before-else)

## Integer field overflow

`UOVFL` shows that each overflowing integer retains its complete value after
the `%` marker, followed by one space. For example, the image `N#|#X` formats
`17,2` as `N% 17 |2X` and `2,-17` as `N2|%-17 X`. Values that fit keep their
field width. `UOVEND` verifies the space at the end of an image, both before
a newline and before a subsequent PRINT when a semicolon carries the cursor.
The selected interpreter matches both probes.

## Replay

Use Python 3 with `pexpect` 4.9.0, the pinned SIMH build, and the raw pre-REFRESH
RK05 disk with SHA-256
`fb362704608df5b3270a62e0207584e9611d8ddf5658378ba2026caf8e669aa4`.
[Verified image and reconstruction](rsts-v4a-ma2-quotes.md#reconstruction-and-replay)

```sh
python3 scripts/research/capture-rsts-v4a-print-using.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/raw-pre-refresh.dsk
```

The verifier checks the input disk hash before booting a private copy with
Ethernet interfaces disabled. It compares the entry responses, LIST, and both
RUN bodies with terminal spaces and line endings preserved.

[format]: https://github.com/jesselpalmer/BASIC/issues/120
[branch]: https://github.com/jesselpalmer/BASIC/issues/118
