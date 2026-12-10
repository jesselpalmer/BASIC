import {BasicSyntaxError} from './diagnostic.ts';
import type {Condition, ParsedLine, SimpleStatement, NodeOf, Location} from './types.ts';

export const maxLineStatements = 4096;
export const maxConditionalDepth = 128;

export function inlineBodyAllowed(statement: SimpleStatement): boolean {
  return !['DimStatement', 'DataStatement', 'ForStatement', 'NextStatement'].includes(
    statement.type,
  );
}

// A sequence contains ordinary statements, including structured inline IF.
// Keep this list exhaustive when
// the public pre-1.0 statement union grows; malformed constructed trees fail.
const simpleKinds: Record<SimpleStatement['type'], true> = {
  DimStatement: true,
  DefStatement: true,
  DefBlockStatement: true,
  FnEndStatement: true,
  LetStatement: true,
  InputStatement: true,
  InputTargetsStatement: true,
  InputLineStatement: true,
  IfStatement: true,
  InlineIfStatement: true,
  GotoStatement: true,
  GosubStatement: true,
  ChainStatement: true,
  OnStatement: true,
  OnErrorStatement: true,
  ResumeStatement: true,
  ReturnStatement: true,
  DataStatement: true,
  ReadStatement: true,
  RestoreStatement: true,
  ChangeStatement: true,
  ForStatement: true,
  NextStatement: true,
  PrintStatement: true,
  PrintUsingStatement: true,
  RemStatement: true,
  WaitStatement: true,
  SleepStatement: true,
  ColorStatement: true,
  PsetStatement: true,
  LineStatement: true,
  CircleStatement: true,
  ClsStatement: true,
  EndStatement: true,
  StopStatement: true,
  RunStatement: true,
  RandomizeStatement: true,
};

interface Ma2LoopGuard {
  readonly type: 'Ma2LoopGuard';
  readonly kind: 'if' | 'unless';
  readonly condition: Condition;
  readonly location: Location;
}

export interface Instruction {
  readonly line: ParsedLine;
  readonly label: number;
  readonly ordinal: number;
  readonly statement: SimpleStatement | Ma2LoopGuard;
  readonly nextLineIndex: number;
  readonly nextIndex: number;
  readonly branches: Readonly<{whenTrue: Destination; whenFalse: Destination}> | null;
}

export type Destination =
  | {readonly kind: 'index'; readonly index: number}
  | {readonly kind: 'label'; readonly target: NodeOf<'NumberLiteral'>};

function lineRoots(line: ParsedLine): readonly SimpleStatement[] {
  const sequence = line.statement;
  if (sequence.type !== 'StatementSequence') return [sequence];
  const fail = (code: string, message: string): never => {
    throw new BasicSyntaxError(code, message, sequence.location.start, line.label);
  };
  if (!Array.isArray(sequence.statements) || sequence.statements.length < 2)
    fail('INVALID_SEQUENCE', 'A statement sequence requires at least two statements');
  if (sequence.statements.length > maxLineStatements)
    fail('STATEMENT_LIMIT', `A line permits at most ${maxLineStatements} statements`);
  if (
    !Array.isArray(sequence.separators) ||
    sequence.separators.length !== sequence.statements.length - 1
  )
    fail('INVALID_SEQUENCE', 'A statement sequence requires one separator between statements');
  for (const statement of sequence.statements) {
    if (!statement || !Object.hasOwn(simpleKinds, statement.type))
      fail('INVALID_SEQUENCE', 'A sequence may contain only ordinary statements');
  }
  return sequence.statements;
}

/** Every executable condition/body is visited, including dead branches. */
export function lineStatements(line: ParsedLine): readonly SimpleStatement[] {
  return statementsFromRoots(line, lineRoots(line));
}

