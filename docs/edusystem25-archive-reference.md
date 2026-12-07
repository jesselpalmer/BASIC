# EduSystem 25-F BASIC on archived DECtape

The `EduSystem25.tu55` image distributed with Bernhard Baehr's PDP-8/E Simulator
2.6.2 boots to an OS/8 command prompt. The [tutorial][tutorial] identifies the
tape as based on Martin Eberhard's DECtape and starts BASIC with `R EDU25F`. On
pinned SIMH, that command prints `EDUSYSTEM 25-F BASIC` and starts a two-user
configuration. Only the local console supplies probe input. The tape identifies
one EduSystem 25 BASIC variant. The exact interpreter revision used by the
printed HELLO remains unresolved. [HELLO listing][hello] · [Distribution][package] ·
[Capture][capture]

## Observations

- Both `PRI` and `PRINT` execute. The arithmetic probe prints 7 for `2+5`,
  `1+(2*3)`, and `1+2*3` on each run. `LIST` preserves the entered command
  spellings. [DEC handbook, p. 6-2][abbreviations]
- A single `LINPUT A$` puts the input character count in `A$(0)`. This probe
  reports 13 and prints chunks `[A,B"C ]`, `[DEFGH!]`, and `[Z]`. The brackets
  expose the trailing space in the first chunk. A second run with `QR` reports
  2 and prints `[QR]` and two six-space chunks in the remaining inspected
  positions. [DEC handbook, p. 6-10][input]
- In both runs, `INP B$` takes `ABCDEFGHIJK` and prints `[ABCDEF]`. This is the
  single-string `INPUT` path documented separately from `LINPUT`.
  [DEC handbook, p. 6-10][input]

## Replay

Extract `EduSystem25.tu55` from the [public package][package] and supply it as a
file. Its size and SHA-256 are recorded in the capture, along with the original
package hash. Use Python 3 with `pexpect` 4.9.0 and build `pdp8` from the
[pinned SIMH source][simh] with `make pdp8 NONETWORK=1 NOVIDEO=1`.

```sh
python3 scripts/research/capture-edusystem25-archive.py \
  --simulator /path/to/simh/BIN/pdp8 \
  --tape /path/to/EduSystem25.tu55
```

The runner validates the tape before startup, boots a separate disposable copy
per probe, and binds SIMH's auxiliary terminal listener to `127.0.0.1`. It
paces and verifies the terminal echo and compares the exact `LIST`, prompt,
and `RUN` bodies, including carriage returns and spaces.

[tutorial]: https://www.bernhard-baehr.de/pdp8e/quickstart20.html
[package]: https://www.bernhard-baehr.de/pdp8e/resources/pdp8e_simulator_2.6.2.dmg
[capture]: edusystem25-archive-reference.json
[hello]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=121
[simh]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
[abbreviations]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/EduSystem_Handbook_197301.pdf#page=250
[input]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/EduSystem_Handbook_197301.pdf#page=258
