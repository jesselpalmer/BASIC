import {BasicSyntaxError, BasicRuntimeError} from './diagnostic.ts';
import {changeOperands} from './change.ts';
import {createHost} from './host.ts';
import {validateDialect} from './dialect.ts';
import {ArrayStore, createBasicPlusMa2ArrayStore} from './arrays.ts';
import type {Instruction} from './instructions.ts';
import {
  compareBasicPlusStringRelation,
  compareMa2Relation,
  compareValues,
  expressionType,
  isComparisonOperator,
  type Ma2RelationResult,
} from './comparison.ts';
import {findForeignMa2Syntax, ma2LiteralContextError} from './foreign_literal.ts';
import {truncateMa2ToWord} from './ma2_word_conversion.ts';
import {
  basicPlusWordArithmetic,
  basicPlusWordCondition,
  basicPlusWordLogical,
  basicPlusWordNot,
  basicPlusWordRelation,
  isMa2LogicalOperator,
  ma2LogicalOperators,
  basicPlusWordNegate,
  basicPlusWordPower,
} from './basic_plus_words.ts';
import {
  isMa2WordExpression,
  markMa2WordLiterals,
  maxMa2FunctionBodyNodes,
  type Ma2BlockAssignment,
  type Ma2Function,
  type Ma2WordLiterals,
} from './ma2_function_numbers.ts';
import {
  isSelectedMa2ErrorRegister,
  isSelectedMa2StringNumber,
  nativeIntrinsic,
  selectedMa2StringSlice,
  type Ma2ErrorRegister,
} from './intrinsics.ts';
import {BASIC_PLUS_STRING_LIMIT, sliceSelectedMa2String} from './basic_plus_strings.ts';
import {SelectedMa2ErrorEvent} from './ma2_error_event.ts';
import {EduSystem30Random} from './edusystem30_rng.ts';
import {
  eduSystem30Exponential,
  eduSystem30Logarithm,
  eduSystem30Power,
  eduSystem30SquareRoot,
} from './edusystem30_advanced.ts';
import {
  compareEduSystem30,
  eduSystem30Absolute,
  eduSystem30FromNumber,
  eduSystem30Integer,
  eduSystem30Sign,
  evaluateEduSystem30Arithmetic,
  observeEduSystem30,
  parseEduSystem30SourceLiteral,
  type EduSystem30FloatingValue,
} from './edusystem30_floating.ts';
import {readKey, keyDown} from './keyboard.ts';
import {
  parseBasicPlusMa2NumericExpression,
  parseBasicPlusMa2NumericComparison,
} from '../parser/parser.ts';
import {
  ma2Binary,
  ma2SquareRoot,
  ma2Unary,
  ma2Trigonometry,
  injectMa2Value,
  bindMa2Words,
  observeMa2Value,
  type Ma2Value,
  type Ma2BinaryResult,
} from './ma2_value.ts';
import type {
  BasicValue,
  SourceOptions,
  ArrayDeclaration,
  ArraySnapshot,
  AssignmentTarget,
  Dialect,
  LanguageOptions,
  Comparison,
  Expression,
  Host,
  Location,
  NodeOf,
  VariableSnapshot,
} from './types.ts';

function fail(code: string, message: string, location: Location): never {
  throw new BasicRuntimeError(code, message, location.start, location.label);
}

function number(value: unknown, location: Location): number {
  if (typeof value !== 'number') {
    fail('TYPE_MISMATCH', 'Expected a number', location);
  }
  if (!Number.isFinite(value)) {
    fail('NON_FINITE_NUMBER', 'Numbers must be finite', location);
  }
  return value;
}

function binary(node: NodeOf<'BinaryExpression'>, left: BasicValue, right: BasicValue): BasicValue {
  const location = node.operatorLocation;
  if (node.operator === '+' && typeof left === 'string' && typeof right === 'string') {
    return left + right;
  }
  const a = number(left, location);
  const b = number(right, location);
  let result: number;
  switch (node.operator) {
    case '+':
      result = a + b;
      break;
    case '-':
      result = a - b;
      break;
    case '*':
      result = a * b;
      break;
    case '/':
      if (b === 0) fail('DIVISION_BY_ZERO', 'Cannot divide by zero', location);
      result = a / b;
      break;
    case '^':
      if (a === 0 && b < 0)
        fail('DIVISION_BY_ZERO', 'Cannot raise zero to a negative power', location);
      if (a < 0 && !Number.isInteger(b))
        fail('NUMERIC_DOMAIN', 'A negative base requires an integer exponent', location);
      result = Math.pow(a, b);
      break;
    default:
      fail('UNSUPPORTED_OPERATOR', `Unsupported operator ${node.operator}`, location);
  }
  return number(result, location);
}

type Frame =
  | {node: Expression; ready: boolean}
  | {ma2FunctionExit: Ma2Function}
  | {ma2Assignment: Ma2BlockAssignment}
  | {ma2SliceIndex: Location}
  | {functionName: string; parameter: string; prior: EduSystem30FloatingValue | undefined};

const altairToken = Symbol('altair-evaluator');

/** Used only after Basic has admitted the bounded EDUSYSTEM-30 source. */
export function createEduSystem30Evaluator(host: Host) {
  const random = new EduSystem30Random();
  return {
    evaluator: new EduSystem30Evaluator(random),
    randomize: (location: Location) =>
      random.randomize(Math.floor(readHostRandom(host, location) * 4096)),
  };
}

export function createAltairEvaluator(host: Partial<Host>): Evaluator {
  return new Evaluator(host, {}, altairToken);
}

/** Evaluates parser-produced expressions; each instance owns its variables. */
export class Evaluator {
  readonly #dialect: Dialect;
  readonly #altair: boolean;
  private readonly variables = new Map<string, BasicValue>();
  private arrays = new ArrayStore();
  private readonly host: Pick<Host, 'random' | 'readKey' | 'keyDown'>;

  constructor(
    host: Partial<Pick<Host, 'random' | 'readKey' | 'keyDown'>> = {},
    options: LanguageOptions = {},
    internal?: typeof altairToken,
  ) {
    this.#altair = internal === altairToken;
    this.#dialect = validateDialect(options.dialect, 'native');
    this.host = createHost(host);
  }

  get dialect(): Dialect {
    return this.#dialect;
  }