function statementsFromRoots(
  line: ParsedLine,
  roots: readonly SimpleStatement[],
): readonly SimpleStatement[] {
  const pending = roots.toReversed().map((statement) => ({statement, depth: 0, body: false}));
  const statements: SimpleStatement[] = [];
  function fail(
    code: string,
    message: string,
    location: Location = line.statement.location,
  ): never {
    throw new BasicSyntaxError(code, message, location.start, line.label);
  }
  while (pending.length) {
    const {statement, depth, body} = pending.pop()!;
    if (!statement || !Object.hasOwn(simpleKinds, statement.type))
      fail(body ? 'INVALID_CONDITIONAL' : 'INVALID_SEQUENCE', 'Expected an ordinary statement');
    if (body && !inlineBodyAllowed(statement))
      fail(
        'UNSUPPORTED_BRANCH',
        'DIM, DATA, FOR and NEXT are unsupported as inline branch bodies',
        statement.location,
      );
    if (statements.length === maxLineStatements)
      fail('STATEMENT_LIMIT', `A line permits at most ${maxLineStatements} statements`);
    statements.push(statement);
    if (
      (statement.type === 'IfStatement' || statement.type === 'InlineIfStatement') &&
      depth >= maxConditionalDepth
    )
      fail(
        'CONDITIONAL_LIMIT',
        `Conditional nesting exceeds ${maxConditionalDepth}`,
        statement.location,
      );
    if (statement.type !== 'InlineIfStatement') continue;
    const branches = [statement.consequent, statement.alternate];
    for (let i = branches.length - 1; i >= 0; i--) {
      const branch = branches[i];
      if (i === 1 && branch === null) continue;
      if (!branch) fail('INVALID_CONDITIONAL', 'Expected a conditional branch', statement.location);
      if (branch.type === 'NumberLiteral') {
        if (
          !Number.isSafeInteger(branch.value) ||
          branch.value < 1 ||
          branch.value > 65535 ||
          typeof branch.raw !== 'string' ||
          !/^\d+$/.test(branch.raw) ||
          Number(branch.raw) !== branch.value
        )
          fail('INVALID_TARGET', 'Expected a literal label from 1 through 65535', branch.location);
      } else pending.push({statement: branch, depth: depth + 1, body: true});
    }
  }
  return statements;
}

