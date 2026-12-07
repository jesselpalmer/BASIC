# EduSystem 50 BASIC in the TSS/8.24 sample kit

The SIMH sample RF08 disk boots a monitor that identifies itself as `TSS/8.24`.
Its system catalog lists `BASIC.SAV` with 38 segments, protection `12`, and
file date `31-MAR-76`. Starting this executable prints `NEW OR OLD--`. The
catalog date identifies the file in this kit. The interpreter revisions used
for the printed BANNER and DOGS submissions remain unresolved. [SIMH sample
kit][kit] · [Setup and media terms][simh] · [BANNER description][banner] ·
[DOGS source review](dogs-source-review.md)

## Observations

Five authored programs exercise the kit's BASIC. The [capture][capture] preserves
numbered source, the exact `LIST` response, input prompts, and `RUN` output. A
simple arithmetic control prints `CHECK 7`.

- Indexed `LINPUT` splits terminal input into six-character strings. The first
  chunk from `A,B"C DEFGH!` retains the comma, quote, and trailing blank. The
  second contains `DEFGH!`. The last two targets are empty. [DEC guide,
  §4.2.13.4][input]
- With nine indexed targets, a 49-character line fills eight targets and the
  first character of the ninth. A 50-, 51-, or 54-character line produces
  `LINE TOO LONG` and prompts `MORE?`. Each run accepts `SHORT` on retry,
  storing it in the first target and leaving the final two targets empty. The
  March 1975 book advertises 54 characters for BANNER, while the August 1975
  guide states a 50-character limit and says `MORE?` cannot occur for string
  `LINPUT`. The tested kit accepted 49 characters and displayed `MORE?` on
  the longer inputs.
  [BANNER description][banner] · [DEC guide, §4.2.13.4][input-limit]
- `CHANGE B$(1) TO A` puts the length of `HI?` in element zero. The printed array then shows
  ASCII codes 72, 73, and 63 and ends with three zeroes. The probe changes
  element one to
  81 and uses `CHANGE A TO B$(2)` to print `QI?`. [DEC guide,
  §4.2.13.6][change]
- `PUT` and `GET` move a numeric field and a string field through record zero.
  Each transfer changes the index from zero to one. `CLOSE` and `OPEN` retain
  `17` and `ALFA` for the next read within the run. The program issues `UNSAVE 8`
  after reading and repeats with the same output. DOGS's original first-run
  seeding, adjacent cross-file reads, and persistence between launches still
  require verification. [DEC guide, §§4.3.2–4.3.4][records] ·
  [DOGS source review](dogs-source-review.md#disk-records-and-terminal-behavior)

## Replay

Use Python 3 with `pexpect` and the PDP-8 simulator built from the [pinned SIMH
source archive][simh-source]. Build with `make pdp8 NONETWORK=1 NOVIDEO=1
BUILD_SEPARATE=0 USEFUL_PACKAGES= AUTO_INSTALL_PACKAGES=`. The downloaded kit
and its bootstrap and RF08 disk have size and SHA-256 checks in the capture.

```sh
python3 scripts/research/capture-edusystem50-tss8.py \
  --simulator /path/to/simh/BIN/pdp8 \
  --kit /path/to/tss8.zip
```

The runner boots separate disposable disk copies for the system catalog and
programs. SIMH's extra terminal listener binds only to `127.0.0.1` and the
simulator reports no Ethernet. The guest clock starts at noon on 1 April 1976
for replay. The runner paces input and checks the full terminal echo, then
compares listing and run frames with their original CR LF and spaces.

[kit]: https://simh.trailing-edge.com/kits/tss8.zip
[simh]: https://simh.trailing-edge.com/pdf/simh_swre.pdf#page=4
[simh-source]: https://codeload.github.com/simh/simh/tar.gz/698dc8a1b2135ab03f1da0be9ee44b5f1beeadc6
[banner]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=24
[input]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=63
[input-limit]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=64
[change]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=66
[records]: https://bitsavers.trailing-edge.com/pdf/dec/pdp8/tss8/DEC-08-E50UA-A-D_UG_Aug75.pdf#page=72
[capture]: edusystem50-tss8-reference.json