  reset(declarations: readonly ArrayDeclaration[] = []): void {
    const arrays = new ArrayStore(declarations, this.#altair ? 'altair' : 'native');
    this.variables.clear();
    this.arrays = arrays;
  }

  snapshotArrays(): readonly ArraySnapshot[] {
    return this.arrays.snapshot();
  }

  change(statement: NodeOf<'ChangeStatement'>): void {
    const {array, string, toArray} = changeOperands(statement);
    if (toArray) this.arrays.changeToNumbers(array, this.evaluate(string));
    else this.assign(string, this.arrays.changeToString(array));
  }

  snapshotVariables(): readonly VariableSnapshot[] {
    return Object.freeze(
      Array.from(this.variables, ([name, value]) => Object.freeze({name, value})),
    );
  }

  compare(condition: Comparison): boolean {
    this.rejectForeignSyntax(condition);
    const left = this.evaluate(condition.left);
    const right = this.evaluate(condition.right);
    return compareValues(left, right, condition);
  }

  assign(target: AssignmentTarget, value: BasicValue): void {
    this.rejectForeignSyntax(target);
    const name = target.name.toUpperCase();
    if (name.endsWith('$')) {
      if (typeof value !== 'string') {
        fail('TYPE_MISMATCH', `Variable ${name} requires a string`, target.location);
      }
    } else {
      number(value, target.location);
    }
    // Check before writing so a failed assignment preserves the previous value.
    if (target.type === 'ArrayReference') {
      this.arrays.checkReference(target);
      const indices = target.indices.map((index) => this.evaluate(index));
      this.arrays.write(target, indices, value);
    } else this.variables.set(name, value);
  }

  private rejectForeignSyntax(tree: unknown): void {
    const foreign = findForeignMa2Syntax(tree);
    if (foreign) fail(foreign.code, foreign.message, foreign.location);
  }

  evaluate(expression: Expression): BasicValue {
    if (expression.type !== 'Ma2NumberLiteral') this.rejectForeignSyntax(expression);
    return evaluateTree(expression, {
      kind: 'native',
      variables: this.variables,
      defaultNumericScalars: this.#altair,
      arrays: () => this.arrays,
      host: this.host,
      random: (location) => readHostRandom(this.host, location),
    });
  }
}

const eduSystem30Zero = eduSystem30FromNumber(0);
const maxEduSystem30FunctionCalls = 4096;

class EduSystem30Evaluator extends Evaluator {
  readonly #scalars = new Map<string, EduSystem30FloatingValue>();
  readonly #functions = new Map<string, NodeOf<'DefStatement'>>();
  #arrays = new ArrayStore([], 'edusystem-30');

  constructor(private readonly random: EduSystem30Random) {
    super();
  }

  override reset(
    declarations: readonly ArrayDeclaration[] = [],
    instructions: readonly Instruction[] = [],
  ): void {
    this.#arrays = new ArrayStore(declarations, 'edusystem-30');
    this.#scalars.clear();
    this.#functions.clear();
    for (const {statement} of instructions) {
      if (statement.type === 'DefStatement') this.#functions.set(statement.name, statement);
    }
    this.random.reset();
  }

  override snapshotArrays(): readonly ArraySnapshot[] {
    return this.#arrays.snapshot();
  }

  override snapshotVariables(): readonly VariableSnapshot[] {
    return Object.freeze(
      Array.from(this.#scalars, ([name, value]) =>
        Object.freeze({name, value: observeEduSystem30(value)}),
      ),
    );
  }

  override evaluate(expression: Expression): number {
    return number(observeEduSystem30(this.evaluateNumber(expression)), expression.location);
  }

  override compare(condition: Comparison): boolean {
    const left = this.evaluateNumber(condition.left);
    const right = this.evaluateNumber(condition.right);
    return compareValues(compareEduSystem30(left, right), 0, condition);
  }

  override assign(target: AssignmentTarget, value: BasicValue): void {
    this.assignNumber(target, eduSystem30FromNumber(number(value, target.location)));
  }

  assignNumber(target: AssignmentTarget, value: EduSystem30FloatingValue): void {
    // Public variable snapshots and the shared FOR cursor expose finite numbers.
    number(observeEduSystem30(value), target.location);
    if (target.type === 'ArrayReference') {
      this.#arrays.checkReference(target);
      const indices = target.indices.map((index) => this.evaluateNumber(index));
      this.#arrays.writeEduSystem30(target, indices, value);
    } else {
      this.#scalars.set(target.name.toUpperCase(), value);
    }
  }

