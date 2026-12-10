# Architecture and invariants

The interpreter separates source preparation, execution, and host effects.
Modules own state with a shared lifetime; a module boundary is useful when it
protects an invariant, not simply when it reduces a line count.

## Public entrypoints and language reference

The [language and session contract](language-v1.md) is the authoritative syntax
reference. The API guides explain how hosts prepare and execute that language.

| Entry                           | Contract                                                                                                                                                                                                 |
| ------------------------------- | -------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------------- |
| Package root, `src/index.ts`    | Named exports: `Basic`, `createHost`, `parseLine`, `parseProgram`, `validateProgram`, `Evaluator`, both BASIC error classes, and public value/host/execution/syntax types. Imports have no host effects. |
| `src/browser/index.ts`          | Supported `node-basic-lang/browser` embedding exports: session/view types, source envelopes and logical keyboard input; no DOM/import-time host effects.                                                 |
| `src/basic.ts`                  | Internal compatibility re-export of the same `core/runtime.ts` class, used by the CLI and REPL. It is not a separate interpreter or a package subpath export.                                            |
| `bin/basic` → `src/cli/main.ts` | Executable entrypoint; forwards arguments to `runCli` and translates its result into process exit status.                                                                                                |

Consumers import the interpreter from `node-basic-lang` and the supported
portable embedding surface from `node-basic-lang/browser`. Tokenization, prepared indexes, control flow, REPL state, and CLI adapters
are implementation modules, not additional public package entrypoints. See the
[runtime guide](interpreter-host.md) for host callbacks and execution methods.

## Source and execution

Selected BASIC-PLUS FOR modifiers retain the physical statement body and header
spans in one source AST node. Source-bound MA2 preparation lowers a PRINT or
assignment with this modifier into shared FOR, body and implicit NEXT instructions.
A condition following FOR becomes a separate instruction before the header. It
uses the physical span from IF or UNLESS through the condition. Label entry
starts at this guard when present, or at the FOR header otherwise. The implicit
NEXT uses the physical loop-variable span. Every phase consumes the normal
instruction budget and can be stepped or cancelled. Native preparation rejects
modifier fields before effects. Colon successors remain after the implicit NEXT,
and ordinary enclosing loops use the same lexical pairing.

