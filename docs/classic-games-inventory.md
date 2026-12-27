# Pinned classic-game inventory

This is the initial **research baseline**, not a certified compatibility matrix.
The [structured source ledger](classic-games-ledger.json) records all files,
book/dialect hints and explicit unresolved statuses. The
[source review records](classic-source-review.md) add inspected scan evidence;
the [dialect design](dialect-design.md) defines implementation boundaries.
[Roadmap](classic-games-roadmap.md) and [source audit #115](https://github.com/jesselpalmer/BASIC/issues/115)
own dialect/validity decisions and behavioral oracles.

`bun run check:corpus` validates this ledger before the ordinary test and
packaging gates. It fails closed if the 108-entry accounting, pinned upstream
or native baseline, schema-v1 blocker states, evidence references, acceptance
surfaces, fixture identities, Markdown anchors or source table drift. Passing
this structural gate is not source certification or a behavioral compatibility
result; the unresolved rows and release blockers below remain authoritative.

- Upstream: [https://github.com/maurymarkowitz/101-BASIC-Computer-Games](https://github.com/maurymarkowitz/101-BASIC-Computer-Games).
- Exact commit: `45f75052be3f436f2e575f58d4aa611484268227`.
- Inventory: **108 `.bas` files**, 13,274 physical lines including blanks.
- Interpreter baseline: `201b52422edc75c518703874a459b6a83eef5726`.
- Read-only method: call the exported `parseProgram` once per unmodified UTF-8 file,
  record the first thrown diagnostic; SHA-256 is over raw file bytes. No execution
  or parser changes were performed. All 108 report a failure, so **zero parsed**.
- Tokenization may find an error before statement parsing reaches earlier missing
  features; a first diagnostic is not an exhaustive feature inventory or a source
  validity verdict. The underlying parser is the current native dialect.
- Every row is **pending source/dialect certification** and behavior testing.
  Known source concerns below do not certify all remaining text. No file is marked
  invalid merely because it currently fails.

| File                                                                                                                                | Raw SHA-256                                                        | First reported native diagnostic                                                                                                            |
| ----------------------------------------------------------------------------------------------------------------------------------- | ------------------------------------------------------------------ | ------------------------------------------------------------------------------------------------------------------------------------------- |
| [1check.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/1check.bas)   | `87b6ea841f5e6ff0af0718ef3f4f905c992535455afd5d3400b1e2946c30d04f` | label 68, column 4: Unsupported statement "DIM"                                                                                             |
| [23mtch.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/23mtch.bas)   | `6406621c19cfac9961d0b4fa36ba50d322f4697648b1021fe99cace6ef9d8896` | label 340, column 5: Unsupported statement "GO"                                                                                             |
| [3dplot.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/3dplot.bas)   | `37a24eff0b3ff254479d22e0318800342d4a19deecfd8c46ee6c9f108a95d01a` | label 5, column 3: Unsupported statement "DEF"                                                                                              |
| [aceydu.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/aceydu.bas)   | `686b00f4ca413243877764e9bec6d3318831884bfa8bc8ffab07749b6e1142c4` | label 160, column 10: Unexpected character ":"                                                                                              |
| [amazin.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/amazin.bas)   | `bb31020296c2d58888623373ad5da26d2095c6fa60aa4d959a4b733df3bd73ad` | label 100, column 5: Unsupported statement "RANDOMIZE"                                                                                      |
| [animal.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/animal.bas)   | `166ceaf64af188b7937f0d1902d5a5d537051030ac45a23619b1d8bead3777a4` | label 100, column 5: Unexpected character "&"                                                                                               |
| [awari.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/awari.bas)     | `710941bd1b5d71b56d6b4cec2b50a892d078b59893d7f00ce168f49b1fa46125` | label 10, column 24: Unexpected character ":"                                                                                               |
| [bagels.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bagels.bas)   | `032c831d2d037bcad31a0621bcc5b766119957c58d2e617fa88c4e3d5319cf53` | label 40, column 13: Unexpected character ":"                                                                                               |
| [banner.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/banner.bas)   | `526a9eaa9840ee50392ec9fdc9c8553f18075d36fa0c47f46438a9dd96347ee0` | label 200, column 42: Unexpected character "\\"                                                                                             |
| [basbal.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/basbal.bas)   | `0cf3efbea619a50b2ab913b0304cabc5e25a5e2c0d90250c343ab71b0293a8bc` | label 110, column 10: Invalid decimal literal "1TO19"                                                                                       |
| [basbl1.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/basbl1.bas)   | `2c3ac95029628b46505d33f55925e630e542a43d5c27d9ac09b3662a2e6de7c4` | label 110, column 15: Unexpected character "\\"                                                                                             |
| [basket.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/basket.bas)   | `9ac96c11530e6770bacc369c658201bb569189bb965719b5e5f2d5cd2288e622` | source line 7, column 1: Invalid line label "70PRINT\""; expected 1 through 65535                                                           |
| [batnum.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/batnum.bas)   | `c66b9a6302d7ca27f199eecf1a3e75a017d99365159d641bb60f94c1c63d6a7f` | label 440, column 12: Unexpected token ","                                                                                                  |
| [battle.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/battle.bas)   | `e45ce84b72af6e7d23e95e1b59e401cfd1097e928b6b86ac9e6683a47bb4c56b` | label 40, column 9: Unexpected character "["                                                                                                |
| [bingo.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bingo.bas)     | `21527387120cf5a39b0c5af41471b49806d76c715ab55cf15f93e30d475c2993` | label 600, column 10: Unterminated string                                                                                                   |
| [blkjac.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/blkjac.bas)   | `99b3cc055a32dd67949635f7130f5ff4f1d8f14e00dd813616baad6d090adaf4` | source line 21, column 1: Invalid line label "115."; expected 1 through 65535                                                               |
| [blkjak.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/blkjak.bas)   | `7f1a2e9c60e540534ab1aebacb8784e380a8b83a8e542649981d685278eecbac` | label 6, column 8: Unexpected character "\\"                                                                                                |
| [boat.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/boat.bas)       | `7b2adca706bf02ce937112654d66cccbe17e8798265ef95800d74724a6307f94` | source line 92, column 1: Invalid line label "820PRINT\""; expected 1 through 65535                                                         |
| [bomber.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bomber.bas)   | `5feb712d2e6c7f02ba588787d1baa25fd55746eeb6c087d95aaac845b8ce3702` | label 5, column 9: Unexpected character ":"                                                                                                 |
| [bounce.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bounce.bas)   | `a5010e3085220dfef1cf9d19c6c4a520c382c5e53df5d2076b11b3ad92c1b672` | label 200, column 13: Unexpected character "^"                                                                                              |
| [bowl.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bowl.bas)       | `0d906f680f09fcacc4d3dd22c57258174b7236a715c84c694d73e1aeda79885f` | label 630, column 10: Unexpected character "\\"                                                                                             |
| [boxing.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/boxing.bas)   | `b39ff371808b5234ee9f9a134d9935bcc27d5b827cbfa1f73b0522d080e53b95` | label 2, column 3: Unsupported statement "J"                                                                                                |
| [bug.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bug.bas)         | `491b8690fecb9165e231c3b29ec9fda9d064461841a7e47c06221aba788eb0c9` | label 40, column 10: Unexpected character "["                                                                                               |
| [buleye.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/buleye.bas)   | `0524ba20134afa28d0198f240acee89dc3868e87c0034fafe2565ca1ffe496ba` | label 20, column 28: Unexpected character "\\"                                                                                              |
| [bull.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bull.bas)       | `0d4de8f7cb5663bbcc49967c673da7baaaef6172f733f9185d9f0798c35c5a6f` | label 1390, column 61: Unexpected character "^"                                                                                             |
| [bullcow.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/bullcow.bas) | `f1184f9024a977b2c86057a136dace7d8ec0fab63b05425547702f3525031165` | label 15, column 13: Unexpected character ":"                                                                                               |
| [buzzwd.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/buzzwd.bas)   | `db72b73ff978a030486616fd961f70bae322935e05b14782b808951261ce42ce` | label 350, column 10: Invalid decimal literal "1THEN"                                                                                       |
| [calndr.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/calndr.bas)   | `c42b11a6afdcda9815b2d91d8b1a379a615451f7bdf47153d0175fcf01f422ef` | label 110, column 5: Unexpected character "'"                                                                                               |
| [canam.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/canam.bas)     | `fc32ec9902ad8532eee9ae54c6fc6094d56488fb5fd3d3fc5918d1df44a90726` | label 100, column 5: Unexpected character "'"                                                                                               |
| [change.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/change.bas)   | `658c2681bf1ca9afa4d57a263e6758165ba390d561f76ee6a92fd53e915e1b13` | label 4, column 8: Unexpected character "\\"                                                                                                |
| [checkr.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/checkr.bas)   | `cbb1a2b6f8bc971fef162e8de67ba67af25a6c61a55cbc38559928afb93c26b4` | label 1200, column 12: Invalid decimal literal "1TO8"                                                                                       |
| [chemst.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/chemst.bas)   | `94f3d0dc79464473276d21de6e338488c7e84b6feac17364dd71ce93637634c5` | label 120, column 12: Unexpected token "\"LITERS OF KRYPTOCYANIC ACID. HOW MUCH WATER\""                                                    |
| [chief.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/chief.bas)     | `4077ac9c2aaa02df410442637336e21a2a0c753d88df2cb1c49b559f972286f8` | label 310, column 10: Unexpected character "\\"                                                                                             |
| [chomp.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/chomp.bas)     | `03500272496fb39a1aacc0137c44000f08804698d43a0387cb16265b6ac27a55` | label 160, column 5: Unsupported statement "F"                                                                                              |
| [civilw.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/civilw.bas)   | `526d1c18665055c871c46f1deea1548834f6e14fbc46f82a35100c0ab0bdf045` | label 1, column 10: Unexpected character ":"                                                                                                |
| [craps.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/craps.bas)     | `ba7e4bbc68a2061278844188f64dce6594e68e5e43c0d75bd748fdecd57d208c` | label 90, column 17: Unexpected character "\\"                                                                                              |
| [cube.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/cube.bas)       | `d17aa56fbd9fbc27dd6ba3a8a46605d2674b196d461b15e7a72444ca5be42ae0` | label 480, column 10: Invalid decimal literal "0THEN500"                                                                                    |
| [diamnd.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/diamnd.bas)   | `d8da61641ee23354bcc763ab2d69002fe4e68dce31829c2a6d8ac99023d162fb` | label 5, column 10: Unexpected character "\\"                                                                                               |
| [dice.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/dice.bas)       | `b5d6fa09957b1f5eb780226c3e150dc6651a12e571290494adce94c0dea06e85` | label 110, column 10: Unexpected character "\\"                                                                                             |
| [digits.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/digits.bas)   | `260c8a3d4fe9850736db416b5320e18bc5011962c0b181586d916f6e308ac2fa` | label 340, column 10: Unexpected character "\\"                                                                                             |
| [dogs.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/dogs.bas)       | `ea02dfddd89f54826a125b943526a691a16b8aa93886e42a0f01cece084278b9` | label 35, column 17: Unexpected character "\\"                                                                                              |
| [even.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/even.bas)       | `1d83a93a9c29e4cb912985bf043d8bbaa82f4619fbef921579f5bd4a00fecc92` | label 20, column 4: Unsupported statement "DIM"                                                                                             |
| [even1.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/even1.bas)     | `de131e03bc803d2924ef5aba12abb2136cc38d7c2bd7efb41ac9b4d772bb7ae2` | label 1, column 49: Unexpected character ":"                                                                                                |
| [fipfop.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/fipfop.bas)   | `ce41c81c5db270e429a891d8b0883b63bf1af3838f0911518ab7669a5b619f1e` | label 100, column 5: Unexpected character "&"                                                                                               |
| [footbl.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/footbl.bas)   | `433f309826eaa8c444e6dff222972502e862cca9f1b029b974ff363a1da94553` | label 650, column 48: Unexpected character "^"                                                                                              |
| [fotbal.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/fotbal.bas)   | `8727a43082b4a914da0be60759d4ed3eecbcd826009ad2219ac6b9ca0530be46` | label 145, column 10: Unexpected character "\\"                                                                                             |
| [furs.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/furs.bas)       | `7d9789125f689112f191bef023024f1601456e2ee61e3bfa622c17aad64c8a0b` | label 1175, column 35: Unexpected character "^"                                                                                             |
| [golf.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/golf.bas)       | `e6eb8ea402a4fab51cdd62de4d42ca33ced97c74fd0efcc9fd886ffe66f15fce` | source line 1, column 1: Invalid line label "100RANDOMIZE"; expected 1 through 65535                                                        |
| [gomoko.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/gomoko.bas)   | `d935a714e8df553a8faf9c2ee54467759cfb15cc5dac9aff3bba5610cc10c072` | label 10, column 9: Unexpected character "\\"                                                                                               |
| [guess.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/guess.bas)     | `d7f8c25bdd3ad6885ba33159b16701ff2f18371db2ad04e2478a4c73d4c78ce8` | label 1, column 3: Unsupported statement "PRI"                                                                                              |
| [guner1.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/guner1.bas)   | `e8351c046553c756dcea71fba92e29ebf5e0b4402ea2839a7460c8f960eb937c` | label 110, column 5: Unsupported statement "DIM"                                                                                            |
| [gunner.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/gunner.bas)   | `a3b0b9efc0d6c83e7854d1c23ad6f85aa9ca80b521c906cd1b2eadefc4452ecb` | label 170, column 44: Unexpected character "\\"                                                                                             |
| [hang.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hang.bas)       | `58f4fbda78a8a1530cf5c196a88fcb3552f0b23f1619c09a51f81af0ebc34054` | label 25, column 4: Unexpected character "&"                                                                                                |
| [hello.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hello.bas)     | `ecdff1f5efea72a13e84f49dd23ff3f7f82c220070409bfb63acce5ddd952ebf` | label 20, column 7: Unexpected character "\\"                                                                                               |
| [hex.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hex.bas)         | `e51501edcd3abfb50dc9e3534aaa4d230a52fe97003059a26dd280323ec82d38` | label 1, column 3: Unexpected character "!"                                                                                                 |
| [hi-lo.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hi-lo.bas)     | `9d579faa15340c3b2eccae30ccfe3f0bb1ec0530b47e150617e5de7201337608` | label 170, column 8: Unexpected character "\\"                                                                                              |
| [hi-q.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hi-q.bas)       | `08f884e5330f7ef500cb523372604000cc43bb6c7fd4b10c06df61bf2b821b14` | label 4, column 35: Unexpected character "\\"                                                                                               |
| [hmrabi.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hmrabi.bas)   | `65f7cdc1e4808344492e4dd7ceaba4a5f46e4f714a7c69d7ea0dbb146fcb3ab8` | label 88, column 52: Unexpected character ":"                                                                                               |
| [hockey.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hockey.bas)   | `5f5d0fc906aa547a760b0318eec5621fa7c5f84a3013c90e7b43ae17e9893ca2` | source line 69, column 1: Invalid line label "\\700"; expected 1 through 65535                                                              |
| [horses.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/horses.bas)   | `cbc3fed02ad1c86fc00f8d6a2f7428ffd4fa748a789542bf775be4e5adf0035d` | label 2, column 13: Unexpected character "\\"                                                                                               |
| [hurkle.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/hurkle.bas)   | `0844c09f09d41a89b86af8be947bfec6b0769b1cecb65604075644be0e6b7c5e` | label 530, column 18: Unexpected character "\\"                                                                                             |
| [kinema.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/kinema.bas)   | `2e132c859ae75104ca48afcc371a831bb726e86b4b3677e6d0e042c1da3ea81b` | label 115, column 8: Unexpected character "^"                                                                                               |
| [king.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/king.bas)       | `a03d3f1b189d0d8b6bc0293a64e5cadb7e09c192937687f3278386044e2fdb91` | label 310, column 31: Unexpected character ":"                                                                                              |
| [letter.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/letter.bas)   | `cd8b98f301030f3dacde48a8315861befcd113fe8cfe9bcaf318b35db1015568` | label 100, column 33: Unexpected character "\\"                                                                                             |
| [life.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/life.bas)       | `a3ae4a6be0b627b26a72b6b66c3809afad3b5e6efecc36d836c3cd5f6956f113` | label 2, column 16: Unexpected character "%"                                                                                                |
| [life2.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/life2.bas)     | `047474f16b61cac8e57fb573ef9c783c5c5eabe6f8eed13ac7bcee610f6a9dde` | label 10, column 9: Invalid decimal literal "1TO18"                                                                                         |
| [litqz.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/litqz.bas)     | `7a5413791f32b84ab360d4a842aeb30b8c479ff302c9bc220a1cb50f85d95c8b` | label 12, column 9: Unexpected character "\\"                                                                                               |
| [mathd.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mathd.bas)     | `0bd1003eeffa08a8d6dd35ef125de3e067611bcbee9c913c593f80e7217efe9e` | label 100, column 5: Unsupported statement "RANDOMIZE"                                                                                      |
| [mnopfl.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mnopfl.bas)   | `5d3e6957d28e52c3cc705d1b2718409a5949b38678c609cd032e8bcc00bc3b0b` | label 1, column 4: Unexpected character "!"                                                                                                 |
| [mnoply.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mnoply.bas)   | `91e158274c3b57c62531e80de8e9a8582e48e67aa62e4bcb1175115ad163f2a8` | label 1, column 3: Unexpected character "!"                                                                                                 |
| [mugwump.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/mugwump.bas) | `55d681394e56370b0dc89dd00d806fad3dc6fd22247ac17b71ccdb891aac47d3` | label 380, column 22: Unexpected character "^"                                                                                              |
| [nicoma.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/nicoma.bas)   | `bf6a70bf29ee28019e9f9107a18a5ad8998a2317793318de6af472854f6f6a04` | label 90, column 4: Unsupported statement "SLEEP"                                                                                           |
| [nim.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/nim.bas)         | `3531bb430a0e0f28cd8421d0d1fd54f94589a191804b6a74d37c1f914ee46298` | label 120, column 39: Unexpected character "\\"                                                                                             |
| [number.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/number.bas)   | `ac9327a25a1dde2c233dba8a09711ce1af537f93d362cc01fb8842d313d0e5e6` | label 2, column 8: Unexpected character "\\"                                                                                                |
| [orbit.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/orbit.bas)     | `9e707f971337ed97c139904cd0b861ff6025a9236b17ef0fbb27036683cde9a8` | label 5, column 3: Unsupported statement "RANDOMIZE"                                                                                        |
| [pizza.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/pizza.bas)     | `8121dd57f5348872774e2e3173ee0b4ef09199636facc4880513dea1113d45cf` | label 10, column 9: Unexpected character "%"                                                                                                |
| [poet.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poet.bas)       | `42905382b7d0c768bc20165affd6c624b79d7b7d6eff39568033f8876d8c1217` | label 112, column 52: Unexpected character "\\"                                                                                             |
| [poetry.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poetry.bas)   | `a4ed3577292f2a8b136c0f3af3c5419c29f03dd9dddce8c244ac64864aac6636` | label 100, column 5: Unsupported statement "GO"                                                                                             |
| [poker.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/poker.bas)     | `fc75579fb88b14d99f74333ef1bc1a7a9f762b1736414c6a9312ddb180414fd3` | source line 1, column 1: Invalid line label "1DIMA(15),B(10)"; expected 1 through 65535                                                     |
| [qubic.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/qubic.bas)     | `7f68add855095e1df24621adb60a58b47dc0481736c7e1822d06f6f710740ed2` | source line 1, column 1: Invalid line label "0"; expected 1 through 65535                                                                   |
| [queen.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/queen.bas)     | `0e943c3da6547ae5a888fcdfc4848f3e466c907245655642bc36e141f06c7ed3` | source line 167, column 1: Invalid line label "99999"; expected 1 through 65535                                                             |
| [reverse.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/reverse.bas) | `e52d0bafedfdc5040b9fe0997a38c41553f6b1669b5b9821b651b3c249ecdd7a` | label 100, column 10: Unexpected character "\\"                                                                                             |
| [rocket.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rocket.bas)   | `401d6665afacbccb1a4486607bce33ad2e023522534e8bdffc63d9321e96d38c` | label 3, column 27: Unexpected character "\\"                                                                                               |
| [rocksp.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rocksp.bas)   | `6c777ca8abec29f04c3d3588ba03301f7e0eb27d9e39621b2489f5a3d6f3cb6b` | label 9, column 58: Unexpected character "\\"                                                                                               |
| [rockt1.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rockt1.bas)   | `1b238c24de29206c8b1b086bc4fedbef63e3173e3c578315e2c425ae0d0f9f15` | label 455, column 8: Unexpected character "\\"                                                                                              |
| [rockt2.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rockt2.bas)   | `6c3ce66235382828551cc02217557935041138e732e74d298fe384f9e90aae5d` | label 70, column 11: Invalid decimal literal "8.84361E"                                                                                     |
| [roulet.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/roulet.bas)   | `9f4ed131e1cf0b5f3ed0852d9e2068f52ac38c626d4277c1cfc5854e71a8aff7` | label 1030, column 12: Unterminated string                                                                                                  |
| [rusrou.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/rusrou.bas)   | `4243d3c6759e9a2b78133ba26ccd1bedd65cad74332a4eed10607daa2f61b8be` | label 10, column 9: Unexpected character "\\"                                                                                               |
| [salvo.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/salvo.bas)     | `df137be3b45d8b1c5c0031384c2b42b1efa6fa01de02a8aa824edb586eeb5a62` | source line 5, column 1: Invalid line label "1040DIMA(10,10),B(10,10),C(7),D(7),E(12),F(12),G(12),H(12),K(10,10)"; expected 1 through 65535 |
| [salvo1.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/salvo1.bas)   | `d8a8ec52b2ee352567dcf37c74d6e744aa7d2d09d1f13965852945aef1c8801f` | label 220, column 17: Unexpected character "\\"                                                                                             |
| [slots.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/slots.bas)     | `9a2972829e96bf7046386656e253bbdda8c29d95f922e25087ee6cdae238a1d7` | label 470, column 14: Unexpected character "\\"                                                                                             |
| [spcwar.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/spcwar.bas)   | `5b64b09daf9eb56abcbab41366d7280eb81806431e2580ef132212a3048693e0` | label 180, column 54: Unexpected character ":"                                                                                              |
| [splat.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/splat.bas)     | `94d5d9057ecb2b7eaf34662846f73ff4164461acad25bce04220add47f550c99` | label 30, column 31: Unexpected character "%"                                                                                               |
| [stars.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/stars.bas)     | `dbb5dfd36512e1507df85806e478644e004ca5033a12c5ade944406028c6c005` | label 130, column 5: Unsupported statement "RANDOMIZE"                                                                                      |
| [stock.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/stock.bas)     | `ff2381445047818a8cba6fca236fc053e8372cae3f36c8bb0f0881aae661967d` | label 109, column 12: Unknown function TAB                                                                                                  |
| [synonm.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/synonm.bas)   | `81e0671eda626980ff0e80f59cb81d82426c46ffac1bbcd60e7cce6a6da1747e` | label 20, column 17: Unexpected character ":"                                                                                               |
| [target.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/target.bas)   | `77722dad803a11c54db7088b0961e0cf609e0091cdb7a94e732069c39f9bd30b` | label 100, column 8: Unexpected character "\\"                                                                                              |
| [tictac.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/tictac.bas)   | `0d6a0a6ab2edc7e7f02efd1ae9cd844d9b4fa1cc3080fefc0d4b22051fd8bed2` | source line 58, column 1: Invalid line label "650LET"; expected 1 through 65535                                                             |
| [tower.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/tower.bas)     | `f2fb365ff612428885857284d191ffb99b31536cd092680bf2d852d2e47997f1` | label 180, column 35: Unexpected character "\\"                                                                                             |
| [train.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/train.bas)     | `f534b3620919f7c3d233d141266ecf2f500a21efce157ea7d19d49ce454f1239` | label 4, column 43: Unexpected character "\\"                                                                                               |
| [trap.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/trap.bas)       | `a7b881e91d474194732766ee4f6bc42ba6d6af76d8e4fb122fd2a1f9a1380b23` | label 10, column 5: Unsupported statement "G"                                                                                               |
| [ugly.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/ugly.bas)       | `c997e855a77950506b28ad377bc1ade974c9c645d2754c5a53c0eaa05933b6f9` | label 6, column 6: Unexpected character "\\"                                                                                                |
| [war.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/war.bas)         | `2b691983456b0ce787c5d6175e58f2a5096d10031bed71ac87dd704d4df2d401` | label 170, column 5: Unsupported statement "GO"                                                                                             |
| [war2.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/war2.bas)       | `ebfdb104dfdf10e1f660ba029f3be6a69e36b31d4c58d2e5b0f65966503ebe74` | label 2, column 3: Unsupported statement "PRI"                                                                                              |
| [wekday.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/wekday.bas)   | `450f5c887db233b65807a778aa3bfe45bab446be9be29720910bc587ade36588` | source line 2, column 1: Invalid line label "120PRINT"; expected 1 through 65535                                                            |
| [word.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/word.bas)       | `29732d86fed02d5af956e4800c2359f0b16cf176d94efca2a017771d43fc0776` | label 2, column 8: Unexpected character ":"                                                                                                 |
| [yahtze.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/yahtze.bas)   | `52f24c5eb310a323168ba0f77064424050704765096ee49d0d1e3dda3cd16391` | label 1000, column 6: Unsupported statement "A"                                                                                             |
| [zoop.bas](https://github.com/maurymarkowitz/101-BASIC-Computer-Games/blob/45f75052be3f436f2e575f58d4aa611484268227/zoop.bas)       | `63840e940c2a780ad04ba4a731ec2f9b7456504919d2b06bbd6eba59218f1683` | source line 1, column 1: Invalid line label "100PRINT\\PRINT\"READY\"\\\"PRINT"; expected 1 through 65535                                   |

## Source-review queue

- **life2.bas** has five miscopied loop delimiters and additional source
  differences in the March 1975 listing. The [LIFE2 review](classic-source-review.md#life2)
  pins the separately reviewed fixture and all seven printed sample boards.
  The raw ledger entry still requires dialect and execution evidence.
- **23mtch.bas:** printed page 227/PDF 229 has a terminal semicolon at label
  380 that the pinned transcription omits. The sample corroborates continuation
  of the following match-count output on the same line. The ledger records this
  as a reviewed edition/transcription difference, with no corrected fixture or
  complete source/dialect certification. See the source review's 23MTCH record.
- **1check.bas:** visually verified line 74 in the linked book scan, printed
  page 164/PDF 166: comma after B$, versus semicolon in raw upstream. Preserve raw
  and minimally corrected versions separately. Optional LET/arrays/adjacent PRINT
  are verified constructs, but the complete listing's dialect and remaining
  characters/paths still need certification. See the roadmap's primary references.
- **awari.bas:** the [source review](awari-source-review.md) verifies DIGITAL
  PDP-11 BASIC attribution and the zero history count in both listings. The
  original interpreter and complete execution remain open.
- **banner.bas:** the [source review](banner-source-review.md) verifies DIGITAL
  EduSystem 50 attribution and documents the string-array declaration, buffer
  indexing and output differences. The original `LINPUT` limits and complete
  banner rendering remain open.
- **basket.bas:** the [source review](basket-source-review.md) verifies the printed
  credit, compares the listing with the pinned source and a related archived
  PDP-10 version, and records terminal and RNG dependencies. The interpreter
  used for the book listing and historical replay remain open.
- **canam.bas:** NOTES warns about O$/Q$ transcription; later Dartmouth functions,
  MAT, numeric/string behavior and line continuations need edition-specific evidence.
- **bug.bas:** the [source review](bug-source-review.md) verifies the author credit,
  records changed picture and exit branches in the pin, and traces the RNG
  and terminal behavior visible in the sample. The original interpreter
  and full replay remain open.
- **bull.bas:** the [source review](bull-source-review.md) records the printed
  Timeshared-8 conversion, transcription differences, and the overstruck end
  of the formula at label 1390.
- **bullcow.bas:** the [BULCOW source review](bullcow-source-review.md) verifies
  Geoff Wyvill's printed credit and records the scoring and output differences
  and both sample outcomes. The original interpreter and historical replay
  remain open.
- **boat.bas:** the [source review](boat-source-review.md) records the tentative
  printed credit, changed calculations, reconstructed picture spacing and
  first preparation diagnostics across the public profiles. The original
  interpreter and historical replay remain open.
- **bomber.bas:** the [source review](bomber-source-review.md) verifies David
  Sherman's printed credit and documents changed dispatch targets, the duplicate
  label 260 in the pin and the flak calculation. The original interpreter and
  historical replay remain open.
- **boxing.bas:** the [source review](boxing-source-review.md) verifies Jesse
  Lynch's printed credit and records differences in the loop variable, jab
  calculation and output. The original interpreter and historical replay
  remain open.
- **buzzwd.bas:** see the [source review](buzzwd-edusystem30.md) for the printed
  listing comparison and the tested EduSystem 30 adaptation.
- **civilw.bas:** the [source review](civilw-source-review.md) verifies the
  printed student credits and records budget, description, casualty and battle
  data differences. The original interpreter and historical replay remain open.
- **animal.bas:** the [source review](animal-source-review.md) verifies DIGITAL
  RSTS-11 attribution, the printed opening string and source differences.
  File/channel behavior and original-interpreter acceptance remain open.
- **dogs.bas:** the [source review](dogs-source-review.md) identifies DIGITAL
  EduSystem 50, source differences and the disk record and terminal dependencies.
  First-run and restart persistence need archived execution.
- **fotbal.bas:** the [source review](fotbal-source-review.md) verifies Raymond
  W. Miseyka's FOTBAL credit and records differences in the instructions,
  play charts, yardage and touchdown path. The original interpreter and
  historical replay remain open.
- **furs.bas:** the [source review](furs-source-review.md) verifies the printed
  credit and records differences in price calculations, replay and itemized
  output. The original interpreter and historical replay remain open.
- **guner1.bas:** the [source review](guner1-source-review.md) verifies the
  separate moving-target listing and its Lexington High School conversion
  credit, records the printed output differences, and documents preparation
  across the public profiles. The historical interpreter and replay remain open.
- **hang.bas:** the [source review](hang-source-review.md) verifies the printed
  credits and records changes to word selection, letter extraction and drawing
  in the pin. A related DECUS edition targets RSTS. The book's interpreter
  revision and complete replay remain open.
- **hello.bas:** the [source review](hello-source-review.md) identifies the
  printed DIGITAL EduSystem 25 greeting, documents transcription differences,
  and traces the full-name input and same-line subroutine return dependencies.
  Original-interpreter replay remains open.
- **hex.bas:** the [source review](hex-source-review.md) confirms BASIC-PLUS
  for DIGITAL RSTS-11 and RSTS/E and records transcription differences in the
  board, move cache, and branch labels. The original interpreter revision
  and historical replay remain open.
- **hi-q.bas:** the [source review](hi-q-source-review.md) verifies Charles
  Lund's printed credit, records differences in board setup, move checks and
  output, and documents the sample's six opening moves. The original
  interpreter and historical replay remain open.
- **hockey.bas:** the [source review](hockey-source-review.md) verifies the
  DIGITAL RSTS/E conversion credit, the changed slap-shot branch, and the
  malformed label in the pin. The sample ends after two periods. The BASIC
  interpreter revision and complete historical replay remain open.
- **mnoply.bas / mnopfl.bas:** the [source review](monopoly-source-review.md)
  identifies DIGITAL RSTS-11 or RSTS/E and verifies the relationship between
  the game and its virtual-array file builder. The original interpreter
  revision and complete historical replay remain open.
- **life.bas:** the [source review](life-source-review.md) verifies Clark Baker's
  printed RSTS-11 attribution, documents the board and input transcription
  differences, and identifies the keyboard channel and screen-control
  dependencies. Original-interpreter replay remains open.
- Other listings use CHAIN and may have missing menu targets.
- **king.bas:** the [source review](king-source-review.md) verifies the DECUS
  submission and documents differences in the edited book listing. The book
  interpreter and historical replay of terminal behavior and manual resumption
  remain open.
- **pizza.bas:** the [source review](pizza-source-review.md) records the tentative
  University of Georgia origin, the unknown author, and the changed array
  declaration in the pin. The original interpreter and historical replay
  remain open.
- **poet.bas:** the [source review](poet-source-review.md) locates POET's
  separate description and reworking credit on the shared POETRY page and
  records the phrase spelling changed in the pin. The original author,
  interpreter and historical replay remain open.
- **poetry.bas:** the [source review](poetry-source-review.md) verifies H. David
  Crockett's printed credit and records the changed title and verse-selection
  branches, the duplicate label, and the printed sample. The original
  interpreter and historical replay remain open.
- **poker.bas:** the [source review](poker-source-review.md) identifies the
  printed author and the DECUS catalog entries, documents transcription
  differences that affect card and bet output, and leaves the original
  interpreter and complete terminal replay open.
- **qubic.bas:** the [source review](qubic-source-review.md) locates the listing
  on page 176 and documents the shared label `0` and differences in board
  initialization and move selection. The book tentatively traces QUBIC to G.E.
  timesharing. The author, interpreter of the sample and historical replay
  remain open.
- **queen.bas:** the [source review](queen-source-review.md) confirms printed
  label 99999 and documents different move calculations and duplicated label
  3340 in the pin. The originating interpreter and historical replay remain
  open.
- **rockt2.bas:** the [source review](rockt2-source-review.md) locates William
  Labaree II's listing on page 186 and the English and metric crash samples
  on page 187. It records differences in the flight calculations and the
  selected MA2 reset failure after a successful parse. The original
  interpreter and historical replay remain open.
- The [ROULET source review](roulet-source-review.md) documents the broken
  opening string, missing spin target and duplicate label 4460 in the pin.
  The sample shows two spins and ends on a replay response. The original
  interpreter and historical replay remain open.
- **salvo.bas:** the [source review](salvo-source-review.md) verifies Lawrence
  Siegel's printed credit and Dave Ahl's RSTS/E checkout, records differences
  in fleet setup and turn processing, and documents the 14-turn sample and
  public preparation failures. Historical interpreter revision and replay
  remain open.
- The [SPACWR source review](spacwr-source-review.md) verifies the printed
  credit and listing pages for `spcwar.bas`, identifies the pin's transcription
  differences, and records the sample's scan and status output. The original
  interpreter and historical replay remain open.
- **splat.bas:** the [source review](splat-source-review.md) verifies John F.
  Yegge's printed credit, records changes to the calculations and ranking,
  and identifies the missing jump-history file. The original interpreter and
  historical replay remain open.
- **stock.bas:** the [source review](stock-source-review.md) identifies the
  printed authors, differences that affect trade acceptance and price
  calculations, and the terminal bell and indexed input dependencies.
  The original interpreter and complete execution remain open.
- **target.bas:** the [source review](target-source-review.md) verifies H. David
  Crockett's printed credit, documents the changed conversion constant and
  distance estimates, and records the unresolved above-target branch seen in
  the listing. The original interpreter and historical replay remain open.
- **ugly.bas:** the [source review](ugly-source-review.md) verifies the printed
  credit and documents the pin's malformed drawing branch and terminal output
  differences. A separate DECUS version targets OS/8 BASIC. The book
  interpreter and historical replay remain open.
- **word.bas:** the [source review](word-source-review.md) verifies the printed
  author credit and records differences in the win check, give-up path and
  common-letter array. The original interpreter and historical replay remain
  open.
- **yahtze.bas:** the [source review](yahtze-source-review.md) records the
  unknown author, duplicate instruction labels and missing help and summary
  branch targets in the pin. The original interpreter and historical replay
  remain open.
- **Other rows:** no absence-of-defect claim. Certify them in #115, attach required
  feature tickets and execute behavioral acceptance in #129.

BUNNY and SNOOPY have no source in this pinned collection, per upstream NOTES;
they are not unaccounted-for skipped `.bas` files. Companion/helper programs
remain in the 108-file inventory and need explicit behavioral/dependency roles.

The final ledger must add primary manual/edition, book page, dialect/confidence,
feature dependencies, source-validity disposition, correction review where
needed, and actual per-surface behavioral results. Valid-but-unimplemented and
unresolved rows block 1.0. A source-defect disposition requires evidence; any
exclusion of a valid game requires explicit owner approval in #109.