  evaluateNumber(expression: Expression): EduSystem30FloatingValue {
    return evaluateTree(expression, {
      kind: 'edu30',
      functions: this.#functions,
      scalars: this.#scalars,
      arrays: this.#arrays,
      random: this.random,
    });
  }
}

export function readHostRandom(host: Pick<Host, 'random'>, location: Location): number {
  let value: number;
  try {
    value = host.random();
  } catch (cause) {
    throw new BasicRuntimeError(
      'RANDOM_FAILED',
      'Random source failed',
      location.start,
      location.label,
      {cause},
    );
  }
  if (typeof value !== 'number' || !Number.isFinite(value) || value < 0 || value >= 1) {
    fail('INVALID_RANDOM_VALUE', 'Random source must return a number >= 0 and < 1', location);
  }
  return value;
}

interface NativeContext {
  readonly kind: 'native';
  readonly variables: ReadonlyMap<string, BasicValue>;
  readonly defaultNumericScalars: boolean;
  readonly arrays: () => ArrayStore;
  readonly host: Pick<Host, 'random' | 'readKey' | 'keyDown'>;
  readonly random: (location: Location) => number;
}
interface EduSystem30Context {
  readonly kind: 'edu30';
  readonly functions: ReadonlyMap<string, NodeOf<'DefStatement'>>;
  readonly scalars: ReadonlyMap<string, EduSystem30FloatingValue>;
  readonly arrays: ArrayStore;
  readonly random: EduSystem30Random;
}
interface Ma2Strings {
  validateOperand(expression: Expression, formal?: string): void;
  readScalar(name: string): string;
}
interface Ma2Context {
  readonly strings?: Ma2Strings;
  readonly stringResult?: true;
  readonly kind: 'ma2-conformance';
  readonly nextRandom?: () => Ma2Value;
  readonly functions?: ReadonlyMap<string, Ma2Function>;
  readonly errorRegisters?: Readonly<Record<Ma2ErrorRegister, number>>;
  readonly wordLiterals?: Ma2WordLiterals;
  readonly functionBudget?: {remaining: number};
  readonly scalars: Map<string, Ma2Number> | null;
  readonly arrays: ArrayStore | null;
  readonly defaultNumericScalars?: boolean;
}
type Ma2StringContext = Ma2Context & {readonly stringResult: true};

const ma2Zero: Ma2Value = Object.freeze({kind: 'ma2', words: Object.freeze([0, 0] as const)});
type Ma2OperationResult = Ma2BinaryResult | ReturnType<typeof ma2SquareRoot | typeof ma2Unary>;
type Ma2Failure = Exclude<Ma2OperationResult, {kind: 'value'}>;
type Ma2ExpressionResult<T> =
  Readonly<{kind: 'value'; value: T}> | (Ma2Failure & Readonly<{location: Location}>);
export type Ma2ConstantResult = Ma2ExpressionResult<Ma2Value>;

/** Internal source-only constant conformance; no Program or public dialect. */
export function evaluateBasicPlusMa2Constant(
  source: string,
  options: Pick<SourceOptions, 'line' | 'offset'> = {},
): Ma2ConstantResult {
  const expression = parseBasicPlusMa2NumericExpression(source, options);
  requireMa2ConstantSyntax(expression);
  return evaluateTree(expression, {kind: 'ma2-conformance', scalars: null, arrays: null});
}

/** Closed syntax inventory only; execution accepts canonical parser trees. */
export function requireMa2ConstantSyntax(expression: Expression): void {
  requireMa2NumericSyntax(expression, false);
}

function requireMa2WordPowerOperands(
  node: NodeOf<'BinaryExpression'>,
  literals: Ma2WordLiterals | undefined,
  condition = false,
): void {
  if (
    !literals ||
    !isMa2WordExpression(node.left, literals, condition) ||
    !isMa2WordExpression(node.right, literals, condition)
  )
    throw new BasicSyntaxError(
      'UNSUPPORTED_OPERATOR',
      'Selected MA2 power requires two signed-word operands',
      node.operatorLocation.start,
      node.operatorLocation.label,
    );
}

function requireMa2NumericSyntax(
  expression: Expression,
  scalars: boolean,
  arrays: ArrayStore | null = null,
  allowRandom = false,
  functions?: ReadonlyMap<string, Ma2Function>,
  formal?: string,
  wordScalars = false,
  allowErrorRegisters = false,
  strings?: Ma2Strings,
  wordPowerLiterals?: Ma2WordLiterals,
): void {
  const reject = (code: string, message: string, location: Location): never => {
    throw new BasicSyntaxError(code, message, location.start, location.label);
  };
  const pending: Expression[] = [expression];
  while (pending.length) {
    const node = pending.pop()!;
    switch (node.type) {
      case 'Ma2NumberLiteral':
        break;
      case 'NumberLiteral':
      case 'StringLiteral':
        return reject(
          'UNSUPPORTED_EXPRESSION',
          'MA2 constant conformance requires constant MA2 numeric syntax',
          node.location,
        );
      case 'ArrayReference':
        if (node.name.endsWith('$'))
          return reject(
            'UNSUPPORTED_EXPRESSION',
            'MA2 numeric syntax requires a numeric array',
            node.location,
          );
        if (arrays === null)
          return reject(
            'UNSUPPORTED_EXPRESSION',
            'MA2 array syntax requires an explicit array conformance session',
            node.location,
          );
        arrays.checkReference(node);
        pending.push(...node.indices.toReversed());
        break;
      case 'Variable':
        if (!scalars)
          return reject(
            'UNSUPPORTED_EXPRESSION',
            'Constant MA2 syntax cannot read scalar state',
            node.location,
          );
        if (
          node.name.endsWith('$') ||
          (node.name.endsWith('%') && node.name !== formal && !wordScalars)
        )
          return reject(
            'UNSUPPORTED_EXPRESSION',
            'Selected MA2 numeric syntax requires a numeric scalar',
            node.location,
          );
        break;
      case 'GroupExpression':
        pending.push(node.expression);
        break;
      case 'UnaryExpression':
        if (node.operator !== '+' && node.operator !== '-')
          reject(
            'UNSUPPORTED_OPERATOR',
            'Unsupported constant MA2 unary operator',
            node.operatorLocation,
          );
        pending.push(node.argument);
        break;
      case 'BinaryExpression':
        if (node.operator === '^' && wordPowerLiterals) {
          requireMa2WordPowerOperands(node, wordPowerLiterals);
        } else if (!['+', '-', '*', '/'].includes(node.operator))
          reject(
            'UNSUPPORTED_OPERATOR',
            'Unsupported constant MA2 binary operator',
            node.operatorLocation,
          );
        pending.push(node.right, node.left);
        break;
      case 'CallExpression':
        if (strings && isSelectedMa2StringNumber(node.name)) {
          if (node.arguments.length !== 1)
            reject(
              'INVALID_ARGUMENT_COUNT',
              `${node.name} requires one argument`,
              node.nameLocation,
            );
          strings.validateOperand(node.arguments[0], formal);
          break;
        }
        if (allowErrorRegisters && isSelectedMa2ErrorRegister(node.name)) {
          if (node.arguments.length !== 0)
            reject('INVALID_ARGUMENT_COUNT', 'Expected a bare error register', node.nameLocation);
          break;
        }
        if (allowRandom && node.name === 'RND' && node.arguments.length <= 1) {
          pending.push(...node.arguments);
          break;
        }
        if (
          !functions?.has(node.name) &&
          !['INT', 'ABS', 'SGN', 'SIN', 'COS', 'TAN', 'SQR'].includes(node.name)
        )
          reject('UNSUPPORTED_FUNCTION', 'Unsupported constant MA2 intrinsic', node.nameLocation);
        if (node.arguments.length !== 1)
          reject(
            'INVALID_ARGUMENT_COUNT',
            'Constant MA2 intrinsics require one argument',
            node.nameLocation,
          );
        pending.push(...node.arguments);
        break;
    }
  }
}

type ScalarInjectionFailure = Exclude<ReturnType<typeof injectMa2Value>, {kind: 'value'}>;
export type Ma2ScalarInjectionResult =
  | Extract<ReturnType<typeof injectMa2Value>, {kind: 'value'}>
  | (ScalarInjectionFailure & Readonly<{location: Location}>);

export type Ma2ComparisonResult =
  | (Ma2RelationResult & Readonly<{location: Location}>)
  | Exclude<Ma2ConstantResult, {kind: 'value'}>;

/** Internal numeric storage conformance; no Program, statements or public profile. */
export function createBasicPlusMa2ScalarSession() {
  return new Ma2ScalarSession();
}

/** Internal explicit array/scalar conformance; no historical index policy. */
export function createBasicPlusMa2ArraySession(
  declarations: readonly ArrayDeclaration[] = [],
  options: Readonly<{
    defaultNumericScalars?: boolean;
    nextRandom?: () => Ma2Value;
    stringArrays?: boolean;
    strings?: Ma2Strings;
    wordScalars?: boolean;
    functions?: ReadonlyMap<string, Ma2Function>;
    errorRegisters?: Readonly<Record<Ma2ErrorRegister, number>>;
  }> = {},
) {
  if (!Array.isArray(declarations)) throw new TypeError('Expected explicit array declarations');
  if (
    typeof options.defaultNumericScalars !== 'undefined' &&
    typeof options.defaultNumericScalars !== 'boolean'
  )
    throw new TypeError('Expected a numeric scalar default policy');
  if (typeof options.stringArrays !== 'undefined' && typeof options.stringArrays !== 'boolean')
    throw new TypeError('Expected a string array selection policy');
  return new Ma2ScalarSession(
    declarations,
    options.defaultNumericScalars === true,
    options.nextRandom,
    options.stringArrays === true,
    options.functions,
    options.wordScalars === true,
    options.errorRegisters,
    options.strings,
  );
}

class Ma2ScalarSession {
  readonly #scalars = new Map<string, Ma2Number>();
  #arrays: ArrayStore | null;
  #functionBudget?: {remaining: number};
  readonly #wordLiterals?: Ma2WordLiterals;

