# Statement separators on archived RSTS V04B-17

The October 1972 BASIC-PLUS manual specifies colons between statements on a
numbered line. The archived RSTS V04B-17 system accepts both colons and
backslashes in the probes below. Backslash behavior on V4A-12 needs a
revision-matched probe. The selected `basic-plus-v4a12-ma2` scanner currently
reports an unsupported lexical form for a bare backslash. [October 1972 BASIC-PLUS manual, §2.3.1][manual] ·
[Selected scanner conformance](scanner-conformance.md)

The [reference](rsts-v4b-separators-reference.json) records complete submitted
source lines and program output. Each LIST matched the submitted source,
including the original separator bytes.

| Probe                     | Observed behavior                                                                           |
| ------------------------- | ------------------------------------------------------------------------------------------- |
| Colon and backslash       | Both assignments execute on each line and the two final values are 2.                       |
| Mixed separators          | Four dependent assignments on one line produce 1, 2, 3 and 4 in order.                      |
| False IF before backslash | The conditional line's tail is skipped and `NEXT` prints on the next line.                  |
| Quoted backslash          | The quoted backslash prints literally. The one after the quote starts the next statement.   |
| Remark backslash          | REM retains the backslash and the apparent PRINT as remark text. Only the next line prints. |

## Reproduce the capture

Use the archived RK05 disk with SHA-256
`653dca363a376ba6a99a434cbacac7cd6ef050993db70184430544062802343f`, a PDP-11
SIMH build from commit `698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6`, and Python
with `pexpect`. [RK05 disk][disk] · [Pinned SIMH source archive][simh]

```sh
python3 scripts/research/capture-rsts-v4b-separators.py \
  --simulator /path/to/simh/BIN/pdp11 \
  --disk /path/to/RSTS11v4B.DSK
```

The runner boots a private copy of the hash-checked disk, isolates the SIMH
startup configuration, and disables the guest Ethernet devices. It checks the
boot identifiers, checks the clean SIMH banner, and compares LIST and RUN after removing the monitor titles
and separators. The reference uses LF line endings and preserves terminal
spacing. To record observations instead, pass `--output` with a new path.

[manual]: https://bitsavers.trailing-edge.com/pdf/dec/pdp11/rsts-11/V004/DEC-11-ORBPA-A-D_BASIC-PLUS_LangMan_Oct72.pdf#page=20
[disk]: https://iamvirtual.ca/PDP-11/RSTS-11/RSTS11v4B.DSK
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
