# Browser playground

The playground is a static page: BASIC runs in the browser, with no account or
application server. The editor starts with the real greeting example; the example
picker also includes the repository's times-table and guessing-game programs.
**A little landscape** loads the downloadable [picture example](../examples/picture.bas),
which uses the [graphics statements](graphics.md) and 16-color canvas.
**Bouncing ball** loads [bounce.bas](../examples/bounce.bas), which animates that
surface using cancellable [WAIT timing](wait.md). Stop or Escape ends it;
rerunning resets its position and velocity.

**Arrow-key marker** loads [move.bas](../examples/move.bas). Run it, then click
the graphics canvas or reach it with Tab and hold an arrow key. Leaving the
canvas, pausing, INPUT, or ending a run clears queued and held keys. Escape
remains Stop. See [keyboard input](keyboard.md).

**Pong** loads the complete [one-player BASIC game](pong.md). Enter to start,
focus the canvas, and press Space to serve; hold Up/Down to move your paddle.
First to 3 wins; the result offers a fresh match.

From a checkout, run `bun install --frozen-lockfile`, `bun run build:playground`,
then `bun run serve:playground` and open `http://127.0.0.1:3000`. The generated
`dist/playground` contains only static files and can be served by another static
server. These commands do not deploy the public site.

The [hosted playground](https://basiclang.dev/) runs the
merged static build. The root
`vercel.json` builds the same static `dist/playground` artifact without a runtime
server. The editor starts in **native**. Choose **1CHECK · BASIC-PLUS selected
profile** to load the reviewed March 1975 text under the bounded public
`basic-plus-v4a12-ma2` context; edits retain that context for Run, Step and
portable `.basic.json` export. Choose **23MTCH · EDUSYSTEM-30 selected profile**
for the [reviewed match game](edusystem30-profile.md). It starts a new round
after either result. Use Stop to end the session. Import a selected portable
document to use your own source. Bare `.bas` imports default to native. The separate fixed-source
playtest remains as a comparison; it does not accept editor changes. Neither
path identifies the game's original interpreter. See the
[first-game checklist](first-game-milestone.md) for remaining proof.

The hosted site uses Statcounter for visitor analytics. Its project has session
recording disabled, masks visitor IP addresses, and opts out of analytics cookies;
the page also sets Statcounter's
[`sc_client_storage = 'disabled'`](https://statcounter.com/about/cookies/) option.
No analytics events include editor source, program input, or output. The tracker
loads asynchronously only on `basiclang.dev` and `basic-playground-rho.vercel.app`,
so local builds, preview deployments, and other hosts do not send analytics. If the production
domain changes, update the hostname guard in `playground/index.html` along with
the Statcounter project's website URL.

Edit the source and choose **Run program**, or press Ctrl+Enter (Command+Enter on
macOS). Each run clears the console and executes a fresh snapshot. You can keep
editing while it runs; those changes take effect on the next run. Switching
examples asks before replacing a nonempty differing program. Edits autosave
locally and restore after reload. **Import .bas** validates a complete program
before replacement; **Export .bas** downloads the current source, including
unfinished edits. Storage failures are visible and do not remove the editor's
contents. See [source preservation](browser-files.md) for limits and recovery.

When a program reaches `INPUT`, its prompt and a labeled input field appear below
the console. Submit with Enter or **Send**. Invalid numeric answers ask again.
Choose **Stop** or press Escape to stop a running or waiting program. Source stays
editable after completion, cancellation, and errors. Diagnostics show physical
source line and column, and the BASIC line number when available.

Use **Step** to start a fresh program one statement at a time. **Pause** stops at
the next statement boundary; **Continue** resumes the same run. A stepped INPUT
still needs a valid answer before it completes. A stepped WAIT completes its
timer before pausing at the next statement; Continue does not restart the timer.
The **Inspect execution** panel
highlights the next BASIC line in the fixed running source and shows read-only
variable values. It displays up to 200 variables with a visible limit notice;
the runtime's snapshot API retains the complete set. See the
[debugger guide](browser-debugger.md) for control and inspection semantics.

The console retains the latest 50,000 characters and marks removed output.
Program output is plain text, including markup characters. Rendering uses one
text node and at most one pending animation frame, so rapid output cannot create
an unbounded queue of DOM updates. Scrolling up holds your reading position;
output follows the bottom when you are already there. `CLS` and a new run reset
both output and the truncation indication.

`src/browser/transcript.ts` owns the pure bounded output buffer and has unit
coverage. `playground/main.ts` owns browser event wiring and rendering; real
browser checks exercise that DOM entrypoint. The browser host owns execution,
state transitions, and stale-safe input request closures independently of the DOM.

## Browser milestone verification

The same three maintained examples have independent expected results in the
browser, CLI, and public library checks. The guessing game uses injected
`RND() = 0.41` in tests; an ordinary run uses browser randomness. The UI echoes
answers in its transcript, while piped CLI input is not echoed, so these hosts
present input differently without changing the language's values or output.

| Contract                                    | Evidence                                                                                                                                                                                                                           |
| ------------------------------------------- | ---------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Example and rerun parity                    | `scripts/browser/playground.e2e.ts`, `src/__tests__/examples.test.ts`, and `scripts/library-acceptance.ts` assert greetings, table rows, low/high feedback, and reset guess counts against explicit expected results.              |
| Actual controls, snapshots, and diagnostics | Browser tests edit during INPUT, replace a waiting run, assert BASIC error locations, recover, and exercise keyboard/focus controls.                                                                                               |
| Preservation and terminal round trips       | `scripts/browser/documents.e2e.ts` checks local restore, protected replacement, invalid/failed/stale imports, blocked/quota storage, exact CRLF/Unicode downloads, and execution of a downloaded file through the real CLI.        |
| Responsiveness under unbounded execution    | Browser tests stop GOTO-only and infinite PRINT loops after visible truncation, check the 50,000-character ceiling, and run a recovery program. The transcript retains one bounded buffer and the UI schedules at most one render. |
| Portable static distribution                | The browser-target build bundles the shared core and actual examples. `src/browser/session.test.ts` checks the dependency graph for Node/Bun APIs. The generated files need only a static HTTP server.                             |

Run the complete local gates with the pinned Bun version:

```sh
bun install --frozen-lockfile
bun run check
bun ./node_modules/@playwright/test/cli.js install chromium --only-shell
bun run test:browser
```

Linux/macOS CI starts from a checkout and frozen install, then runs both gates.
Browser tests use observable UI readiness and deadlines, not fixed sleeps, with
no retries masking failures. Traces and screenshots are retained on failure.
See [quality checks](quality-checks.md) for browser installation and coverage
boundaries. This milestone does not configure public hosting. The later graphics
extension also has real pixel, scaling, clearing, rerun, and cancellation checks
in `scripts/browser/graphics.e2e.ts`.
