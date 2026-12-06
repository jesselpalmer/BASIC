# PRINT literals and terminal continuation on archived RSTS V04B-17

The October 1972 BASIC-PLUS manual describes single or double quote pairs for
string constants. It places a terminal LINE FEED between statement elements,
with an unnumbered continuation row, and allows adjacency between a quoted
string and other PRINT items. [String constants, §5.1.1][strings] ·
[Terminal continuation, §2.3.2][continuation] ·
[LINE FEED placement][continuation-placement] · [PRINT items, §3.3.2][print]

Twelve authored terminal probes on RSTS V04B-17 record LIST spelling and
RUN behavior. [Exact reference](rsts-v4b-literal-lines-reference.json)

| Probe                                 | LIST and RUN observations                                                                                                                                                                                                                                       |
| ------------------------------------- | --------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| RETURN after a quoted PRINT item      | The balanced and unmatched double quote cases both list exactly as typed and print `ALPHA` followed by `TAIL` on the next line. The paired single quote probes have the same behavior.                                                                          |
| RETURN after the `&` shorthand        | The balanced and unmatched double quote cases both preserve the shorthand and the submitted quote spelling in LIST. They produce the same output as the corresponding PRINT cases.                                                                              |
| Punctuation inside the PRINT item     | The unmatched double quote case prints the colon, backslash, semicolon, exclamation mark and ampersand as literal text. In the balanced control, the colon after the closing quote starts a second PRINT on that same numbered line.                            |
| LINE FEED between PRINT items         | After a balanced double-quoted item, LINE FEED keeps the unnumbered row in LIST and RUN prints `LEFT-MIDDLE-RIGHT`. Omitting the closing double quote immediately before that LINE FEED preserves the submitted spelling in LIST and gives the same RUN result. |
| LINE FEED inside an attempted literal | Entering `10 PRINT "ALPHA` with LINE FEED and then `BETA"` with RETURN gives `SYNTAX ERROR at line 10`. LIST prefixes the continued numbered line with `?` and RUN reports `ILLEGAL STATEMENT at line 10`.                                                      |
| RETURN before an unnumbered row       | Substituting RETURN for the LINE FEED after the balanced PRINT item makes the monitor respond `WHAT?` to the next row. LIST omits that unnumbered row and RUN prints `LEFT-` then `TAIL` on the next line.                                                      |

The missing closing quote in the [ANIMAL listing](animal-source-review.md) is
consistent with this build's terminal behavior. The original listing's exact
revision and the input bytes behind its printed line breaks remain unknown.
The archived probes cover numbered terminal PRINT on V04B-17. V4A-12 behavior,
source-file import and execution of the complete game require separate evidence.

## Reproduce the capture

Use Python with `pexpect`, a PDP-11 SIMH build from commit
`698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and the archived RK05 disk with
SHA-256 `653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`.
[RK05 disk][disk] · [Pinned SIMH source archive][simh]

```sh
python3 scripts/research/capture-rsts-v4b-literal-lines.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner verifies the disk hash and boot identifiers, boots a private disk
copy with an isolated SIMH configuration and disables guest Ethernet. Each
entry in `keys` includes the exact terminal key byte, `\r` for RETURN or `\n`
for LINE FEED. `entryResponses` records the monitor text after each row
with a response, counted from one. The LIST and RUN bodies preserve carriage
returns, line feeds and spaces after the monitor title and final prompt
separator are removed. LIST displays continued rows with LF CR and regular rows
with CR LF. To record a capture, pass `--output` with a new path.

[strings]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=68
[continuation]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=20
[continuation-placement]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=21
[print]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=36
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
