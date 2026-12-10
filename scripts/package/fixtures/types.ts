import * as rootAPI from 'node-basic-lang';
// Compile-only consumer: the rejected operations at the end must never execute.
import {
  Basic,
  parseLine,
  parseProgram,
  BasicSyntaxError,
  BasicRuntimeError,
  Evaluator,
  validateProgram,
  type Dialect,
  type LanguageOptions,
  type SourceOptions,
  type BasicValue,
  type GraphicsCommand,
  type LogicalKey,
  type Host,
  type Program,
  type ParsedLine,
  type Statement,
  type Condition,
  type RunResult,
  type InputOptions,
  type Comparison,
  type ComparisonOperator,
  type RunOptions,
  type ExecutionScheduler,
  type VariableSnapshot,
  type ArraySnapshot,
  type ArrayDeclaration,
  type AssignmentTarget,
  type Location,
  type Expression,
  type SimpleStatement,
} from 'node-basic-lang';
const host: Host = {
  write(text: string) {
    void text;
  },
  clear() {},
  wait(milliseconds, options) {
    void milliseconds;
    void options?.signal;
    return Promise.resolve();
  },
  readLine() {
    return Promise.resolve(null);
  },
  random() {
    return 0.5;
  },
};
const key: LogicalKey = 'UP';
const keyboardHost: Host = {
  ...host,
  readKey: () => 'A',
  keyDown(value) {
    const logical: LogicalKey = value;
    return logical === key;
  },
};
new Basic(keyboardHost).run('10 PRINT INKEY$();KEYDOWN("UP")');
const command: GraphicsCommand = {kind: 'circle', x: 160, y: 100, radius: 20, color: 14};
const graphicsHost: Host = {
  ...host,
  draw(value) {
    const color: number = value.color;
    void color;
  },
};
graphicsHost.draw?.(command);
const program: Program = parseProgram('10 PRINT 1');
const lineInputNode = parseLine('10 INPUT LINE S$')?.statement;
if (lineInputNode?.type === 'InputLineStatement') {
  const name: string = lineInputNode.target.name;
  void name;
  // @ts-expect-error INPUT LINE targets are immutable.
  lineInputNode.target.name = 'OTHER$';
  // @ts-expect-error A numeric literal cannot be an INPUT LINE target.
  lineInputNode.target = {
    type: 'NumberLiteral',
    value: 0,
    raw: '0',
    location: lineInputNode.location,
  };
}
const changeNode = parseLine('20 CHANGE S$ TO A')?.statement;
if (changeNode?.type === 'ChangeStatement') {
  const changeEvaluator = new Evaluator();
  const declarations = parseLine('10 DIM A(3)')?.statement;
  if (declarations?.type === 'DimStatement') changeEvaluator.reset(declarations.declarations);
  changeEvaluator.change(changeNode);
  const sourceName: string = changeNode.source.name;
  void sourceName;
  // @ts-expect-error CHANGE operands are immutable variable nodes.
  changeNode.source.name = 'OTHER$';
  // @ts-expect-error CHANGE does not accept literal operands.
  changeNode.target = {
    type: 'StringLiteral',
    value: 'x',
    raw: '"x"',
    location: changeNode.location,
  };
}
const basic = new Basic(host);
const dialect: Dialect = basic.dialect;
const language: LanguageOptions = {dialect};
const fragmentOptions: SourceOptions = {...language, line: 4, offset: 80};
const fragment = parseLine('10 PRINT 4', fragmentOptions);
const configured = new Basic(host, language);
const configuredEvaluator = new Evaluator(host, language);
const configuredProgram = parseProgram('10 PRINT 4', language);
const programDialect: Dialect | undefined = configuredProgram.dialect;
if (fragment) validateProgram([fragment], language);
// Older callers can still construct native programs without metadata.
const legacyProgram: Program = {type: 'Program', lines: program.lines};
configured.run(legacyProgram);
void configuredEvaluator.dialect;
void programDialect;
basic.reset(program);
const result: RunResult = basic.step();
const label: number | null = result.currentLocation?.label ?? null;
const diagnosticCode: string | undefined = basic.state.diagnostic?.code;
basic.run(program);
basic.run();
const options: InputOptions = {signal: new AbortController().signal};
const scheduler: ExecutionScheduler = (signal) => {
  void signal.aborted;
  return Promise.resolve();
};
const runOptions: RunOptions = {...options, instructionLimit: 10, yieldEvery: 2, scheduler};
const asyncResult: RunResult = await basic.runAsync(program, runOptions);
const variables: readonly VariableSnapshot[] = basic.variables;
await basic.runAsync(program, {
  beforeStatement: (signal) => {
    void signal.aborted;
  },
});
await basic.runAsync(program, {beforeStatement: () => Promise.resolve()});
await basic.stepAsync(options);
await basic.readLineAsync('20 REM', options);
basic.cancel();
void asyncResult;
void label;
void diagnosticCode;
const evaluator = new Evaluator(host);
const evaluatorVariables: readonly VariableSnapshot[] = evaluator.snapshotVariables();
void evaluatorVariables;
const loops = parseProgram('10 FOR I=1 TO 2\n20 NEXT I');
const header = loops.lines[0].statement;
if (header.type === 'ForStatement') {
  const name: string = header.variable.name;
  const defaultStep: boolean = header.step === null;
  void name;
  void defaultStep;
}
const branch = parseLine('10 IF 1 < 2 THEN 20');
if (branch?.statement.type === 'IfStatement') {
  const condition: Comparison = branch.statement.condition;
  const operator: ComparisonOperator = condition.operator;
  const result: boolean = evaluator.compare(condition);
  void operator;
  void result;
}
const targetLine = parseLine('20 END');
if (branch && targetLine) {
  const checkedProgram = validateProgram([branch, targetLine]);
  const checked = checkedProgram.lines[0].statement;
  if (checked.type === 'IfStatement') evaluator.compare(checked.condition);
  const annotatedProgram: Program = checkedProgram;
  const annotatedLine: ParsedLine = annotatedProgram.lines[0];
  const annotatedStatement: Statement = annotatedLine.statement;
  if (annotatedStatement.type === 'IfStatement') {
    const simple: SimpleStatement = annotatedStatement;
    evaluator.compare(simple.condition);
  }
}
const nestedBranch = parseProgram('10 PRINT 1:IF 1=1 THEN IF 2=2 THEN 20\n20 END', {
  dialect: 'native',
}).lines[0].statement;
if (nestedBranch.type === 'StatementSequence') {
  const outer = nestedBranch.statements[1];
  if (outer.type === 'InlineIfStatement' && outer.consequent.type === 'IfStatement') {
    evaluator.compare(outer.condition);
    evaluator.compare(outer.consequent.condition);
  }
}
for (const other of ['altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const) {
  const line = parseLine('10 IF 1=1 THEN 20', {dialect: other});
  const parsed = parseProgram('10 IF 1=1 THEN 20\n20 END', {dialect: other});
  if (line?.statement.type === 'IfStatement') evaluator.compare(line.statement.condition);
  const first = parsed.lines[0].statement;
  if (first.type === 'IfStatement') evaluator.compare(first.condition);
}
const selectedProgram: Program<Condition> = parseProgram('10 IF A% THEN 20\n20 END', {
  dialect: 'basic-plus-v4a12-ma2',
});
const selectedLine: ParsedLine<Condition> = selectedProgram.lines[0];
const selectedBranch: Statement<Condition> = selectedLine.statement;
// @ts-expect-error The default annotation requires ordinary comparisons.
const selectedAsNative: Program = selectedProgram;
void selectedAsNative;
if (selectedBranch.type === 'IfStatement') {
  const simple: SimpleStatement<Condition> = selectedBranch;
  // @ts-expect-error A selected condition may be a signed-word expression.
  evaluator.compare(simple.condition);
  if (simple.condition.type === 'Ma2Condition') {
    const expression: Expression = simple.condition.expression;
    void expression;
  } else evaluator.compare(simple.condition);
}
const dynamicLine: ParsedLine<Condition> | null = parseLine('10 IF 1=1 THEN 20', fragmentOptions);
const dynamicBranch = dynamicLine?.statement;
if (dynamicBranch?.type === 'IfStatement') {
  // @ts-expect-error Language options may enable the selected condition syntax.
  evaluator.compare(dynamicBranch.condition);
  if (dynamicBranch.condition.type === 'Comparison') evaluator.compare(dynamicBranch.condition);
}
try {
  parseProgram('10 PRINT 1+');
} catch (error) {
  if (!(error instanceof BasicSyntaxError)) throw error;
  const code: string = error.diagnostic.code;
  void code;
}
for (const line of program.lines) {
  if (line.statement.type === 'PrintStatement') {
    const expressions = line.statement.items;
    try {
      const value: BasicValue = evaluator.evaluate(expressions[0]);
      void value;
    } catch (error) {
      if (!(error instanceof BasicRuntimeError)) throw error;
      const code: string = error.diagnostic.code;
      void code;
    }
  }
  if (line.statement.type === 'LetStatement') {
    evaluator.assign(line.statement.target, evaluator.evaluate(line.statement.expression));
  }
}
evaluator.reset();
const arrayProgram = parseProgram('10 DIM BOARD(1,2)\n20 BOARD(1,2)=7');
const dimension = arrayProgram.lines[0].statement;
if (dimension.type === 'DimStatement') {
  const declarations: readonly ArrayDeclaration[] = dimension.declarations;
  evaluator.reset(declarations);
}
const arrayAssignment = arrayProgram.lines[1].statement;
if (arrayAssignment.type === 'LetStatement') {
  const target: AssignmentTarget = arrayAssignment.target;
  evaluator.assign(target, 7);
  if (target.type === 'ArrayReference') {
    const indexExpression: Expression = target.indices[0];
    void indexExpression;
  }
}
const arraySnapshots: readonly ArraySnapshot[] = basic.arrays;
const evaluatorArrays: readonly ArraySnapshot[] = evaluator.snapshotArrays();
void evaluatorArrays;
const formattedStatement = parseProgram('10 PRINT USING "##",1').lines[0].statement;
if (formattedStatement.type === 'PrintUsingStatement') {
  const format: Expression = formattedStatement.format;
  const items: readonly Expression[] = formattedStatement.items;
  const punctuation: readonly import('node-basic-lang').Location[] = formattedStatement.separators;
  void format;
  void items;
  void punctuation;
  // @ts-expect-error Formatted item lists cannot be mutated.
  formattedStatement.items[0] = format;
}

// These rejected assignments are part of the public contract. A missing error
// makes TypeScript report an unused @ts-expect-error directive.
// @ts-expect-error Array observations cannot alter stored values.
arraySnapshots[0].values[0] = 1;
// @ts-expect-error Array bounds are immutable.
arraySnapshots[0].bounds[0] = 2;
// @ts-expect-error Scalars do not acquire array-valued BASIC values.
const invalidArrayValue: BasicValue = [1, 2];
void invalidArrayValue;
// @ts-expect-error Unsupported historical profiles are not public choices.
new Basic(host, {dialect: 'basic-plus-1972'});
// @ts-expect-error Parser options use the same supported dialect set.
parseProgram('10 END', {dialect: 'basic-plus-1972'});
// @ts-expect-error Validation cannot silently choose an unknown profile.
validateProgram([], {dialect: 'basic-plus-1972'});
// @ts-expect-error Evaluator configuration cannot select an unknown profile.
new Evaluator(host, {dialect: 'basic-plus-1972'});
// @ts-expect-error Instance language is immutable after construction.
basic.dialect = 'native';
// @ts-expect-error Evaluator language is immutable after construction.
configuredEvaluator.dialect = 'native';
// @ts-expect-error Prepared program language metadata is readonly.
configuredProgram.dialect = 'native';
// @ts-expect-error Parsed line language metadata is readonly.
if (fragment) fragment.dialect = 'native';
// @ts-expect-error Graphics commands are readonly.
command.color = 1;
const invalidGraphicsHost: Host = {
  ...host,
  // @ts-expect-error A graphics host callback receives a command, not text.
  draw: (text: string) => {
    void text;
  },
};
void invalidGraphicsHost;
// @ts-expect-error Programs expose a readonly line array.
program.lines[0] = loops.lines[0];
// @ts-expect-error Execution snapshots expose readonly status.
result.status = 'ready';
// @ts-expect-error Variable snapshots expose a readonly array.
variables[0] = {name: 'N', value: 1};
// @ts-expect-error Snapshot entries cannot alter interpreter variables.
variables[0].value = 1;
// @ts-expect-error Statement gates return void or a promise.
void basic.runAsync(program, {beforeStatement: () => 'continue'});
// @ts-expect-error Hosts must supply asynchronous waits.
const invalidWaitHost: Host = {...host, wait: () => {}};
void invalidWaitHost;
// @ts-expect-error Hosts must supply asynchronous input.
const invalidHost: Host = {...host, readLine: () => 'answer'};
// @ts-expect-error BASIC has no boolean value type.
const invalidValue: BasicValue = true;
// @ts-expect-error Comparisons use BASIC operators.
const invalidOperator: ComparisonOperator = '===';
// @ts-expect-error Instruction limits are numeric.
void basic.runAsync(program, {instructionLimit: '10'});
// @ts-expect-error Schedulers must return a promise.
void basic.runAsync(program, {scheduler: () => {}});
// @ts-expect-error Cancellation uses an AbortSignal.
void basic.stepAsync({signal: 'abort'});
void invalidHost;
void invalidValue;
void invalidOperator;

// @ts-expect-error Escape is reserved for the host Stop control.
const invalidKey: LogicalKey = 'ESCAPE';
// @ts-expect-error Reading a queued key is synchronous.
const invalidReadKeyHost: Host = {...host, readKey: () => Promise.resolve('A')};
// @ts-expect-error Held-state callbacks return a boolean, not BASIC's numeric value.
const invalidKeyDownHost: Host = {...host, keyDown: () => 1};
void invalidKey;
void invalidReadKeyHost;
void invalidKeyDownHost;

const sequenceLine = parseLine('10 PRINT 1:END');
if (sequenceLine?.statement.type === 'StatementSequence') {
  const leaf: SimpleStatement = sequenceLine.statement.statements[0];
  const separator: Location = sequenceLine.statement.separators[0];
  void leaf;
  void separator;
  // @ts-expect-error Statement members are readonly.
  sequenceLine.statement.statements[0] = leaf;
  // @ts-expect-error A sequence cannot contain another sequence.
  const invalidLeaf: SimpleStatement = sequenceLine.statement;
  void invalidLeaf;
}

const literalCall = parseLine('10 GOSUB 100')?.statement;
if (literalCall?.type === 'GosubStatement') {
  const label: number = literalCall.target.value;
  void label;
  // @ts-expect-error A call target belongs to the immutable parsed snapshot.
  literalCall.target.value = 200;
}
const returnStatement = parseLine('10 RETURN')?.statement;
if (returnStatement?.type === 'ReturnStatement') {
  const kind: 'ReturnStatement' = returnStatement.type;
  void kind;
}

const dataStatement = parseLine('10 DATA 1,"x"')?.statement;
if (dataStatement?.type === 'DataStatement') {
  const value: BasicValue = dataStatement.items[0].value;
  void value;
  const invalidData: (typeof dataStatement.items)[number] = {
    // @ts-expect-error Data items retain literal types, not arbitrary expressions.
    type: 'Variable',
    name: 'A',
    location: dataStatement.location,
  };
  void invalidData;
  // @ts-expect-error Prepared data lists are immutable.
  dataStatement.items[0] = dataStatement.items[1];
}
const readStatement = parseLine('10 READ A,S$(0)')?.statement;
if (readStatement?.type === 'ReadStatement') {
  const target: AssignmentTarget = readStatement.targets[0];
  void target;
  const invalidRead: (typeof readStatement.targets)[number] = {
    // @ts-expect-error READ accepts assignment targets, not values.
    type: 'NumberLiteral',
    value: 1,
    raw: '1',
    location: readStatement.location,
  };
  void invalidRead;
  // @ts-expect-error Read targets belong to the immutable snapshot.
  readStatement.targets[0] = target;
}
const restoreStatement = parseLine('10 RESTORE')?.statement;
if (restoreStatement?.type === 'RestoreStatement') {
  const kind: 'RestoreStatement' = restoreStatement.type;
  void kind;
}

const inputList = parseLine('10 INPUT N,A(N),S$')?.statement;
if (inputList?.type === 'InputTargetsStatement') {
  const target: AssignmentTarget = inputList.targets[0];
  void target;
  const invalidTarget: (typeof inputList.targets)[number] = {
    // @ts-expect-error INPUT target lists accept assignment targets, not literals.
    type: 'NumberLiteral',
    value: 1,
    raw: '1',
    location: inputList.location,
  };
  void invalidTarget;
  // @ts-expect-error Input target lists belong to immutable snapshots.
  inputList.targets[0] = target;
}
const scalarInput = parseLine('10 INPUT N')?.statement;
if (scalarInput?.type === 'InputStatement') {
  // Existing scalar syntax retains the Variable-only target field.
  const kind: 'Variable' = scalarInput.target.type;
  void kind;
}

const inlineIf = parseLine('10 IF 1=1 THEN PRINT 1 ELSE 20')?.statement;
if (inlineIf?.type === 'InlineIfStatement') {
  const branch: SimpleStatement | Expression | null = inlineIf.alternate;
  void branch;
  // @ts-expect-error Conditional branch trees are immutable.
  inlineIf.alternate = null;
}
const literalIf = parseLine('10 IF 1=1 THEN 20')?.statement;
if (literalIf?.type === 'IfStatement') {
  const targetKind: 'NumberLiteral' = literalIf.target.type;
  void targetKind;
}

const dispatch = parseLine('10 ON 2 GOSUB 100,200')?.statement;
if (dispatch?.type === 'OnStatement') {
  const selector: Expression = dispatch.selector;
  const mode: 'goto' | 'gosub' = dispatch.transfer;
  const literalKind: 'NumberLiteral' = dispatch.targets[0].type;
  void selector;
  void mode;
  void literalKind;
  // @ts-expect-error Target lists belong to immutable parsed snapshots.
  dispatch.targets[0] = dispatch.targets[1];
  // @ts-expect-error A target's value is immutable.
  dispatch.targets[0].value = 300;
  // @ts-expect-error Computed dispatch supports only jump/call modes.
  dispatch.transfer = 'return';
}

// Raw historical numeric tokens carry spelling only, never a host numeric value.
declare const numericToken: import('node-basic-lang').Token;
if (numericToken.type === 'RAW_NUMBER') {
  const raw: string = numericToken.raw;
  const unconverted: null = numericToken.value;
  void raw;
  void unconverted;
  // @ts-expect-error Raw tokens cannot acquire a converted numeric payload.
  const converted: number = numericToken.value;
  void converted;
  // @ts-expect-error Token spelling is immutable.
  numericToken.raw = '1';
}

// MA2 identity is explicit; native execution rejects it until historical activation.
declare const ma2Literal: Extract<Expression, {type: 'Ma2NumberLiteral'}>;
const ma2Raw: string = ma2Literal.raw;
const ma2Words: readonly [number, number] = ma2Literal.words;
void ma2Raw;
void ma2Words;
// @ts-expect-error MA2 literals never have a binary64 value payload.
void ma2Literal.value;
// @ts-expect-error Historical words belong to immutable snapshots.
ma2Literal.words[0] = 0;
// @ts-expect-error Historical spelling is immutable.
ma2Literal.raw = '2';

// @ts-expect-error The MA2 grammar conformance entry is internal.
void rootAPI.parseBasicPlusMa2NumericExpression;

// @ts-expect-error Constant MA2 evaluation is an internal conformance entry.
void rootAPI.evaluateBasicPlusMa2Constant;

// @ts-expect-error Scalar MA2 storage conformance is internal.
void rootAPI.createBasicPlusMa2ScalarSession;

// @ts-expect-error Numeric comparison source conformance is internal.
void rootAPI.parseBasicPlusMa2NumericComparison;

// @ts-expect-error Array-expression conformance remains internal.
void rootAPI.createBasicPlusMa2ArraySession;