The selected [assignment IF](selected-ma2-assignment-if.md) and
[PRINT IF and UNLESS](rsts-print-condition.md#selected-ma2-profile) modifiers
bind a condition to one physical instruction. Execution tests the condition
before evaluating the statement body and keeps the ordinary same-line successor
on either outcome. A guard preceding FOR stays on the lowered body, whose
successor is the implicit NEXT. A guard following FOR sends a skipped loop to
that NEXT's successor through the same transfer used for an empty range.

Selected BASIC-PLUS conditional positions add precedence for word operators
around existing arithmetic and relation operands. A single ungrouped relation
keeps its `Comparison` shape. Other selected conditions have a `Ma2Condition`
node with an expression tree. AST consumers can narrow the public `Condition`
union by its `type`. Whole-program preparation checks conditional operands
before effects. The shared iterative evaluator runs the admitted operands
left to right and passes the final word truth value to existing branch and
modifier execution.

| Owner                                 | Responsibility                                                                                                                             |
| ------------------------------------- | ------------------------------------------------------------------------------------------------------------------------------------------ |
| `parser/tokenizer.ts`                 | Token spelling and physical source positions; no retained state between calls.                                                             |
| `dictionaries/reserved_words.ts`      | Active lexical keyword set, including session commands reserved against use as variables; not a statement registry.                        |
| `parser/parser.ts`                    | Shared grammar and nesting; internal MA2 numeric-expression conformance returns no Program.                                                |
| `parser/program_validation.ts`        | Whole-program checks and immutable snapshots without retaining caller-owned objects.                                                       |
| `core/instructions.ts`                | Bounded sequence/conditional trees, selected FOR loop expansion, real instruction positions and prepared branch/continuation destinations. |
| `core/prepared_program.ts`            | A validated program, flat real instructions and label/loop indexes derived from that exact snapshot.                                       |
| `core/dialect.ts`                     | Explicit language-context validation; absent legacy metadata means native, unsupported context never falls back.                           |
| `core/dispatch.ts`                    | Bounded immutable ON target validation and one-based truncated selector resolution.                                                        |
| `core/control_flow.ts`                | Instruction position, bounded subroutine stack, owned loop contexts and shared transfer guards.                                            |
| `core/numeric_literal.ts`             | Complete native decimal/scientific literal patterns shared by source and numeric INPUT.                                                    |
| `core/basic_plus_words.ts`            | Internal pure signed-word conversion, arithmetic and logical conformance; it does not activate a public profile.                           |
| `core/basic_plus_floating_words.ts`   | Internal exact floating-word decoding; unsupported encodings stay explicit and no public profile is activated.                             |
| `core/basic_plus_ma2.ts`              | Internal MA2 arithmetic and range words; diagnostic/trap flow and public activation are separate.                                          |
| `core/basic_plus_ma2_decimal.ts`      | MA2 source-literal conversion and ordinary numeric PRINT spelling; terminal layout and caller errors stay separate.                        |
| `core/basic_plus_ma2_literal.ts`      | Internal raw-token MA2 literal binding and supplied raw/word validation; historical parser activation remains gated.                       |
| `core/foreign_literal.ts`             | Iterative cycle-safe search for selected MA2 literals and conditional nodes before non-MA2 program or evaluator effects.                   |
| `core/basic_plus_ma2_conversion.ts`   | Internal bounded selected-MA2 VAL/numeric READ conversion facts; execution owns diagnostics, targets and cursor commits.                   |
| `core/basic_plus_ma2_values.ts`       | Internal canonical MA2 INT/ABS/SGN/negation, numeric ordering and exact value observation; public binding stays separate.                  |
| `core/basic_plus_strings.ts`          | Internal bounded byte-string conformance helpers; unsupported historical edges remain explicit outcomes.                                   |
| `core/intrinsics.ts`                  | Immutable native signatures shared by parsing/inference/evaluation, plus the non-executable historical inventory.                          |
| `core/source_document.ts`             | Strict versioned source+dialect envelope codec; decoding never infers or executes a profile.                                               |
| `core/evaluator.ts`                   | Shared iterative expression traversal; variables and host capabilities remain execution-owned.                                             |
| `core/array_declarations.ts`          | Whole-program array declarations, safe shape/cell limits and static reference validation before allocation.                                |
| `core/arrays.ts`                      | Fresh execution-owned element storage, bounds/rank checks and detached bounded observations.                                               |
| `core/change.ts`                      | CHANGE statement shape/limits; atomic byte conversion stays with execution-owned array storage.                                            |
| `core/data.ts`                        | Bounded literal-pool validation/collection and fresh execution-owned sequential READ cursor.                                               |
| `core/runtime.ts`                     | Public lifecycle, one step/async driver, cancellation, guarded host effects, and source-located failures.                                  |
| `core/native_statement_policy.ts`     | Shared statement dispatch under Basic's driver. Selected MA2 uses separate state.                                                          |
| `core/cancellation.ts`                | Abort races, listener removal, and consumption of late promise failures.                                                                   |
| `core/input.ts`, `core/scheduling.ts` | INPUT retry/value rules, cancellable WAIT timing, and batch scheduling, with operation-specific error normalization.                       |

Parsing a line permits incomplete forward targets and loop pairs for editing.
Validating a complete program checks every statement before effects, including
unreachable source. Source locations remain physical positions even though the
snapshot executes in numeric label order. Copying, freezing, type inference, and
evaluation of long flat expressions remain iterative to avoid stack exhaustion.

`parseLine`, `parseProgram`, and `validateProgram` are complementary boundaries,
not competing parsers. Stored edits share single-line parsing. A selected MA2
row that fits the block-body grammar can include explicit word literals before
its header is entered. Complete source uses `parseProgram` and checks numbered
block scope. Preparing a caller-supplied
`Program` uses `validateProgram` to obtain an independent snapshot. The legacy
`Basic.readLine` methods use `parseLine` and the runtime's statement dispatch to
preserve immediate library behavior.

Prepared indexes and mutable execution state have different lifetimes. Replace
the prepared program atomically after validation. Reset execution state on every
new run; never reuse loop frames or variable values accidentally across runs.
Every branch, loop repeat, and loop skip follows the same destination rules.
A StatementSequence retains its physical line and separators while preparation
derives one instruction per ordinary statement or IF condition. Inline branches
retain their clause tree; only selected bodies execute. Prepared successors
encode physical-last-clause scope and GOSUB return positions, without invented
instructions. Noncontiguous clause completion uses native transfer guards while
contiguous fallthrough adds no loop-table scan. The actual current position is
separate from its successor. See [inline conditionals](inline-conditionals.md).
Labels enter the first member; loops pair at instruction positions. False IF
without ELSE skips the numbered line through the same native
loop guards. Selected MA2 LIST source may have an explicit LF CR row break
within a numbered line. The scanner advances physical coordinates and retains
the current label and clause, so preparation still uses the whole numbered
line. Immediate library entry rejects sequences before member effects.
Literal GOSUB saves the real next position. Native and EDUSYSTEM-30 calls
suspend caller loop-map ownership; callees own fresh loop contexts and RETURN
drops callee loops before restoring caller frames. Selected MA2 calls instead
share the run-owned lexical FOR map, so callee headers survive RETURN and a
transfer can resume a caller NEXT. Scalar and array values remain shared in
all three policies. An ownership set enforces native
active-loop-variable rules across suspended calls. Terminal paths clear all
call/loop frames. Bounded ON GOTO/GOSUB evaluates one selector and sends the
selected literal through those same transfer owners, adding no synthetic
instruction. See [computed dispatch](computed-dispatch.md) and
[subroutines](subroutines.md) for limits and guards.
Prepared DATA literals belong to the immutable sorted snapshot; a fresh
DataReader owns the cursor for one execution. Branches and call frames share
that reader. READ reuses evaluator assignment, advancing after each successful
target; RESTORE rewinds only the cursor. See [data](data-statements.md).

The Program, its Lines, prepared indexes and runtime share an explicit immutable
dialect. Public host-first constructors accept language options as a separate
second argument and default to native. `Basic` accepts the bounded
`basic-plus-v4a12-ma2`, `edusystem-30`, `edusystem-30-mark` and `altair-8k-4.0`
for complete source. The two EDUSYSTEM-30 modes share stored arithmetic, data
conversion, RNG and terminal output. Their distinct source contexts select
SPACE or MARK character input. The
Altair profile uses the shared driver with a run-owned terminal column and a
numbered RUN that restarts the prepared snapshot within the current driver.
EDUSYSTEM-30 CHAIN resolves and prepares a complete target in the selected
dialect. The shared driver keeps its cancellation, debugger and instruction
budget while the target gets a fresh control flow and execution state. The
prepared RUN entry and active source are tracked separately. The target's DATA
pool replaces the current one if supplied, and every transfer rewinds READ.
The standalone `Evaluator` uses native semantics. Legacy trees without metadata remain native, and
unsupported declarations fail before effects. See [dialect context](dialect-design.md).

## Async execution ownership

An async run owns instruction advancement until its promise settles. Public
stepping and immediate execution reject while that owner is active, including
between batches. Terminal-state step/entry calls remain harmless no-ops. Reset,
cancellation, and replacement runs invalidate the old
owner; they remain available between synchronous host callbacks.

A generation identifies replacement boundaries. After each await, check the
generation and abort signal before resuming execution. Compare controller identity
when releasing ownership so an old continuation cannot clear a replacement. Cancellation must
settle even when an injected input provider or scheduler ignores its signal.
The provider still owns cleanup of its external resources. Late completion of
old work must never affect a replacement run.

The synchronous host callback guard is a different invariant: a callback cannot
mutate execution in the middle of a statement. Keep it even when async ownership
is explicit. The execution budget counts statements, not INPUT retries or yields.
Native INPUT lists decode/convert a complete response before committing targets. After
the generation/abort check, commit left to right under the synchronous mutation
guard because array indices may invoke host functions. Retries retain no partial
fields. Altair INPUT commits fields before requesting a continuation and
retains prior writes on redo. Each commit checks the active generation and uses
the same synchronous mutation guard. The legacy single-scalar AST/raw string
contract stays intact. See
[INPUT targets](input-targets.md) for row, limit and failure policies.

## Terminal and stored source

`repl/program.ts` owns editable source/dialect, the saved baseline, current filename,
and derived dirty state, including verbatim portable source until a numbered edit.
`repl/persistence.ts` owns candidate validation and staged
file operations through the narrow `ProgramFiles` capability;
`repl/file_command.ts` parses quoted filenames independently of BASIC statements.
`repl/repl.ts` owns session commands, confirmation, and cancellation of the current
operation. Its stored source survives run failure and cancellation; it creates a fresh validated execution snapshot for
`RUN`. Session commands are not BASIC statements.

`cli/terminal_host.ts` owns readline, queued complete input, and its listeners.
It opens input lazily, preserves queued complete lines after EOF, and clears them
on explicit close. Cancelling a read settles that request; discarding an
unfinished entry preserves later complete input. Closing the host releases its
listeners without destroying caller-owned streams. Private `cli/readline_input.ts`
and `cli/readline_output.ts` adapters own fixed registrations on caller streams.
Readline only sees these adapters, so a constructor that fails before returning
an interface cannot leave its callbacks attached to caller input or output.
Input starts flowing after both readline and the host have attached their
handlers. Restoring the caller's original raw mode is best effort when a
disconnected TTY also rejects cleanup.

Reads and existence checks use the shared abort race so even an injected file
provider that ignores its signal cannot trap the editor. Late values and failures
cannot change session state. Preparation is awaited to retain ownership of its
staged resource; providers must honor cancellation and close and remove partial
writes before rejecting.

`cli/program_files.ts` implements file effects independently of the terminal.
It writes an exclusive temporary in the destination directory, closes it, and
checks cancellation before exposing a staged write. Installation is synchronous:
rename for an explicitly approved overwrite, or an exclusive hard link for a new
destination, followed by removal of the temporary name. The link prevents an
unapproved overwrite if another writer creates a destination during preparation.
No await or cancellation check separates installation from the editor's saved
baseline update. A failure before installation discards the temporary and
preserves session state. A temporary-removal failure after successful installation
is a warning, not a failed save. These operations do not promise power-loss
recovery or locking against concurrent changes to an approved overwrite target.

`cli/run_cli.ts` supplies the real filesystem capability at the CLI boundary and
connects these capabilities to file execution and process signals. A
`.basic.json` argument is decoded as one portable source+dialect atom; every
other filename remains plain source, with no JSON sniffing or profile inference.
Each file invocation creates a fresh runtime and validates before host effects.
It accepts a structural host contract; callers need not expose a concrete
terminal object's internal buffers or lifecycle fields. `cli/main.ts` and
`bin/basic` are the process entrypoints. Importing the public library is quiet.

## Browser ownership

`src/browser/session.ts` adapts the shared runtime to a view with immutable run
states and request-bound input callbacks. It owns cancellation and replacement
boundaries without importing the DOM or terminal adapters. Each run takes a
source snapshot and a fresh runtime. View callbacks render or observe; they
cannot recursively change execution. The debugger suspends the existing async
driver through its before-statement gate, retaining INPUT, variables, loop frames,
and async ownership; see [browser debugging](browser-debugger.md).

`src/browser/document.ts` owns exact editable source plus dialect, versioned
local storage outcomes, legacy source-only migration and replacement generations.
Running state never becomes the editable document.
`src/browser/transcript.ts` bounds retained output independently of rendering.
`src/browser/keyboard.ts` owns the bounded logical-key queue and held-key set;
`src/browser/game_keyboard.ts` owns focus, visibility, and run-scoped event
registrations. Neither moves focus. The playground updates the binding at every
state transition and disposes it when a current run rejects unexpectedly.
`playground/main.ts` owns DOM events, localStorage/File/Blob boundaries, focus,
and one pending animation frame. The static Bun build imports these portable
modules directly; it does not bundle CLI or REPL modules. See the
[browser host](browser-host.md), [source preservation](browser-files.md), and
[playground verification](playground.md#browser-milestone-verification) guides.

## Changing the code

`core/print_using.ts` owns pure, bounded fixed-width integer/string formatting, including integer asterisk fill. The runtime
owns expression order, newline suppression and one atomic host write. The parser
selects its contextual syntax using a top-level-comma lookahead; ordinary USING
names remain valid. Format grammar/source locations stay with the shared parser.

Keep runtime modules independent of Node/Bun APIs. Add host capabilities only
when the language needs an external effect; graphics use the optional `Host.draw`
boundary. `core/graphics.ts` owns pen state and numeric drawing validation;
hosts receive immutable commands and own clipping and rendering. Prefer a direct discriminated switch over a registry or visitor until
there is a concrete extension requirement. Exhaustiveness checks make a new AST
kind an explicit decision at every switch that handles it.

Comments should explain contracts, ownership, or a surprising constraint. Tests
should assert observable values, diagnostics, state transitions, and cleanup.
Use independent expected results, observable readiness, and bounded execution;
coverage alone cannot prove any of those properties. The
[quality guide](quality-checks.md) describes the enforced checks.

The [browser embedding guide](browser-embedding.md) documents supported imports,
host ownership, draft-envelope composition, package pinning and installed/browser
consumer checks. The playground's BrowserDocument remains a private strict
complete-program import controller; its policy is separate from envelope decoding.

The internal [constant MA2 entry](ma2-constant-evaluation.md) uses the same
module-private expression driver with a closed conformance context and no Program.
Its parsed-only constant trees carry immutable word values; numeric events stop
calculation with their original continuation/location rather than selecting BASIC
handler behavior. Native direct evaluation retains live array-owner lookup across
host callbacks, native arity timing and the existing foreign-literal guards.

The internal [MA2 scalar conformance session](ma2-scalar-storage.md) now owns
canonical descriptor cells and uses the same parser/preflight/expression driver.
Source assignments and exact host injection commit only normal values; numeric
events and failed preparation leave prior cells intact. Number-valued snapshots
are detached observations and never feed subsequent arithmetic. This is not a
historical Program, public dialect, statement executor or default-variable policy.

The internal [numeric comparison source entry](ma2-source-comparisons.md) reuses
the same comparison grammar method as native IF. Scalar conformance preflights
both sides and evaluates them on the shared driver before exact word relations;
events retain their operand locations and no cells are written. This returns a
comparison fact, not a historical IF transfer or public Program context.

The internal [MA2 array-expression session](ma2-array-expressions.md) joins the
existing scalar context and ArrayStore in the same expression traversal. It
accepts only exact safe-integer indices, preflights all references/ranks, and
commits element writes after normal RHS/index results. It is not a public
historical Program, fractional-index conversion policy or BASIC error handler.
