import {BASIC_PLUS_STRING_LIMIT, basicPlusStringLength} from './basic_plus_strings.ts';
import {compareBasicPlusStringRelation} from './comparison.ts';
import {BasicRuntimeError, BasicSyntaxError} from './diagnostic.ts';
import {selectedMa2StringSlice} from './intrinsics.ts';
import type {readSelectedMa2Input} from './ma2_statement_input.ts';
import type {Comparison, Expression, Location, NodeOf} from './types.ts';

type InputValue = Extract<Awaited<ReturnType<typeof readSelectedMa2Input>>, {kind: 'value'}>;

function unsupported(message: string, location: Location): never {
  throw new BasicSyntaxError('UNSUPPORTED_MA2_STRING', message, location.start, location.label);
}

const shortStringName = /^[A-Z][0-9]?\$$/;

interface StringExpressionAccess {
  validateArray(reference: NodeOf<'ArrayReference'>, formal?: string): void;
  writeArray(reference: NodeOf<'ArrayReference'>, value: string): void;
  validateNumber(expression: Expression, formal?: string): void;
  markWordLiterals(expressions: readonly Expression[]): void;
  evaluate(expression: Expression): string;
}

type StringStep = Expression | {combine: NodeOf<'BinaryExpression'>};

/** Visit operands before their + operation without recursing through a long chain. */
function* stringSteps(expression: Expression): Generator<StringStep> {
  const pending: StringStep[] = [expression];
  while (pending.length) {
    const node = pending.pop()!;
    if ('combine' in node) yield node;
    else if (node.type === 'BinaryExpression' && node.operator === '+')
      pending.push({combine: node}, node.right, node.left);
    else if (node.type === 'GroupExpression') pending.push(node.expression);
    else yield node;
  }
}

/** Execution-owned bounded strings for the selected source subset. */
export class SelectedMa2StringState {
  readonly #values = new Map<string, string>();

  constructor(private readonly expressions?: StringExpressionAccess) {}

  reset(): void {
    this.#values.clear();
  }

  snapshot(): readonly Readonly<{name: string; value: string}>[] {
    return Object.freeze(Array.from(this.#values, ([name, value]) => Object.freeze({name, value})));
  }

  validateAssignment(statement: NodeOf<'LetStatement'>): void {
    const {target, expression} = statement;
    if (!shortStringName.test(target.name) || (target.type !== 'Variable' && !this.expressions))
      unsupported(
        'Selected string assignment requires a short scalar target or selected array',
        target.location,
      );
    if (target.type === 'ArrayReference') this.expressions!.validateArray(target);
    this.validateOperand(expression);
  }

  /** Validate the whole source before writes, then copy the current string value. */
  assignSource(statement: NodeOf<'LetStatement'>): void {
    this.validateAssignment(statement);
    const value = this.evaluate(statement.expression);
    this.#validate(value, statement.expression.location);
    if (statement.target.type === 'ArrayReference')
      this.expressions!.writeArray(statement.target, value);
    else this.#values.set(statement.target.name, value);
  }

  /** The input boundary reads first; commit only a matching validated result. */
  commitInput(statement: NodeOf<'InputStatement'>, result: InputValue): void {
    if (
      !shortStringName.test(statement.target.name) ||
      result.target !== statement.target.name ||
      typeof result.value !== 'string'
    )
      unsupported('Expected a matching selected string input response', statement.target.location);
    this.#validate(result.value, statement.target.location);
    this.#values.set(statement.target.name, result.value);
  }

  validateOperand(expression: Expression, formal?: string): void {
    this.validateExpressions([expression], formal);
  }

  private validateExpressions(expressions: readonly Expression[], formal?: string): void {
    this.expressions?.markWordLiterals(expressions);
    for (const expression of expressions)
      for (const step of stringSteps(expression))
        if (!('combine' in step)) this.validateTerm(step, formal);
  }

  private validateTerm(expression: Expression, formal?: string): void {
    if (expression.type === 'CallExpression' && this.expressions) {
      const slice = selectedMa2StringSlice(expression.name);
      if (slice) {
        if (expression.arguments.length !== slice.arity)
          unsupported(`${slice.name} requires ${slice.arity} arguments`, expression.nameLocation);
        const [source, ...indices] = expression.arguments;
        for (const step of stringSteps(source))
          if (!('combine' in step)) this.validateAtom(step, formal);
        for (const index of indices) this.expressions.validateNumber(index, formal);
        return;
      }
    }
    this.validateAtom(expression, formal);
  }

  private validateAtom(expression: Expression, formal?: string): void {
    if (this.expressions && expression.type === 'CallExpression' && expression.name === 'CHR$') {
      if (expression.arguments.length !== 1)
        unsupported('CHR$ requires one argument', expression.nameLocation);
      this.expressions.validateNumber(expression.arguments[0], formal);
      return;
    }
    if (expression.type === 'StringLiteral') {
      this.#validate(expression.value, expression.location);
      return;
    }
    if (
      expression.type === 'ArrayReference' &&
      shortStringName.test(expression.name) &&
      this.expressions
    ) {
      this.expressions.validateArray(expression, formal);
      return;
    }
    if (expression.type !== 'Variable' || !shortStringName.test(expression.name))
      unsupported('Expected a selected short string scalar or literal', expression.location);
  }

  resolve(expression: Expression): string {
    this.validateOperand(expression);
    return this.evaluate(expression);
  }

  private evaluate(expression: Expression): string {
    if (this.expressions) return this.expressions.evaluate(expression);
    return this.joinTerms(expression);
  }

  private joinTerms(expression: Expression): string {
    const chunks: string[] = [];
    const lengths: number[] = [];
    for (const step of stringSteps(expression)) {
      if ('combine' in step) {
        const length = lengths.pop()! + lengths.pop()!;
        if (length > BASIC_PLUS_STRING_LIMIT) {
          const {location} = step.combine;
          throw new BasicRuntimeError(
            'MA2_STRING_LIMIT',
            'Selected MA2 concatenation exceeds the byte-string limit',
            location.start,
            location.label,
          );
        }
        lengths.push(length);
      } else {
        // The fallback validator admits only string literals and scalar names.
        const value =
          step.type === 'StringLiteral'
            ? step.value
            : this.readScalar((step as NodeOf<'Variable'>).name);
        chunks.push(value);
        lengths.push(value.length);
      }
    }
    return chunks.join('');
  }

  readScalar(name: string): string {
    // BASIC-PLUS §§2.5.2/3.6.2/5.1.2 read an unassigned string as empty.
    // Keep the default implicit so a read does not become a stored assignment.
    return this.#values.get(name) ?? '';
  }

  validateReplay(condition: Comparison): void {
    if (condition.operator !== '=' && condition.operator !== '<>')
      unsupported('Selected string comparison requires = or <>', condition.location);
    this.validateExpressions([condition.left, condition.right]);
  }

  compareReplay(condition: Comparison): boolean {
    this.validateReplay(condition);
    const left = this.evaluate(condition.left);
    const right = this.evaluate(condition.right);
    // Equality and inequality accept the complete selected byte domain.
    const result = compareBasicPlusStringRelation(left, condition.operator, right);
    if (result.kind !== 'value') unsupported(result.reason, condition.location);
    return result.value;
  }

  #validate(value: string, location: Location): void {
    const result = basicPlusStringLength(value);
    if (result.kind !== 'value') unsupported(result.reason, location);
  }
}
