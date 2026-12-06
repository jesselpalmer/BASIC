# WAR source review

The March 1975 description and listing, pages [230–231][book], identify an
unknown author and a program found on a DIGITAL in-house DECsystem-10. This
is WAR, separately preserved from WAR-2. The printed machine identification
does not establish a specific DECsystem-10 BASIC version.

The [raw fixture](../scripts/package/fixtures/classic/war.bas) preserves the
pinned corpus bytes. The [reviewed text](../scripts/package/fixtures/classic/war-mar75-text.bas)
restores the printed card example `S-7` at 110, three bell characters at 470,
the newline after the tie message at 530, and `L(P+1)=0` at 540. The raw
`<>0` comparison prematurely declares the shuffled pack exhausted after its
first deal. The description explicitly explains that the printed `^G`
notation at 470 and 650 denotes the teletype bell; the reviewed fixture encodes
those as byte 7, rather than the literal caret and letter G.

## Archived execution and selected profile

The [RSTS reference](war-rsts-reference.json) executes the complete reviewed
listing on reconstructed RSTS V4A-12 MA2 and archived V04B-17. The original
DECsystem-10 dialect remains unverified.
The capture omits `270 RANDOM` only to retain the stock initial random stream.
Both builds match 26 card pairs, two invalid-answer retries, two ties, the final score and
deck exhaustion. Cards are READ from the string DATA and shuffled by the
original FOR-loop algorithm; terminal bells remain in the transcript.

The exact reviewed source rejects `RANDOM` at 270 before effects. `RANDOMIZE`
and `RND(X)` already belong to the selected subset. The archived introductory
and score lines establish the [ordinary PRINT wrapping rule](print-layout-conformance.md#selected-ordinary-print-margin)
at the 72-column margin. The example loads the reviewed file and changes only
line 270 from `RANDOM` to `RANDOMIZE`.

With zero host entropy, the library and installed CLI/editor match all 3,012
archived transcript characters, including `? ` for each of the 28 blank
`INPUT` prompts. The program consumes every recorded answer and halts at
line 700. The browser matches the same game with its own prompt display
and input echo. All three verify fresh runs, and the installed editor saves
and reloads the exact portable document.

Choose **WAR · BASIC-PLUS adaptation** in the [playground][playground] and use
uppercase `YES` or `NO` at the prompts. The archived outcome establishes a
selected-profile run. The original dialect remains open in the 108-file gate.

```sh
python3 scripts/research/capture-war-rsts.py \
  --simulator /path/to/simh/BIN/pdp11 --v4a-disk /path/to/raw-v4a.dsk \
  --v4b-disk /path/to/RSTS11v4B.DSK --output /tmp/war-rsts-reference.json
```

[book]: https://archive.decromancer.ca/bitsavers.org/pdf/dec/_Books/101_BASIC_Computer_Games_Mar75.pdf#page=230
[playground]: https://basic-playground-rho.vercel.app/