  constructor(
    declarations: readonly ArrayDeclaration[] | null = null,
    private readonly defaultNumericScalars = false,
    private readonly nextRandom?: () => Ma2Value,
    private readonly stringArrays = false,
    private readonly functions?: ReadonlyMap<string, Ma2Function>,
    private readonly wordScalars = false,
    private readonly errorRegisters?: Readonly<Record<Ma2ErrorRegister, number>>,
    private readonly strings?: Ma2Strings,
  ) {
    this.#arrays =
      declarations === null ? null : createBasicPlusMa2ArrayStore(declarations, stringArrays);
    if (wordScalars || errorRegisters || functions?.size) this.#wordLiterals = new WeakSet();
    for (const definition of functions?.values() ?? []) {
      if (definition.type === 'DefBlockStatement')
        for (const {expression} of definition.assignments) this.markWordLiterals([expression]);
      this.markWordLiterals([definition.expression]);
    }
  }

  private context(): Ma2Context {
    return {
      kind: 'ma2-conformance',
      scalars: this.#scalars,
      strings: this.strings,
      arrays: this.#arrays,
      defaultNumericScalars: this.defaultNumericScalars,
      nextRandom: this.nextRandom,
      functions: this.functions,
      errorRegisters: this.errorRegisters,
      wordLiterals: this.#wordLiterals,
      functionBudget: this.#functionBudget,
    };
  }

  /** Share expanded function work across all expressions in a selected instruction. */
  resetFunctionBudget(): void {
    if (this.functions?.size) this.#functionBudget = {remaining: maxMa2FunctionBodyNodes};
  }

  /** Consume the shared parser's immutable expression tree without reparsing source. */
  evaluateNode(expression: Expression): Ma2ConstantResult {
    this.validateNode(expression);
    return evaluateTree(expression, this.context());
  }

  /** The selected string state has already validated the same source expression. */
  evaluateStringNode(expression: Expression): Ma2ExpressionResult<string> {
    return evaluateTree(expression, {...this.context(), stringResult: true});
  }

  validateNode(expression: Expression, formal?: string): void {
    this.markWordLiterals([expression]);
    this.requireNumericSyntax(expression, formal);
  }

