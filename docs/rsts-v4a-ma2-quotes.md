# Closing quotes on numbered RSTS V4A-12 lines

The selected RSTS V4A-12 software MA2 build accepted these numbered lines
without entry diagnostics. LIST preserved each line exactly, including the
omitted closing quotes. In each capture and replay session, two successive
RUNs of each program agreed. The
[reference](rsts-v4a-ma2-quote-reference.json) contains the complete programs
and output.

| Line in the probe          | Output in order                             |
| -------------------------- | ------------------------------------------- |
| `100 PRINT "INNER":RETURN` | `INNER`, `AFTER`                            |
| `100 PRINT "INNER:RETURN`  | `INNER:RETURN`, `FALLTHROUGH`, `AFTER`      |
| `100 PRINT "INNER`         | `INNER`, `FALLTHROUGH`, `AFTER`             |
| `100 &"INNER":RETURN`      | `INNER`, `AFTER`                            |
| `100 &"INNER:RETURN`       | `INNER:RETURN`, `FALLTHROUGH`, `AFTER`      |
| `10 LET A$="INNER:PRINT`   | `INNER:PRINT` from the following `PRINT A$` |
| `10 A=1:PRINT "X:Y`        | `X:Y`                                       |
| `10 PRINT 7;"X:Y`          | ` 7 X:Y`                                    |
| `10 A=1:LET B$="B:END`     | `B:END 1 ` from the following `PRINT B$;A`  |
| `10 B$="Y:END`             | `Y:END` from the following `PRINT B$`       |
| `10 PRINT 'A:END`          | `A:END`                                     |
| `20 A$(1)="HI`             | `HI` from the following `PRINT A$(1)`       |

In the omitted-quote probes, the physical line ends the open string. A colon
inside the open literal is part of the string. The `FALLTHROUGH` sentinel shows
that the apparent inline `RETURN` was printed, and a later numbered `RETURN`
resumed the caller. A real colon before `PRINT` or `LET` still separates
statements. The follow-up probes cover a later PRINT item after a semicolon,
a single-quoted PRINT literal, an implicit scalar string assignment, and a
string-array element assignment on the same selected V4A-12 build.

## Reconstruction and replay

Build the scratch system from the [pinned media and procedure](rsts-v4a-build.md).
The reproduction used DOS Monitor V004A and exact input tape hashes. All eight
generated DOS payload hashes and the original MA2.OBJ payload hash matched the
[build record](rsts-v4a-build.json). Every absolute-loader record passed its
checksum. Record counts, address ranges, transfer addresses, and reconstructed
image hashes matched the build record. The local SIMH executable came from the
pinned commit source archive and reported no Ethernet support.

The new raw pre-REFRESH RK05 image has the SHA-256 in the quote reference and
differs from the earlier raw disk SHA-256 in the build record. The eight
generated payloads and both reconstructed absolute-loader images are
byte-identical to the pinned versions. The capture and replay boots used the
documented manual clock enable and reached the initial BASIC prompt after the
missing INIT messages. Each used `REFRESH` and `START` on its scratch copy.

With Python and `pexpect`, run the verifier on the raw disk before REFRESH.

```sh
python3 scripts/research/capture-rsts-v4a-quotes.py \
  --simulator /path/to/pdp11 \
  --disk /path/to/raw.dsk
```

The verifier accepts the two captured raw disk hashes in the build and quote
references. A new reconstruction may produce a different raw image digest.
For that image, verify the generated payloads and both reconstructed loader
images against the pinned build record, then record its raw pre-REFRESH
digest for review before adding it to the replay references.

The runner boots a private copy, verifies the SIMH revision and RSTS
identification, and checks each LIST and two RUNs per program. Expected output
removes the monitor header and blank line before Ready and normalizes CRLF to LF.