/** Positions belong to the prepared snapshot, never to invented BASIC labels. */
export function programInstructions(
  lines: readonly ParsedLine[],
): readonly (Instruction & {readonly statement: SimpleStatement})[];
export function programInstructions(
  lines: readonly ParsedLine[],
  options: {readonly ma2StatementModifiers?: true},
): readonly Instruction[];
export function programInstructions(
  lines: readonly ParsedLine[],
  options: {readonly ma2StatementModifiers?: true} = {},
): readonly Instruction[] {
  const instructions: Instruction[] = [];
  for (const line of lines) {
    const originalRoots = lineRoots(line);
    if (
      line.statement.type === 'StatementSequence' &&
      (Object.hasOwn(line.statement, 'forModifier') ||
        Object.hasOwn(line.statement, 'ifModifier') ||
        Object.hasOwn(line.statement, 'conditionModifier'))
    )
      throw new BasicSyntaxError(
        'UNSUPPORTED_STATEMENT',
        'A sequence cannot have a statement modifier',
        line.statement.location.start,
        line.label,
      );
    for (const statement of statementsFromRoots(line, originalRoots)) {
      if (Object.hasOwn(statement, 'conditionModifier')) {
        if (
          !options.ma2StatementModifiers ||
          statement.type !== 'PrintStatement' ||
          !originalRoots.includes(statement)
        )
          throw new BasicSyntaxError(
            'UNSUPPORTED_STATEMENT',
            'IF and UNLESS PRINT modifiers require a top-level ordinary PRINT in the selected BASIC-PLUS profile',
            statement.location.start,
            line.label,
          );
        const modifier = statement.conditionModifier;
        if (
          (modifier?.kind !== 'if' && modifier?.kind !== 'unless') ||
          (modifier.condition?.type !== 'Comparison' &&
            modifier.condition?.type !== 'Ma2Condition') ||
          !modifier.keywordLocation ||
          !modifier.bodyLocation ||
          (Object.hasOwn(statement, 'forModifier') && !statement.forModifier)
        )
          throw new BasicSyntaxError(
            'INVALID_MODIFIER',
            'Expected a condition after the PRINT IF or UNLESS modifier',
            statement.location.start,
            line.label,
          );
      }
      if (Object.hasOwn(statement, 'ifModifier')) {
        if (
          !options.ma2StatementModifiers ||
          statement.type !== 'LetStatement' ||
          !originalRoots.includes(statement)
        )
          throw new BasicSyntaxError(
            'UNSUPPORTED_STATEMENT',
            'IF modifiers require a top-level assignment in the selected BASIC-PLUS profile',
            statement.location.start,
            line.label,
          );
        if (
          (statement.ifModifier?.type !== 'Comparison' &&
            statement.ifModifier?.type !== 'Ma2Condition') ||
          (Object.hasOwn(statement, 'forModifier') && !statement.forModifier)
        )
          throw new BasicSyntaxError(
            'INVALID_MODIFIER',
            'Expected a condition after the assignment IF modifier',
            statement.location.start,
            line.label,
          );
      }
      if (!Object.hasOwn(statement, 'forModifier')) continue;
      if (
        !options.ma2StatementModifiers ||
        (statement.type !== 'PrintStatement' && statement.type !== 'LetStatement') ||
        !originalRoots.includes(statement)
      )
        throw new BasicSyntaxError(
          'UNSUPPORTED_STATEMENT',
          'FOR modifiers require a top-level PRINT or assignment in the selected BASIC-PLUS profile',
          statement.location.start,
          line.label,
        );
      if (
        !statement.forModifier ||
        statement.forModifier.header?.type !== 'ForStatement' ||
        !statement.forModifier.bodyLocation
      )
        throw new BasicSyntaxError(
          'INVALID_MODIFIER',
          'Expected a FOR modifier header and body location',
          statement.location.start,
          line.label,
        );
      const guard = statement.forModifier.guard;
      if (
        Object.hasOwn(statement.forModifier, 'guard') &&
        ((guard?.kind !== 'if' &&
          (guard?.kind !== 'unless' || statement.type !== 'PrintStatement')) ||
          (guard.condition?.type !== 'Comparison' && guard.condition?.type !== 'Ma2Condition') ||
          !guard.keywordLocation?.start ||
          !guard.condition.location?.end ||
          (statement.type === 'PrintStatement'
            ? Object.hasOwn(statement, 'conditionModifier')
            : Object.hasOwn(statement, 'ifModifier')))
      )
        throw new BasicSyntaxError(
          'INVALID_MODIFIER',
          'Expected one condition after the FOR modifier',
          statement.location.start,
          line.label,
        );
    }
    const guardsByHeader = new Map<SimpleStatement, Ma2LoopGuard>();
    const roots = originalRoots.flatMap((statement): SimpleStatement[] => {
      if (
        (statement.type !== 'PrintStatement' && statement.type !== 'LetStatement') ||
        !Object.hasOwn(statement, 'forModifier') ||
        !statement.forModifier
      )
        return [statement];
      const {forModifier, ...body} = statement;
      if (forModifier.guard) {
        const {kind, condition, keywordLocation} = forModifier.guard;
        guardsByHeader.set(forModifier.header, {
          type: 'Ma2LoopGuard',
          kind,
          condition,
          location: {label: line.label, start: keywordLocation.start, end: condition.location.end},
        });
      }
      return [
        forModifier.header,
        {...body, location: forModifier.bodyLocation},
        {
          type: 'NextStatement',
          variable: forModifier.header.variable,
          location: forModifier.header.variable.location,
        },
      ];
    });
    const statements = statementsFromRoots(line, roots);
    const instructionCount = statements.length + guardsByHeader.size;
    if (instructionCount > maxLineStatements)
      throw new BasicSyntaxError(
        'STATEMENT_LIMIT',
        `A line permits at most ${maxLineStatements} statements`,
        line.statement.location.start,
        line.label,
      );
    const base = instructions.length;
    const nextLineIndex = base + instructionCount;
    const sizes = new Map<SimpleStatement, number>();
    const size = (branch: SimpleStatement | NodeOf<'NumberLiteral'> | null): number =>
      !branch || branch.type === 'NumberLiteral' ? 0 : sizes.get(branch)!;
    for (const statement of statements.toReversed())
      sizes.set(
        statement,
        statement.type === 'InlineIfStatement'
          ? 1 + size(statement.consequent) + size(statement.alternate)
          : 1,
      );
    const pending: {statement: Instruction['statement']; index: number; next: number}[] = [];
    let start = base;
    for (const statement of roots) {
      const guard = guardsByHeader.get(statement);
      if (guard) {
        pending.push({statement: guard, index: start, next: start + 1});
        start++;
      }
      const next = start + sizes.get(statement)!;
      pending.push({statement, index: start, next});
      start = next;
    }
    while (pending.length) {
      const {statement, index, next} = pending.pop()!;
      let branches: Instruction['branches'] = null;
      if (statement.type === 'InlineIfStatement') {
        const thenIndex = index + 1,
          elseIndex = thenIndex + size(statement.consequent);
        const destination = (
          branch: SimpleStatement | NodeOf<'NumberLiteral'> | null,
          position: number,
        ): Destination =>
          Object.freeze(
            branch?.type === 'NumberLiteral'
              ? {kind: 'label', target: branch}
              : {kind: 'index', index: branch ? position : nextLineIndex},
          );
        branches = Object.freeze({
          whenTrue: destination(statement.consequent, thenIndex),
          whenFalse: destination(statement.alternate, elseIndex),
        });
        if (statement.consequent.type !== 'NumberLiteral')
          pending.push({
            statement: statement.consequent,
            index: thenIndex,
            next: statement.alternate === null ? next : nextLineIndex,
          });
        if (statement.alternate && statement.alternate.type !== 'NumberLiteral')
          pending.push({statement: statement.alternate, index: elseIndex, next});
      }
      instructions[index] = Object.freeze({
        line,
        label: line.label,
        ordinal: index - base,
        statement,
        nextLineIndex,
        nextIndex: next,
        branches,
      });
    }
  }
  return Object.freeze(instructions);
}