  markWordLiterals(expressions: readonly Expression[]): void {
    if (this.#wordLiterals) markMa2WordLiterals(expressions, this.#wordLiterals);
  }

  private requireNumericSyntax(expression: Expression, formal?: string): void {
    requireMa2NumericSyntax(
      expression,
      true,
      this.#arrays,
      this.nextRandom !== undefined,
      this.functions,
      formal,
      this.wordScalars,
      this.errorRegisters !== undefined,
      this.strings,
      this.wordScalars ? this.#wordLiterals : undefined,
    );
  }

  validateStringReference(reference: NodeOf<'ArrayReference'>, formal?: string): void {
    if (!this.stringArrays || !this.#arrays || !/^[A-Z][0-9]?\$$/.test(reference.name))
      throw new BasicSyntaxError(
        'UNSUPPORTED_MA2_STRING',
        'Expected a selected short string array',
        reference.location.start,
        reference.location.label,
      );
    this.#arrays.checkReference(reference);
    this.markWordLiterals(reference.indices);
    for (const index of reference.indices) this.requireNumericSyntax(index, formal);
  }

  readStringNode(reference: NodeOf<'ArrayReference'>) {
    this.validateStringReference(reference);
    const result = this.stringIndices(reference);
    return result.kind === 'value'
      ? {kind: 'value' as const, value: this.#arrays!.readMa2String(reference, result.indices)}
      : result;
  }

  writeStringNode(reference: NodeOf<'ArrayReference'>, value: string) {
    this.validateStringReference(reference);
    const result = this.stringIndices(reference);
    if (result.kind !== 'value') return result;
    this.#arrays!.writeMa2String(reference, result.indices, value);
    return {kind: 'value' as const, value};
  }

  private stringIndices(reference: NodeOf<'ArrayReference'>) {
    const indices: Ma2Value[] = [];
    for (const expression of reference.indices) {
      const index = evaluateTree(expression, this.context());
      if (index.kind !== 'value') return index;
      indices.push(index.value);
    }
    return {kind: 'value' as const, indices: ma2IntegerIndices(reference, indices)};
  }

  validateCondition(condition: NodeOf<'Ma2Condition'>): void {
    const expression = condition.expression;
    this.markWordLiterals([expression]);
    const requireWord = (operand: Expression, location: Location) => {
      if (!this.#wordLiterals || !isMa2WordExpression(operand, this.#wordLiterals, true))
        throw new BasicSyntaxError(
          'MA2_CONDITION_MODE',
          'Selected MA2 logical conditions require signed-word operands',
          location.start,
          location.label,
        );
    };
    requireWord(expression, expression.location);
    const pending = [expression];
    while (pending.length) {
      const node = pending.pop()!;
      if (node.type === 'GroupExpression') {
        pending.push(node.expression);
      } else if (node.type === 'UnaryExpression' && node.operator === 'NOT') {
        requireWord(node.argument, node.operatorLocation);
        pending.push(node.argument);
      } else if (node.type === 'BinaryExpression' && isMa2LogicalOperator(node.operator)) {
        requireWord(node.left, node.operatorLocation);
        requireWord(node.right, node.operatorLocation);
        pending.push(node.right, node.left);
      } else if (node.type === 'BinaryExpression' && isComparisonOperator(node.operator)) {
        const left = expressionType(node.left, true);
        const right = expressionType(node.right, true);
        if (left === 'string' || right === 'string') {
          if (!this.strings || left !== right)
            throw new BasicSyntaxError(
              'UNSUPPORTED_MA2_STRING',
              'Selected MA2 string comparisons require two string operands',
              node.operatorLocation.start,
              node.operatorLocation.label,
            );
          this.strings.validateOperand(node.left);
          this.strings.validateOperand(node.right);
        } else pending.push(node.right, node.left);
      } else if (node.type === 'BinaryExpression' && node.operator === '^') {
        requireMa2WordPowerOperands(node, this.#wordLiterals, true);
        pending.push(node.right, node.left);
      } else if (node.type === 'BinaryExpression' && ['+', '-', '*', '/'].includes(node.operator)) {
        pending.push(node.right, node.left);
      } else if (node.type === 'UnaryExpression' && ['+', '-'].includes(node.operator)) {
        pending.push(node.argument);
      } else this.requireNumericSyntax(node);
    }
  }

  /** Evaluate a conditional expression already checked by whole-source admission. */
  evaluateCondition(condition: NodeOf<'Ma2Condition'>): Ma2ComparisonResult {
    const result = evaluateTree(condition.expression, this.context());
    if (result.kind !== 'value') return result;
    return {
      kind: 'value',
      value: basicPlusWordCondition(ma2SignedWord(result.value, condition.location, 'condition')),
      location: condition.location,
    };
  }

  validateComparison(condition: Comparison): void {
    this.markWordLiterals([condition.left, condition.right]);
    this.requireNumericSyntax(condition.left);
    this.requireNumericSyntax(condition.right);
  }

  compareNode(condition: Comparison): Ma2ComparisonResult {
    this.validateComparison(condition);
    const left = evaluateTree(condition.left, this.context());
    if (left.kind !== 'value') return left;
    const right = evaluateTree(condition.right, this.context());
    if (right.kind !== 'value') return right;
    return Object.freeze({
      ...compareMa2Relation(left.value, condition.operator, right.value),
      location: condition.operatorLocation,
    });
  }

  assignNode(target: AssignmentTarget, expression: Expression): Ma2ConstantResult {
    const wordTarget = target.name.endsWith('%');
    if (
      target.name.endsWith('$') ||
      (wordTarget && (!this.wordScalars || target.type !== 'Variable'))
    )
      throw new BasicSyntaxError(
        'UNSUPPORTED_ASSIGNMENT_TARGET',
        'Selected MA2 numeric state requires a numeric target',
        target.location.start,
        target.location.label,
      );
    // Validate both sides before evaluating either; array indices run after RHS.
    if (target.type === 'ArrayReference') this.validateNode(target);
    const result = this.evaluateNode(expression);
    if (result.kind !== 'value') return result;
    if (target.type === 'Variable') {
      if (wordTarget) {
        const word = ma2SignedWord(result.value, expression.location, 'assignment value');
        this.#scalars.set(target.name, word);
        return Object.freeze({kind: 'value', value: ma2Float(word)});
      }
      this.#scalars.set(target.name, result.value);
      return result;
    }
    return this.writeElement(target, result);
  }

  /** Commit canonical READ words without converting through a host number. */
  assignWordsNode(target: AssignmentTarget, words: readonly [number, number]): Ma2ConstantResult {
    this.validateNode(target);
    const result = bindMa2Words(words);
    if (result.kind !== 'value') return Object.freeze({...result, location: target.location});
    if (target.type === 'Variable') {
      this.#scalars.set(target.name, result.value);
      return result;
    }
    return this.writeElement(target, result);
  }

  injectNode(target: NodeOf<'Variable'>, input: number): Ma2ScalarInjectionResult {
    const result = injectMa2Value(input);
    if (result.kind === 'value') this.#scalars.set(target.name, result.value);
    return result.kind === 'value' ? result : Object.freeze({...result, location: target.location});
  }

  evaluate(
    source: string,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ConstantResult {
    const expression = parseBasicPlusMa2NumericExpression(source, options);
    requireMa2NumericSyntax(expression, true, this.#arrays);
    return evaluateTree(expression, this.context());
  }

  compare(
    source: string,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ComparisonResult {
    const condition = parseBasicPlusMa2NumericComparison(source, options);
    requireMa2NumericSyntax(condition.left, true, this.#arrays);
    requireMa2NumericSyntax(condition.right, true, this.#arrays);
    const context = this.context();
    const left = evaluateTree(condition.left, context);
    if (left.kind !== 'value') return left;
    const right = evaluateTree(condition.right, context);
    if (right.kind !== 'value') return right;
    return Object.freeze({
      ...compareMa2Relation(left.value, condition.operator, right.value),
      location: condition.operatorLocation,
    });
  }

  assign(
    name: string,
    source: string,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ConstantResult {
    const target = this.target(name, options);
    const result = this.evaluate(source, options);
    if (result.kind === 'value') this.#scalars.set(target.name, result.value);
    return result;
  }

  inject(
    name: string,
    input: number,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ScalarInjectionResult {
    const target = this.target(name, options);
    const result = injectMa2Value(input);
    if (result.kind !== 'value') return Object.freeze({...result, location: target.location});
    this.#scalars.set(target.name, result.value);
    return result;
  }

  snapshot(): readonly VariableSnapshot[] {
    return Object.freeze(
      Array.from(this.#scalars, ([name, value]) => {
        if (typeof value === 'number') return Object.freeze({name, value});
        // Only canonical parser/injection descriptors can enter this private Map.
        const observation = observeMa2Value(value) as Extract<
          ReturnType<typeof observeMa2Value>,
          {kind: 'value'}
        >;
        return Object.freeze({name, value: observation.value});
      }),
    );
  }

  changeToNumbers(target: NodeOf<'Variable'>, source: string): void {
    if (!this.#arrays) throw new TypeError('CHANGE requires MA2 array storage');
    this.#arrays.changeToMa2Numbers(target, source);
  }

  snapshotArrays(): readonly ArraySnapshot[] {
    return this.#arrays?.snapshot() ?? Object.freeze([]);
  }

  reset(declarations: readonly ArrayDeclaration[] = []): void {
    const arrays =
      this.#arrays === null ? null : createBasicPlusMa2ArrayStore(declarations, this.stringArrays);
    this.#scalars.clear();
    this.#arrays = arrays;
    this.#functionBudget = undefined;
  }

  assignElement(
    targetSource: string,
    source: string,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ConstantResult {
    const target = this.elementTarget(targetSource, options);
    // Preflight both trees before any RHS/index numeric work.
    const expression = parseBasicPlusMa2NumericExpression(source, options);
    requireMa2NumericSyntax(expression, true, this.#arrays);
    return this.writeElement(target, evaluateTree(expression, this.context()));
  }

  injectElement(
    targetSource: string,
    input: number,
    options: Pick<SourceOptions, 'line' | 'offset'> = {},
  ): Ma2ConstantResult | Ma2ScalarInjectionResult {
    const target = this.elementTarget(targetSource, options);
    const result = injectMa2Value(input);
    if (result.kind !== 'value') return Object.freeze({...result, location: target.location});
    return this.writeElement(target, result);
  }

  private elementTarget(
    source: string,
    options: Pick<SourceOptions, 'line' | 'offset'>,
  ): NodeOf<'ArrayReference'> {
    const target = parseBasicPlusMa2NumericExpression(source, options);
    if (target.type !== 'ArrayReference')
      throw new BasicSyntaxError(
        'UNSUPPORTED_ASSIGNMENT_TARGET',
        'MA2 element conformance requires one array target',
        target.location.start,
        target.location.label,
      );
    requireMa2NumericSyntax(target, true, this.#arrays);
    return target;
  }

  private writeElement(
    target: NodeOf<'ArrayReference'>,
    result: Ma2ConstantResult,
  ): Ma2ConstantResult {
    if (result.kind !== 'value') return result;
    const indices: Ma2Value[] = [];
    for (const expression of target.indices) {
      const index = evaluateTree(expression, this.context());
      if (index.kind !== 'value') return index;
      indices.push(index.value);
    }
    this.#arrays!.writeMa2(target, ma2IntegerIndices(target, indices), result.value);
    return result;
  }

  private target(
    name: string,
    options: Pick<SourceOptions, 'line' | 'offset'>,
  ): NodeOf<'Variable'> {
    if (typeof name !== 'string') throw new TypeError('Expected a scalar target spelling');
    const target = parseBasicPlusMa2NumericExpression(name, options);
    if (target.type !== 'Variable')
      throw new BasicSyntaxError(
        'UNSUPPORTED_ASSIGNMENT_TARGET',
        'MA2 scalar conformance requires one numeric scalar target',
        target.location.start,
        target.location.label,
      );
    return target;
  }
}

function ma2IntegerIndices(
  reference: NodeOf<'ArrayReference'>,
  values: readonly Ma2Number[],
): number[] {
  return values.map((value, index) => {
    // Selected MA2 array subscripts use signed-word conversion before bounds
    // checks. This is distinct from the native array's integer-only policy.
    if (typeof value === 'number') return value;
    const converted = truncateMa2ToWord(value.words);
    if (converted.kind !== 'value')
      fail(
        'MA2_INTEGER_CONVERSION',
        'MA2 subscript cannot be converted to a signed word',
        reference.indices[index].location,
      );
    return converted.value;
  });
}

// Only signed words use primitive numbers in the selected numeric traversal.
// Every signed word is represented exactly by a pair of MA2 floating words.
type Ma2Number = Ma2Value | number;

function ma2Float(input: Ma2Number): Ma2Value {
  return typeof input === 'number' ? (injectMa2Value(input) as {value: Ma2Value}).value : input;
}

function ma2SignedWord(
  input: Ma2Number,
  location: Location,
  description: string,
  conversionError?: 51,
): number {
  if (typeof input === 'number') return input;
  const converted = truncateMa2ToWord(input.words);
  if (converted.kind !== 'value') {
    const message = `MA2 ${description} cannot be converted to a signed word`;
    if (conversionError) throw new SelectedMa2ErrorEvent(conversionError, message, location);
    fail('MA2_INTEGER_CONVERSION', message, location);
  }
  return converted.value;
}

function evaluateMa2StringCall(
  node: NodeOf<'CallExpression'>,
  values: (BasicValue | Ma2Value | EduSystem30FloatingValue)[],
): string | number {
  const {name, arguments: args} = node;
  if (name === 'LEN') return (values.pop()! as string).length;
  if (name === 'ASCII') {
    const source = values.pop()! as string;
    return source.length === 0 ? 0 : source.charCodeAt(0);
  }
  if (name === 'CHR$') {
    const word = ma2SignedWord(values.pop()! as Ma2Number, args[0].location, 'CHR$ argument', 51);
    return String.fromCharCode(word & 0xff);
  }
  const count = args.length === 3 ? (values.pop()! as number) : undefined;
  const first = values.pop()! as number;
  const source = values.pop()! as string;
  const length = count ?? (name === 'LEFT' ? first : BASIC_PLUS_STRING_LIMIT);
  const result = sliceSelectedMa2String(source, name === 'LEFT' ? 1 : first, length);
  if (result.kind !== 'value') throw Error('Validated selected MA2 slice changed');
  return result.value;
}

function evaluateTree(expression: Expression, context: NativeContext): BasicValue;
function evaluateTree(
  expression: Expression,
  context: Ma2StringContext,
): Ma2ExpressionResult<string>;
function evaluateTree(expression: Expression, context: Ma2Context): Ma2ConstantResult;
function evaluateTree(
  expression: Expression,
  context: EduSystem30Context,
): EduSystem30FloatingValue;
function evaluateTree(
  expression: Expression,
  context: NativeContext | Ma2Context | EduSystem30Context,
): BasicValue | Ma2ExpressionResult<string | Ma2Value> | EduSystem30FloatingValue {
  // A flat expression can contain thousands of left-associated nodes. An
  // explicit traversal also preserves left-to-right host callback ordering.
  const pending: Frame[] = [{node: expression, ready: false}];
  const values: (BasicValue | Ma2Value | EduSystem30FloatingValue)[] = [];
  // Formals temporarily shadow scalars and remain visible to nested function
  // bodies. Keep their bindings local to this expression even if it fails.
  const formals = new Map<string, EduSystem30FloatingValue>();
  const activeFunctions = new Set<string>();
  let functionCalls = 0;
  // Selected MA2 preflight excludes calls to other FN functions within a body.
  let ma2Formal: {name: string; value: Ma2Number; callLocation: Location} | undefined;
  const ma2Context = context.kind === 'ma2-conformance' ? context : undefined;
  const ma2FunctionBudget = ma2Context?.functions?.size
    ? (ma2Context.functionBudget ?? {remaining: maxMa2FunctionBodyNodes})
    : undefined;
  const wordLiterals = ma2Context?.wordLiterals;
  while (pending.length) {
    const frame = pending.pop()!;
    if ('ma2FunctionExit' in frame) {
      const definition = frame.ma2FunctionExit;
      const result = values.pop()! as Ma2Number;
      values.push(
        definition.name.endsWith('%')
          ? ma2SignedWord(result, definition.expression.location, 'function value')
          : ma2Float(result),
      );
      ma2Formal = undefined;
      continue;
    }
    if ('ma2SliceIndex' in frame) {
      values.push(ma2SignedWord(values.pop()! as Ma2Number, frame.ma2SliceIndex, 'slice index'));
      continue;
    }
    if ('ma2Assignment' in frame) {
      const {target, expression} = frame.ma2Assignment;
      const result = values.pop()! as Ma2Number;
      const value = target.name.endsWith('%')
        ? ma2SignedWord(result, expression.location, 'assignment value')
        : ma2Float(result);
      if (ma2Formal!.name === target.name) ma2Formal!.value = value;
      else ma2Context!.scalars!.set(target.name, value);
      continue;
    }
    if ('functionName' in frame) {
      activeFunctions.delete(frame.functionName);
      if (frame.prior === undefined) formals.delete(frame.parameter);
      else formals.set(frame.parameter, frame.prior);
      continue;
    }
    const {node, ready} = frame;
    if (ma2Formal && !ready && --ma2FunctionBudget!.remaining < 0)
      fail(
        'FUNCTION_LIMIT',
        `Selected MA2 permits at most ${maxMa2FunctionBodyNodes} function body expression nodes per instruction`,
        ma2Formal.callLocation,
      );
    let ma2Operation: {result: Ma2OperationResult; location: Location} | undefined;
    switch (node.type) {
      case 'Ma2NumberLiteral':
        if (context.kind !== 'ma2-conformance')
          return fail(ma2LiteralContextError.code, ma2LiteralContextError.message, node.location);
        // The source-only MA2 entry supplies validated immutable parser literals.
        values.push(
          node.raw.endsWith('%')
            ? Number(node.raw.slice(0, -1))
            : wordLiterals?.has(node)
              ? Number(node.raw)
              : Object.freeze({kind: 'ma2', words: node.words}),
        );
        break;
      case 'NumberLiteral':
        values.push(
          context.kind === 'edu30'
            ? parseEduSystem30SourceLiteral(node.raw)
            : number(node.value, node.location),
        );
        break;
      case 'StringLiteral':
        values.push(node.value);
        break;
      case 'Variable': {
        const name = node.name.toUpperCase();
        if (context.kind === 'edu30') {
          values.push(formals.get(name) ?? context.scalars.get(name) ?? eduSystem30Zero);
          break;
        }
        if (ma2Context?.strings && name.endsWith('$')) {
          values.push(ma2Context.strings.readScalar(name));
          break;
        }
        const value =
          context.kind === 'native'
            ? context.variables.get(name)
            : ma2Formal?.name === name
              ? ma2Formal.value
              : context.scalars?.get(name);
        if (value === undefined) {
          if (context.kind === 'native' && context.defaultNumericScalars) {
            values.push(0);
            break;
          }
          if (
            context.kind === 'ma2-conformance' &&
            context.scalars &&
            context.defaultNumericScalars
          ) {
            values.push(name.endsWith('%') ? 0 : ma2Zero);
            break;
          }
          fail(
            context.kind === 'native' ? 'UNDEFINED_VARIABLE' : 'UNBOUND_MA2_SCALAR',
            context.kind === 'native'
              ? `Undefined variable ${name}`
              : `Unbound MA2 conformance scalar ${name}`,
            node.location,
          );
        }
        values.push(value);
        break;
      }
      case 'ArrayReference': {
        const arrays = context.kind === 'native' ? context.arrays() : context.arrays!;
        if (!ready) {
          arrays.checkReference(node);
          pending.push({node, ready: true});
          for (let i = node.indices.length - 1; i >= 0; i--) {
            pending.push({node: node.indices[i], ready: false});
          }
        } else {
          const indices = values.splice(values.length - node.indices.length);
          values.push(
            context.kind === 'native'
              ? arrays.read(node, indices as BasicValue[])
              : context.kind === 'edu30'
                ? arrays.readEduSystem30(node, indices as EduSystem30FloatingValue[])
                : context.strings && node.name.endsWith('$')
                  ? arrays.readMa2String(node, ma2IntegerIndices(node, indices as Ma2Number[]))
                  : arrays.readMa2(node, ma2IntegerIndices(node, indices as Ma2Number[])),
          );
        }
        break;
      }
      case 'GroupExpression':
        pending.push({node: node.expression, ready: false});
        break;
      case 'UnaryExpression':
        if (!ready) {
          pending.push({node, ready: true}, {node: node.argument, ready: false});
        } else if (context.kind === 'edu30') {
          const input = values.pop()! as EduSystem30FloatingValue;
          values.push(node.operator === '-' ? {...input, significand: -input.significand} : input);
        } else if (context.kind === 'ma2-conformance') {
          const input = values.pop()! as Ma2Number;
          if (node.operator === 'NOT') {
            values.push(basicPlusWordNot(input as number).value);
          } else if (typeof input === 'number') {
            const negated = node.operator === '-' ? basicPlusWordNegate(input) : null;
            // MA2's negation of the minimum signed word wraps back to itself.
            values.push(negated?.kind === 'value' ? negated.value : input);
          } else {
            ma2Operation = {
              result:
                node.operator === '+' ? {kind: 'value', value: input} : ma2Unary(input, 'negate'),
              location: node.operatorLocation,
            };
          }
        } else {
          const value = number(values.pop()!, node.operatorLocation);
          if (node.operator !== '+' && node.operator !== '-') {
            fail(
              'UNSUPPORTED_OPERATOR',
              `Unsupported operator ${node.operator}`,
              node.operatorLocation,
            );
          }
          values.push(number(node.operator === '-' ? -value : value, node.operatorLocation));
        }
        break;
      case 'BinaryExpression':
        if (!ready) {
          pending.push(
            {node, ready: true},
            {node: node.right, ready: false},
            {node: node.left, ready: false},
          );
        } else {
          const right = values.pop()!;
          const left = values.pop()!;
          if (context.kind === 'ma2-conformance') {
            if (isMa2LogicalOperator(node.operator)) {
              const result = basicPlusWordLogical(
                left as number,
                ma2LogicalOperators[node.operator],
                right as number,
              );
              values.push(result.value);
              break;
            }
            if (isComparisonOperator(node.operator)) {
              if (typeof left === 'string' && typeof right === 'string') {
                const result = compareBasicPlusStringRelation(left, node.operator, right, true);
                if (result.kind !== 'value')
                  fail('UNSUPPORTED_MA2_STRING', result.reason, node.operatorLocation);
                values.push(basicPlusWordRelation(result.value));
              } else {
                const result = compareMa2Relation(
                  ma2Float(left as Ma2Number),
                  node.operator,
                  ma2Float(right as Ma2Number),
                );
                if (result.kind !== 'value')
                  return Object.freeze({...result, location: node.operatorLocation});
                values.push(basicPlusWordRelation(result.value));
              }
              break;
            }
            if (node.operator === '^') {
              values.push(basicPlusWordPower(left as number, right as number));
              break;
            }
            if (typeof left === 'string' && typeof right === 'string') {
              if (left.length + right.length > BASIC_PLUS_STRING_LIMIT)
                fail(
                  'MA2_STRING_LIMIT',
                  'Selected MA2 concatenation exceeds the byte-string limit',
                  node.location,
                );
              values.push(left + right);
              break;
            }
            const operation =
              node.operator === '+'
                ? 'add'
                : node.operator === '-'
                  ? 'subtract'
                  : node.operator === '*'
                    ? 'multiply'
                    : 'divide';
            if (typeof left === 'number' && typeof right === 'number') {
              const result = basicPlusWordArithmetic(left, operation, right);
              if (result.kind === 'value') values.push(result.value);
              else if (result.reason === 'division-by-zero')
                ma2Operation = {
                  result: {
                    kind: 'numeric-event',
                    code: 61,
                    reason: 'division-by-zero',
                    continuation: ma2Float(left),
                  },
                  location: node.operatorLocation,
                };
              // The archived minimum word divided by -1 wraps back to itself.
              else values.push(left);
            } else {
              ma2Operation = {
                result: ma2Binary(
                  ma2Float(left as Ma2Number),
                  operation,
                  ma2Float(right as Ma2Number),
                ),
                location: node.operatorLocation,
              };
            }
          } else if (context.kind === 'edu30') {
            const a = left as EduSystem30FloatingValue;
            const b = right as EduSystem30FloatingValue;
            const operator = node.operator;
            if (
              operator !== '+' &&
              operator !== '-' &&
              operator !== '*' &&
              operator !== '/' &&
              operator !== '^'
            )
              throw new Error('EDUSYSTEM-30 binary operator escaped admission');
            const exponent = operator === '^' ? observeEduSystem30(b) : 0;
            if (operator === '^') {
              if (
                exponent < 0 ||
                exponent > 20 ||
                compareEduSystem30(b, eduSystem30Integer(b)) !== 0
              )
                fail(
                  'NUMERIC_DOMAIN',
                  'EDUSYSTEM-30 powers require an integer exponent from 0 through 20',
                  node.operatorLocation,
                );
              if (a.significand === 0n && exponent === 0)
                fail(
                  'NUMERIC_DOMAIN',
                  'EDUSYSTEM-30 cannot raise zero to the zeroth power',
                  node.operatorLocation,
                );
            }
            if (operator === '/' && b.significand === 0n)
              fail('DIVISION_BY_ZERO', 'Cannot divide by zero', node.operatorLocation);
            try {
              values.push(
                operator === '^'
                  ? eduSystem30Power(a, exponent)
                  : evaluateEduSystem30Arithmetic(operator, a, b),
              );
            } catch (cause) {
              throw new BasicRuntimeError(
                'NON_FINITE_NUMBER',
                'EDUSYSTEM-30 binary exponent is outside its supported range',
                node.operatorLocation.start,
                node.operatorLocation.label,
                {cause},
              );
            }
          } else values.push(binary(node, left as BasicValue, right as BasicValue));
        }
        break;
      case 'CallExpression':
        if (!ready) {
          if (context.kind === 'native') {
            const signature = nativeIntrinsic(node.name);
            if (signature === null)
              fail('UNKNOWN_FUNCTION', `Unknown function ${node.name}`, node.nameLocation);
            const arity = signature.arity;
            if (node.arguments.length !== arity) {
              fail(
                'INVALID_ARGUMENT_COUNT',
                `${signature.name} expects ${arity} argument(s)`,
                node.nameLocation,
              );
            }
          }
          pending.push({node, ready: true});
          const slice = ma2Context?.strings && selectedMa2StringSlice(node.name);
          for (let i = node.arguments.length - 1; i >= 0; i--) {
            const argument = node.arguments[i];
            if (slice && i > 0) pending.push({ma2SliceIndex: argument.location});
            pending.push({node: argument, ready: false});
          }
        } else if (context.kind === 'ma2-conformance') {
          const definition = context.functions?.get(node.name);
          if (context.errorRegisters && isSelectedMa2ErrorRegister(node.name)) {
            values.push(context.errorRegisters[node.name]);
          } else if (node.name === 'RND') {
            if (node.arguments.length) values.pop();
            values.push(context.nextRandom!());
          } else if (definition) {
            const parameter = definition.parameter.name;
            const argument = values.pop()! as Ma2Number;
            ma2Formal = {
              name: parameter,
              value: parameter.endsWith('%')
                ? ma2SignedWord(argument, node.arguments[0].location, 'function value')
                : ma2Float(argument),
              callLocation: node.nameLocation,
            };
            pending.push(
              {ma2FunctionExit: definition},
              {node: definition.expression, ready: false},
            );
            if (definition.type === 'DefBlockStatement')
              for (const assignment of definition.assignments.toReversed())
                pending.push(
                  {ma2Assignment: assignment},
                  {node: assignment.expression, ready: false},
                );
          } else if (
            context.strings &&
            (node.name === 'CHR$' ||
              isSelectedMa2StringNumber(node.name) ||
              selectedMa2StringSlice(node.name))
          ) {
            values.push(evaluateMa2StringCall(node, values));
          } else if (node.name === 'SQR') {
            ma2Operation = {
              result: ma2SquareRoot(ma2Float(values.pop()! as Ma2Number)),
              location: node.nameLocation,
            };
          } else {
            const argument = ma2Float(values.pop()! as Ma2Number);
            ma2Operation = {
              result:
                node.name === 'SIN' || node.name === 'COS' || node.name === 'TAN'
                  ? ma2Trigonometry(
                      argument,
                      node.name === 'SIN' ? 'sine' : node.name === 'COS' ? 'cosine' : 'tangent',
                    )
                  : ma2Unary(
                      argument,
                      node.name === 'SGN' ? 'sign' : node.name === 'ABS' ? 'absolute' : 'integer',
                    ),
              location: node.nameLocation,
            };
          }
        } else if (context.kind === 'edu30') {
          const argument = values.pop()! as EduSystem30FloatingValue;
          const definition = context.functions.get(node.name);
          if (definition) {
            if (activeFunctions.has(node.name))
              fail(
                'FUNCTION_RECURSION',
                'EDUSYSTEM-30 function stack exhausted',
                expression.location,
              );
            // Acyclic bodies can still branch into exponentially many calls.
            if (functionCalls === maxEduSystem30FunctionCalls)
              fail(
                'FUNCTION_LIMIT',
                `EDUSYSTEM-30 expressions permit at most ${maxEduSystem30FunctionCalls} function calls`,
                expression.location,
              );
            functionCalls++;
            const parameter = definition.parameter.name;
            activeFunctions.add(node.name);
            pending.push(
              {functionName: node.name, parameter, prior: formals.get(parameter)},
              {node: definition.expression, ready: false},
            );
            formals.set(parameter, argument);
          } else if (node.name === 'RND') values.push(eduSystem30FromNumber(context.random.next()));
          else if (node.name === 'ABS') values.push(eduSystem30Absolute(argument));
          else if (node.name === 'SGN') values.push(eduSystem30Sign(argument));
          else if (node.name === 'SQR') {
            if (argument.significand < 0n)
              fail('NUMERIC_DOMAIN', 'SQR requires a nonnegative argument', node.nameLocation);
            values.push(eduSystem30SquareRoot(argument));
          } else if (node.name === 'EXP' || node.name === 'LOG') {
            try {
              const evaluate = node.name === 'EXP' ? eduSystem30Exponential : eduSystem30Logarithm;
              values.push(evaluate(argument));
            } catch (cause) {
              if (!(cause instanceof RangeError)) throw cause;
              throw new BasicRuntimeError(
                'NUMERIC_DOMAIN',
                cause.message,
                node.nameLocation.start,
                node.nameLocation.label,
                {cause},
              );
            }
          } else values.push(eduSystem30Integer(argument));
        } else if (node.name === 'INKEY$') {
          values.push(readKey(context.host, node.nameLocation));
        } else if (node.name === 'KEYDOWN') {
          values.push(keyDown(context.host, values.pop()! as BasicValue, node.nameLocation));
        } else if (node.name === 'RND') {
          values.push(context.random(node.nameLocation));
        } else {
          const value = number(values.pop()!, node.nameLocation);
          values.push(node.name === 'ABS' ? Math.abs(value) : Math.floor(value));
        }
        break;
    }
    if (ma2Operation) {
      const {result, location} = ma2Operation;
      if (result.kind !== 'value') return Object.freeze({...result, location});
      values.push(result.value);
    }
  }
  if (context.kind === 'edu30') return values[0] as EduSystem30FloatingValue;
  if (context.kind === 'native') return values[0] as BasicValue;
  return Object.freeze({
    kind: 'value',
    value: context.stringResult ? (values[0] as string) : ma2Float(values[0] as Ma2Number),
  });
}
