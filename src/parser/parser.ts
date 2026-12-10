import type {
  SourceOptions,
  LanguageOptions,
  Dialect,
  ParsedLine,
  Program,
  Token,
  TokenType,
  TokenValues,
  TokenOf,
  Location,
  NodeFields,
  ConditionModifier,
  NodeOf,
  Expression,
  Statement,
  SimpleStatement,
  Comparison,
  Condition,
} from '../core/types.ts';
import {BasicSyntaxError} from '../core/diagnostic.ts';
import {expressionType, isComparisonOperator} from '../core/comparison.ts';
import {
  isSelectedMa2ErrorRegister,
  isSelectedMa2StringNumber,
  nativeIntrinsic,
  selectedMa2StringSlice,
} from '../core/intrinsics.ts';
import {prepareBasicPlusMa2Literal} from '../core/basic_plus_ma2_literal.ts';
import {isEduSystem30Dialect, validateDialect} from '../core/dialect.ts';
import {maxPrintUsingValues} from '../core/print_using.ts';
import {changeOperands} from '../core/change.ts';
import {
  lineStatements,
  maxLineStatements,
  maxConditionalDepth,
  inlineBodyAllowed,
} from '../core/instructions.ts';
import {maxDataListItems} from '../core/data.ts';
import {maxInputTargets, validateInputLineTarget} from '../core/input.ts';
import {maxDispatchTargets} from '../core/dispatch.ts';
import {freezeTree, validateSourceLines} from './program_validation.ts';
import {validateAltairLine, validateAltairDimensions} from './altair_support.ts';
import {
  eduSystem30FunctionName,
  validateEduSystem30Functions,
  validateEduSystem30Line,
} from './edusystem30_support.ts';
import {preflightBasicPlusMa2Candidate} from './ma2_candidate_support.ts';
import {selectedMa2FunctionName} from './lexical_policy.ts';
import {validateMa2BlockDraft} from './ma2_block_functions.ts';

export {validateProgram} from './program_validation.ts';
import {tokenize} from './tokenizer.ts';

type NonMa2Dialect = Exclude<Dialect, 'basic-plus-v4a12-ma2'>;

const maxNesting = 256;
const ma2LogicalLevels: readonly (readonly string[])[] = [['EQV'], ['IMP'], ['OR', 'XOR'], ['AND']];
const selectedMa2FormalName = /^[A-Z]%?$/;

// Selected inline branches cover the statement forms verified in the V4A capture.
const selectedMa2InlineBodies = new Set<SimpleStatement['type']>([
  'LetStatement',
  'PrintStatement',
  'PrintUsingStatement',
  'IfStatement',
  'InlineIfStatement',
  'GotoStatement',
  'GosubStatement',
  'ReturnStatement',
]);

export function parseLine(
  source: string,
  options?: SourceOptions & {dialect?: NonMa2Dialect},
): ParsedLine<Comparison> | null;
export function parseLine(source: string, options?: SourceOptions): ParsedLine | null;
export function parseLine(source: string, options: SourceOptions = {}): ParsedLine | null {
  return parseNumberedLine(source, options);
}

/** An edit can precede its block header. Complete source checks the numbered scope. */
export function parseEditableLine(source: string, options: SourceOptions): ParsedLine | null {
  try {
    const line = parseLine(source, options);
    if (
      line?.dialect === 'basic-plus-v4a12-ma2' &&
      lineStatements(line).some(
        (statement) =>
          statement.type === 'LetStatement' && selectedMa2FunctionName.test(statement.target.name),
      )
    )
      validateMa2BlockDraft(line.statement);
    return line;
  } catch (error) {
    if (
      options.dialect !== 'basic-plus-v4a12-ma2' ||
      !(error instanceof BasicSyntaxError) ||
      error.diagnostic.code !== 'UNSUPPORTED_NUMERIC_LITERAL' ||
      error.diagnostic.message !== 'Unsupported MA2 literal: integer-kind'
    )
      throw error;

    try {
      const draft = parseNumberedLine(source, options, true);
      if (draft) validateMa2BlockDraft(draft.statement);
      return draft;
    } catch (draftError) {
      if (!(draftError instanceof BasicSyntaxError)) throw draftError;
      throw error;
    }
  }
}

function parseNumberedLine(
  source: string,
  options: SourceOptions,
  draft = false,
): ParsedLine | null {
  const dialect = validateDialect(options.dialect);
  const selectedMa2 = dialect === 'basic-plus-v4a12-ma2';
  const parser = new Parser(source, {...options, dialect}, selectedMa2, selectedMa2);
  const lines = parser.parse(selectedMa2 && draft ? () => true : undefined);
  if (lines.length > 1) {
    const extra = lines[1];
    throw new BasicSyntaxError(
      'INVALID_STATEMENT',
      'Expected one numbered statement',
      extra.location.start,
      extra.label,
    );
  }
  if (lines.length === 0) return null;
  if (isEduSystem30Dialect(dialect)) validateEduSystem30Line(lines[0]);
  if (dialect === 'altair-8k-4.0') validateAltairLine(lines[0]);
  return freezeTree(lines[0]);
}

export function parseProgram(
  source: string,
  options?: LanguageOptions & {dialect?: NonMa2Dialect},
): Program<Comparison>;
export function parseProgram(source: string, options?: LanguageOptions): Program;
export function parseProgram(source: string, options: LanguageOptions = {}): Program {
  const dialect = validateDialect(options.dialect);
  if (dialect === 'basic-plus-v4a12-ma2') {
    const candidate = preflightBasicPlusMa2Candidate(source, undefined, dialect);
    return freezeTree({type: 'Program' as const, dialect, source, lines: candidate.lines});
  }
  const lines = new Parser(source, {dialect}).parse();
  if (isEduSystem30Dialect(dialect)) lines.forEach(validateEduSystem30Line);
  if (dialect === 'altair-8k-4.0') lines.forEach(validateAltairLine);
  const program = validateSourceLines(lines, dialect);
  if (dialect === 'altair-8k-4.0') {
    validateAltairDimensions(program.lines);
    return freezeTree({...program, source});
  }
  if (!isEduSystem30Dialect(dialect)) return program;
  validateEduSystem30Functions(program.lines);
  const last = program.lines.at(-1);
  if (last && !lineStatements(last).some(({type}) => type === 'EndStatement'))
    throw new BasicSyntaxError(
      'MISSING_END',
      'EDUSYSTEM-30 requires END on the highest numbered line',
      last.statement.location.start,
      last.label,
    );
  return freezeTree({...program, source});
}

/** Internal numeric grammar conformance only: no Program or execution context. */
export function parseBasicPlusMa2NumericExpression(
  source: string,
  options: Pick<SourceOptions, 'line' | 'offset'> = {},
): Expression {
  const parser = ma2Parser(source, options);
  const expression = parser.expression();
  if (!parser.at('EOF'))
    parser.fail('UNEXPECTED_TOKEN', 'Expected one complete numeric expression');
  return freezeTree(expression);
}

/** Internal complete numeric relation only; no IF statement or Program. */
export function parseBasicPlusMa2NumericComparison(
  source: string,
  options: Pick<SourceOptions, 'line' | 'offset'> = {},
): Comparison {
  const parser = ma2Parser(source, options);
  const comparison = parser.comparison();
  if (!parser.at('EOF'))
    parser.fail('UNEXPECTED_TOKEN', 'Expected one complete numeric comparison');
  return freezeTree(comparison);
}

/** Internal candidate syntax only; no prepared Program or runnable profile. */
export function parseBasicPlusMa2Candidate(
  source: string,
  dialect: Dialect = 'native',
): readonly ParsedLine[] {
  const parser = new Parser(source, {dialect}, true, true);
  const scope = source.includes('%')
    ? ma2BlockBodyScope(ma2BlockBoundaries(parser.tokens))
    : undefined;
  return freezeTree(parser.parse(scope).sort((left, right) => left.label - right.label));
}

type Ma2BlockBoundary = {label: number; opens: boolean};

function atNumberedLineEnd(token?: Token): boolean {
  return token?.type === 'NEWLINE' || token?.type === 'EOF';
}

function ma2BlockBoundaries(tokens: readonly Token[]): Ma2BlockBoundary[] {
  const boundaries: Ma2BlockBoundary[] = [];
  for (const [index, label] of tokens.entries()) {
    if (label.type !== 'LABEL') continue;
    const command = tokens[index + 1];
    if (command.type !== 'KEYWORD') continue;
    if (command.value === 'FNEND' && atNumberedLineEnd(tokens[index + 2]))
      boundaries.push({label: label.value, opens: false});
    if (command.value !== 'DEF') continue;
    // A numbered DEF header ends just after its single parenthesized formal.
    const [name, open, parameter, close, end] = tokens.slice(index + 2, index + 7);
    if (
      name?.type === 'KEYWORD' &&
      selectedMa2FunctionName.test(name.value) &&
      open?.type === 'PUNCTUATION' &&
      open.value === '(' &&
      parameter?.type === 'IDENTIFIER' &&
      selectedMa2FormalName.test(parameter.value) &&
      close?.type === 'PUNCTUATION' &&
      close.value === ')' &&
      atNumberedLineEnd(end)
    )
      boundaries.push({label: label.value, opens: true});
  }
  return boundaries;
}

function ma2BlockBodyScope(boundaries: Ma2BlockBoundary[]) {
  if (boundaries.length === 0) return undefined;
  boundaries.sort((left, right) => left.label - right.label);
  // Source can be entered out of order. The closest earlier label owns the scope.
  return (label: number): boolean => {
    let start = 0;
    let end = boundaries.length;
    while (start < end) {
      const middle = start + Math.floor((end - start) / 2);
      if (boundaries[middle].label < label) start = middle + 1;
      else end = middle;
    }
    return boundaries[start - 1]?.opens ?? false;
  };
}

function ma2Parser(
  source: string,
  {line = 1, offset = 0}: Pick<SourceOptions, 'line' | 'offset'>,
): Parser {
  if (!Number.isSafeInteger(line) || line < 1 || !Number.isSafeInteger(offset) || offset < 0)
    throw new RangeError('Invalid expression source position');
  return new Parser(source, {line, offset}, true);
}

class Parser {
  readonly dialect: Dialect;
  readonly source: string;
  readonly offset: number;
  readonly tokens: Token[];
  index: number;
  lineStart: number;
  label: number | null;
  depth: number;
  conditionalDepth = 0;
  branchDepth = 0;
  lineStatementCount = 0;
  allowWordLiterals = false;
  allowMa2BlockWords = false;
  ma2PowerExpression?: {hasPower: boolean; word?: TokenOf<'RAW_NUMBER'>};
  ma2ConditionScope?: {operators: number};
  constructor(
    source: string,
    {line = 1, offset = 0, dialect}: SourceOptions = {},
    readonly ma2 = false,
    readonly candidate = false,
  ) {
    this.dialect = validateDialect(dialect);
    this.source = source;
    this.offset = offset;
    this.tokens = ma2
      ? tokenize(source, {
          line,
          offset,
          numbered: candidate,
          expression: !candidate,
          lexicalPolicy: candidate ? 'selected-ma2' : 'basic-plus-1972-10',
        })
      : tokenize(source, {
          line,
          offset,
          lexicalPolicy: this.altair
            ? 'altair-8k-4.0'
            : this.eduSystem30
              ? 'edusystem-30'
              : 'native',
        });
    this.index = 0;
    this.lineStart = 0;
    this.label = null;
    this.depth = 0;
  }

  get altair(): boolean {
    return this.dialect === 'altair-8k-4.0';
  }

  get eduSystem30(): boolean {
    return isEduSystem30Dialect(this.dialect);
  }

  peek() {
    return this.tokens[this.index];
  }

  take() {
    return this.tokens[this.index++];
  }

  at(type: TokenType, value?: TokenValues[TokenType]) {
    return this.peek().type === type && (value === undefined || this.peek().value === value);
  }

  atEnd() {
    return atNumberedLineEnd(this.peek());
  }

  atStatementEnd() {
    return this.atEnd() || this.atSeparator() || (this.branchDepth > 0 && this.atElse());
  }

  atSeparator() {
    return this.at('PUNCTUATION', ':') || (this.eduSystem30 && this.at('PUNCTUATION', '\\'));
  }

  atElse() {
    if (this.candidate) return this.at('KEYWORD', 'ELSE');
    const following = this.tokens[this.index + 1];
    return (
      this.at('IDENTIFIER', 'ELSE') &&
      !(following.type === 'OPERATOR' && following.value === '=') &&
      !(following.type === 'PUNCTUATION' && following.value === '(')
    );
  }

  fail(code: string, message: string, token = this.peek()): never {
    throw new BasicSyntaxError(code, message, token.start, this.label);
  }

  expect<K extends TokenType>(
    type: K,
    value: TokenValues[K] | undefined,
    message: string,
  ): TokenOf<K> {
    if (!this.at(type, value)) this.fail('EXPECTED_TOKEN', message);
    return this.take() as TokenOf<K>;
  }

  location(
    first: Token | {location: Location},
    last: Token | {location: Location} = first,
  ): Location {
    return {
      label: this.label,
      start: {...('location' in first ? first.location : first).start},
      end: {...('location' in last ? last.location : last).end},
    };
  }

  node<K extends keyof NodeFields>(
    type: K,
    first: Token | {location: Location},
    last: Token | {location: Location},
    fields: NodeFields[K],
  ): NodeOf<K> {
    return {type, ...fields, location: this.location(first, last)} as NodeOf<K>;
  }

  nested<T>(token: Token, parse: () => T): T {
    if (this.depth >= maxNesting) {
      this.fail('EXPRESSION_TOO_DEEP', `Expression nesting exceeds ${maxNesting}`, token);
    }
    this.depth++;
    try {
      return parse();
    } finally {
      this.depth--;
    }
  }

  parse(allowsMa2BlockWords?: (label: number) => boolean) {
    const lines: ParsedLine[] = [];
    while (!this.at('EOF')) {
      if (this.at('NEWLINE')) {
        this.lineStart = this.take().end.offset - this.offset;
        continue;
      }
      const label = this.expect('LABEL', undefined, 'Expected a line label');
      this.label = label.value;
      this.allowMa2BlockWords = allowsMa2BlockWords?.(label.value) ?? false;
      this.lineStatementCount = 0;
      const statement = this.sequence();
      if (!this.atEnd()) {
        this.fail('UNEXPECTED_TOKEN', `Unexpected token ${JSON.stringify(this.peek().raw)}`);
      }
      const end = this.peek().start.offset - this.offset;
      lines.push(
        this.node('Line', label, statement, {
          dialect: this.dialect,
          label: label.value,
          source: this.source.slice(this.lineStart, end),
          statement,
        }),
      );
    }
    return lines;
  }

  sequence(): Statement {
    const statements: SimpleStatement[] = [this.statement()];
    const separators: Location[] = [];
    while (this.atSeparator()) {
      const separator = this.take();
      if (this.eduSystem30 && separator.value !== '\\')
        this.fail('UNEXPECTED_TOKEN', 'EDUSYSTEM-30 requires \\ between statements', separator);
      if (statements.length === maxLineStatements)
        this.fail(
          'STATEMENT_LIMIT',
          `A line permits at most ${maxLineStatements} statements`,
          separator,
        );
      separators.push(this.location(separator));
      statements.push(this.statement());
    }
    return statements.length === 1
      ? statements[0]
      : this.node('StatementSequence', statements[0], statements.at(-1)!, {statements, separators});
  }

  statement(): SimpleStatement {
    const command = this.peek();
    if (this.atStatementEnd()) {
      this.fail('EXPECTED_STATEMENT', 'Expected a statement after the label');
    }
    if (this.lineStatementCount === maxLineStatements)
      this.fail('STATEMENT_LIMIT', `A line permits at most ${maxLineStatements} statements`);
    this.lineStatementCount++;
    if (command.type === 'IDENTIFIER') {
      const following = this.tokens[this.index + 1];
      // Like GO, DIM remains an ordinary native name outside this statement form.
      if (command.value === 'DIM' && following.type === 'IDENTIFIER') {
        this.take();
        return this.dimension(command);
      }
      if (
        (following.type === 'OPERATOR' && following.value === '=') ||
        (following.type === 'PUNCTUATION' &&
          following.value === '(' &&
          (command.value !== 'ON' || this.parenthesizedAssignment()))
      ) {
        this.take();
        return this.assignment(command, command);
      }
      if (this.eduSystem30 && command.value === 'DEF') {
        this.take();
        return this.functionDefinition(command);
      }
      // Contextual statement forms preserve these existing scalar/array names.
      if (command.value === 'DATA') {
        this.take();
        return this.data(command);
      }
      if (command.value === 'READ') {
        this.take();
        return this.read(command);
      }
      if (command.value === 'CHANGE') {
        this.take();
        return this.change(command);
      }
      if (command.value === 'RESTORE') {
        this.take();
        return this.node('RestoreStatement', command, command, {});
      }
      if (command.value === 'GOSUB') {
        this.take();
        const target = this.jumpTarget();
        return this.node('GosubStatement', command, target, {target});
      }
      if (this.eduSystem30 && command.value === 'CHAIN') {
        this.take();
        const name = this.expect('STRING', undefined, 'Expected a quoted program name after CHAIN');
        const target = this.node('StringLiteral', name, name, {value: name.value, raw: name.raw});
        return this.node('ChainStatement', command, target, {
          target,
          name: name.value.trimEnd().padEnd(6, ' '),
        });
      }
      if (command.value === 'ON') {
        this.take();
        return this.dispatch(command);
      }
      if (command.value === 'RETURN') {
        this.take();
        return this.node('ReturnStatement', command, command, {});
      }
      if (this.eduSystem30 && command.value === 'STOP') {
        this.take();
        return this.node('StopStatement', command, command, {});
      }
      if (this.eduSystem30 && command.value === 'RANDOM') {
        this.take();
        return this.node('RandomizeStatement', command, command, {});
      }
      // GO stays a variable name. Only the statement-position pair GO TO
      // is an alias; splitting arbitrary names would change native programs.
      if (command.value === 'GO' && following.type === 'KEYWORD' && following.value === 'TO') {
        this.take();
        this.take();
        return this.goto(command);
      }
    }
    if (command.type !== 'KEYWORD') {
      this.fail('UNSUPPORTED_STATEMENT', `Unsupported statement ${JSON.stringify(command.raw)}`);
    }
    this.take();
    if (this.candidate && selectedMa2FunctionName.test(command.value))
      return this.assignment(command, command);
    switch (command.value) {
      case 'DEF':
        if (!this.candidate) break;
        return this.functionDefinition(command);
      case 'FNEND':
        this.requireOwnFunctionLine(command, 'FNEND');
        return this.node('FnEndStatement', command, command, {});
      case 'DIM':
        // Native DIM is contextual IDENTIFIER syntax above; the selected
        // historical scanner recognizes it as a statement keyword.
        return this.dimension(command);
      case 'CHANGE':
        return this.change(command);
      case 'DATA':
        return this.data(command);
      case 'READ':
        return this.read(command);
      case 'RESTORE':
        return this.node('RestoreStatement', command, command, {});
      case 'LET': {
        const target = this.peek();
        if (
          this.candidate &&
          target.type === 'KEYWORD' &&
          selectedMa2FunctionName.test(target.value)
        ) {
          this.take();
          return this.assignment(command, target);
        }
        const name = this.expect('IDENTIFIER', undefined, 'Expected a variable name after LET');
        return this.assignment(command, name);
      }
      case 'PRINT':
        return this.isPrintUsing() ? this.printUsing(command) : this.print(command);
      case 'FOR':
        return this.forStatement(command);
      case 'NEXT': {
        const variable = this.loopVariable();
        return this.node('NextStatement', command, variable, {variable});
      }
      case 'GOTO':
        return this.goto(command);
      case 'GOSUB': {
        const target = this.jumpTarget();
        return this.node('GosubStatement', command, target, {target});
      }
      case 'ON': {
        if (!this.candidate) break;
        if (!this.at('KEYWORD', 'ERROR')) return this.dispatch(command);
        this.requireTopLevelErrorControl(command);
        this.take();
        this.expect('KEYWORD', 'GOTO', 'Expected GOTO after ON ERROR');
        const target = this.jumpTarget(0);
        return this.node('OnErrorStatement', command, target, {target});
      }
      case 'RESUME': {
        if (!this.candidate) break;
        this.requireTopLevelErrorControl(command);
        const target = this.atStatementEnd() ? null : this.jumpTarget(0);
        return this.node('ResumeStatement', command, target ?? command, {target});
      }
      case 'RETURN':
        return this.node('ReturnStatement', command, command, {});
      case 'IF': {
        if (this.conditionalDepth === maxConditionalDepth)
          this.fail(
            'CONDITIONAL_LIMIT',
            `Conditional nesting exceeds ${maxConditionalDepth}`,
            command,
          );
        this.conditionalDepth++;
        try {
          const condition = this.condition();
          const transfer = this.peek();
          if (!this.at('KEYWORD', 'THEN') && !this.at('KEYWORD', 'GOTO'))
            this.fail(
              'EXPECTED_TOKEN',
              this.candidate
                ? 'Expected THEN or GOTO after the condition'
                : 'Expected THEN or GOTO after the comparison',
            );
          this.take();
          const consequent =
            transfer.value === 'GOTO' ? this.jumpTarget() : this.conditionalBranch();
          let alternate: NodeFields['InlineIfStatement']['alternate'] = null;
          if (this.atElse()) {
            this.take();
            alternate = this.conditionalBranch();
          }
          if (consequent.type === 'NumberLiteral' && alternate === null)
            return this.node('IfStatement', command, consequent, {condition, target: consequent});
          return this.node('InlineIfStatement', command, alternate ?? consequent, {
            condition,
            consequent,
            alternate,
          });
        } finally {
          this.conditionalDepth--;
        }
      }
      case 'INPUT': {
        if (this.eduSystem30 && this.at('PUNCTUATION', '$')) {
          this.take();
          const name = this.expect(
            'IDENTIFIER',
            undefined,
            'Expected a numeric target after INPUT $',
          );
          const target = this.reference(name);
          return target.type === 'ArrayReference'
            ? this.node('InputTargetsStatement', command, target, {
                prompt: null,
                targets: [target],
                character: true,
              })
            : this.node('InputStatement', command, target, {
                prompt: null,
                target,
                character: true,
              });
        }
        if (this.at('KEYWORD', 'LINE')) {
          this.take();
          const name = this.expect(
            'IDENTIFIER',
            undefined,
            'Expected a string target after INPUT LINE',
          );
          const target = this.reference(name);
          validateInputLineTarget(target, this.location(command));
          return this.node('InputLineStatement', command, target, {target});
        }
        let prompt: NodeOf<'StringLiteral'> | null = null;
        if (this.at('STRING')) {
          const text = this.expect('STRING', undefined, 'Expected a quoted prompt');
          prompt = this.node('StringLiteral', text, text, {value: text.value, raw: text.raw});
          this.expect('PUNCTUATION', ';', 'Expected ; after the INPUT prompt');
        }
        const targets: NodeFields['InputTargetsStatement']['targets'][number][] = [];
        for (;;) {
          if (targets.length === maxInputTargets)
            this.fail('INPUT_LIMIT', `INPUT permits at most ${maxInputTargets} targets`);
          const name = this.expect(
            'IDENTIFIER',
            undefined,
            'Expected a variable or array after INPUT',
          );
          targets.push(this.reference(name));
          if (!this.at('PUNCTUATION', ',')) break;
          this.take();
        }
        const target = targets[0];
        if (targets.length === 1 && target.type === 'Variable')
          return this.node('InputStatement', command, target, {prompt, target});
        return this.node('InputTargetsStatement', command, targets.at(-1)!, {prompt, targets});
      }
      case 'REM': {
        const comment = this.expect('COMMENT', undefined, 'Expected comment');
        return this.node('RemStatement', command, comment, {text: comment.value});
      }
      case 'SLEEP': {
        const seconds = this.expression();
        return this.node('SleepStatement', command, seconds, {seconds});
      }
      case 'WAIT': {
        const duration = this.expression();
        return this.node('WaitStatement', command, duration, {duration});
      }
      case 'COLOR': {
        const color = this.expression();
        return this.node('ColorStatement', command, color, {color});
      }
      case 'PSET': {
        const x = this.expression();
        this.comma();
        const y = this.expression();
        return this.node('PsetStatement', command, y, {x, y});
      }
      case 'LINE': {
        const x1 = this.expression();
        this.comma();
        const y1 = this.expression();
        this.comma();
        const x2 = this.expression();
        this.comma();
        const y2 = this.expression();
        return this.node('LineStatement', command, y2, {x1, y1, x2, y2});
      }
      case 'CIRCLE': {
        const x = this.expression();
        this.comma();
        const y = this.expression();
        this.comma();
        const radius = this.expression();
        return this.node('CircleStatement', command, radius, {x, y, radius});
      }
      case 'CLS':
        return this.node('ClsStatement', command, command, {});
      case 'RUN':
        if (!this.altair) break;
        return this.node('RunStatement', command, command, {});
      case 'RANDOMIZE':
        if (!this.eduSystem30 && !this.candidate) break;
        return this.node('RandomizeStatement', command, command, {});
      case 'STOP':
        if (!this.candidate) break;
        return this.node('StopStatement', command, command, {});
      case 'END':
        return this.node('EndStatement', command, command, {});
      default:
        break;
    }
    this.fail('UNSUPPORTED_STATEMENT', `Unsupported statement ${command.raw}`, command);
  }

  change(command: Token): NodeOf<'ChangeStatement'> {
    const source = this.expect('IDENTIFIER', undefined, 'Expected a bare source name after CHANGE');
    this.expect('KEYWORD', 'TO', 'Expected TO between CHANGE operands');
    const target = this.expect('IDENTIFIER', undefined, 'Expected a bare target name after TO');
    const statement = this.node('ChangeStatement', command, target, {
      source: this.node('Variable', source, source, {name: source.value}),
      target: this.node('Variable', target, target, {name: target.value}),
    });
    changeOperands(statement);
    return statement;
  }

  comma(): void {
    this.expect('PUNCTUATION', ',', 'Expected , between graphics arguments');
  }

  conditionalBranch(): NodeFields['InlineIfStatement']['consequent'] {
    if (this.at('NUMBER') || (this.candidate && this.at('RAW_NUMBER'))) return this.jumpTarget();
    const first = this.peek();
    this.branchDepth++;
    try {
      const statement = this.statement();
      if (this.candidate && !selectedMa2InlineBodies.has(statement.type))
        this.fail('UNSUPPORTED_BRANCH', 'Unsupported selected MA2 inline branch body', first);
      if (!inlineBodyAllowed(statement))
        this.fail(
          'UNSUPPORTED_BRANCH',
          'DIM, DATA, FOR and NEXT are unsupported as inline branch bodies',
          this.tokens[this.index - 1],
        );
      return statement;
    } finally {
      this.branchDepth--;
    }
  }

  assignment(
    command: Token,
    name: TokenOf<'IDENTIFIER'> | TokenOf<'KEYWORD'>,
  ): NodeOf<'LetStatement'> {
    const target =
      name.type === 'IDENTIFIER'
        ? this.reference(name)
        : this.node('Variable', name, name, {name: name.value});
    this.expect('OPERATOR', '=', 'Expected = after the variable name');
    const expression = this.wordOperands(
      this.candidate &&
        target.type === 'Variable' &&
        (target.name.endsWith('%') ||
          name.type === 'KEYWORD' ||
          (this.allowMa2BlockWords && !target.name.endsWith('$'))),
      () => this.expression(),
    );
    const {guard, forModifier} = this.statementModifiers(command, expression, 'assignment');
    const ifModifier = guard?.condition;
    return this.node(
      'LetStatement',
      command,
      forModifier?.guard?.condition ?? forModifier?.header ?? ifModifier ?? expression,
      {
        target,
        expression,
        ...(forModifier ? {forModifier} : {}),
        ...(ifModifier ? {ifModifier} : {}),
      },
    );
  }

  data(command: Token): NodeOf<'DataStatement'> {
    const items: (NodeOf<'NumberLiteral'> | NodeOf<'StringLiteral'>)[] = [];
    for (;;) {
      if (items.length === maxDataListItems)
        this.fail('DATA_LIMIT', `DATA permits at most ${maxDataListItems} items`);
      const first = this.peek();
      if (first.type === 'STRING') {
        this.take();
        items.push(this.node('StringLiteral', first, first, {value: first.value, raw: first.raw}));
      } else {
        let sign = '';
        if (this.at('OPERATOR', '+') || this.at('OPERATOR', '-')) sign = this.take().raw;
        const number = this.expect(
          'NUMBER',
          undefined,
          'Expected a numeric or quoted DATA literal',
        );
        items.push(
          this.node('NumberLiteral', first, number, {
            value: sign === '-' ? -number.value : number.value,
            raw: this.source.slice(
              first.start.offset - this.offset,
              number.end.offset - this.offset,
            ),
          }),
        );
      }
      if (!this.at('PUNCTUATION', ',')) break;
      this.take();
    }
    if (!this.atEnd() && !(this.eduSystem30 && this.at('PUNCTUATION', '\\')))
      this.fail(
        'INVALID_DATA',
        'DATA must be the last statement on its line and contain only literals',
      );
    return this.node('DataStatement', command, items.at(-1)!, {items});
  }

  read(command: Token): NodeOf<'ReadStatement'> {
    const targets: NodeFields['ReadStatement']['targets'][number][] = [];
    for (;;) {
      if (targets.length === maxDataListItems)
        this.fail('DATA_LIMIT', `READ permits at most ${maxDataListItems} targets`);
      const name = this.expect('IDENTIFIER', undefined, 'Expected a variable or array after READ');
      targets.push(this.reference(name));
      if (!this.at('PUNCTUATION', ',')) break;
      this.take();
    }
    return this.node('ReadStatement', command, targets.at(-1)!, {targets});
  }

  dimension(command: Token): NodeOf<'DimStatement'> {
    const declarations: NodeOf<'ArrayDeclaration'>[] = [];
    for (;;) {
      const name = this.expect('IDENTIFIER', undefined, 'Expected an array name after DIM');
      this.arrayOpener(name);
      const bounds: NodeOf<'NumberLiteral'>[] = [];
      for (;;) {
        const bound = this.peek();
        if (
          (bound.type !== 'NUMBER' && !(this.candidate && bound.type === 'RAW_NUMBER')) ||
          !/^\d+$/.test(bound.raw) ||
          !Number.isSafeInteger(Number(bound.raw))
        ) {
          this.fail(
            'INVALID_DIMENSION',
            'Expected a nonnegative safe integer literal bound',
            bound,
          );
        }
        this.take();
        bounds.push(
          this.node('NumberLiteral', bound, bound, {value: Number(bound.raw), raw: bound.raw}),
        );
        if (!this.at('PUNCTUATION', ',')) break;
        if (bounds.length === 2)
          this.fail('ARRAY_RANK_MISMATCH', 'Arrays support one or two dimensions');
        this.take();
      }
      const close = this.expect('PUNCTUATION', ')', 'Expected closing ) after array bounds');
      declarations.push(
        this.node('ArrayDeclaration', name, close, {
          name: name.value,
          nameLocation: this.location(name),
          bounds,
        }),
      );
      if (!this.at('PUNCTUATION', ',')) break;
      this.take();
    }
    return this.node('DimStatement', command, declarations[declarations.length - 1], {
      declarations,
    });
  }

  arrayOpener(name: TokenOf<'IDENTIFIER'>): TokenOf<'PUNCTUATION'> {
    const open = this.expect('PUNCTUATION', '(', 'Expected ( after the array name');
    if (this.candidate && open.start.line !== name.end.line)
      this.fail('UNEXPECTED_TOKEN', 'Expected ( on the array name row', open);
    return open;
  }

  reference(name: TokenOf<'IDENTIFIER'>): NodeOf<'Variable'> | NodeOf<'ArrayReference'> {
    if (!this.at('PUNCTUATION', '(')) return this.node('Variable', name, name, {name: name.value});
    const open = this.arrayOpener(name);
    return this.nested(open, () => {
      const indices: Expression[] = [this.ordinaryOperand()];
      if (this.at('PUNCTUATION', ',')) {
        this.take();
        indices.push(this.ordinaryOperand());
      }
      const close = this.expect('PUNCTUATION', ')', 'Expected closing ) after array indices');
      return this.node('ArrayReference', name, close, {
        name: name.value,
        nameLocation: this.location(name),
        indices,
      });
    });
  }

  goto(command: Token): NodeOf<'GotoStatement'> {
    const target = this.jumpTarget();
    return this.node('GotoStatement', command, target, {target});
  }

  dispatch(command: Token): NodeOf<'OnStatement'> {
    const selector = this.expression();
    const transfer = this.peek();
    if (!this.at('KEYWORD', 'GOTO') && !this.at(this.candidate ? 'KEYWORD' : 'IDENTIFIER', 'GOSUB'))
      this.fail('EXPECTED_TOKEN', 'Expected GOTO or GOSUB after the ON selector');
    this.take();
    const targets: NodeOf<'NumberLiteral'>[] = [];
    for (;;) {
      if (targets.length === maxDispatchTargets)
        this.fail('DISPATCH_LIMIT', `ON permits at most ${maxDispatchTargets} targets`);
      targets.push(this.jumpTarget());
      if (!this.at('PUNCTUATION', ',')) break;
      this.take();
    }
    return this.node('OnStatement', command, targets.at(-1)!, {
      selector,
      transfer: transfer.value === 'GOTO' ? 'goto' : 'gosub',
      targets,
    });
  }

  parenthesizedAssignment(): boolean {
    // ON (expression) GOTO is a grouped selector, whereas ON(indices)=...
    // remains an existing array assignment. Scan only to the matching close.
    let depth = 0;
    for (let i = this.index + 1; ; i++) {
      const token = this.tokens[i];
      if (token.type === 'NEWLINE' || token.type === 'EOF') return false;
      if (token.type !== 'PUNCTUATION') continue;
      if (token.value === '(') depth++;
      if (token.value === ')' && --depth === 0) {
        const following = this.tokens[i + 1];
        return following.type === 'OPERATOR' && following.value === '=';
      }
    }
  }

  /** Selected PRINT control. TAB remains an ordinary native array name. */
  printTab(): NodeOf<'CallExpression'> {
    const name = this.expect('KEYWORD', 'TAB', 'Expected TAB');
    const open = this.expect('PUNCTUATION', '(', 'Expected ( after TAB');
    return this.nested(open, () => {
      const argument = this.expression();
      const close = this.expect('PUNCTUATION', ')', 'TAB requires one argument');
      return this.node('CallExpression', name, close, {
        name: 'TAB',
        nameLocation: this.location(name),
        arguments: [argument],
      });
    });
  }

  print(command: Token) {
    const items: Expression[] = [];
    const separators: Location[] = [];
    const candidateSeparators: ('comma' | 'semicolon' | null)[] = [];
    const candidateCommaSkips: number[] = [];
    const eduSystem30Commas = [0];
    let trailingSemicolon = false;
    let last: Token | Expression = command;
    const takeEduSystem30Commas = () => {
      while (this.at('PUNCTUATION', ',')) {
        const comma = this.take();
        separators.push(this.location(comma));
        eduSystem30Commas[items.length]++;
        last = comma;
      }
    };
    if (this.eduSystem30) takeEduSystem30Commas();
    const atPrintEnd = () =>
      this.atStatementEnd() ||
      (this.candidate && this.at('KEYWORD', 'FOR')) ||
      this.atConditionModifier('print');
    if (!atPrintEnd()) {
      let adjacent = false;
      for (;;) {
        const first = this.peek();
        last =
          (this.candidate || this.altair || this.eduSystem30) &&
          this.at('KEYWORD', 'TAB') &&
          this.tokens[this.index + 1]?.type === 'PUNCTUATION' &&
          this.tokens[this.index + 1]?.value === '('
            ? this.printTab()
            : this.expression();
        if (
          adjacent &&
          expressionType(items[items.length - 1], this.candidate) !== 'string' &&
          expressionType(last, this.candidate) !== 'string'
        ) {
          this.fail('UNEXPECTED_TOKEN', `Unexpected token ${JSON.stringify(first.raw)}`, first);
        }
        items.push(last);
        if (this.eduSystem30) {
          eduSystem30Commas.push(0);
          if (this.at('PUNCTUATION', ',')) {
            takeEduSystem30Commas();
            if (atPrintEnd()) break;
            adjacent = false;
            continue;
          }
        }
        if (this.candidate) {
          candidateSeparators.push(null);
          candidateCommaSkips.push(0);
        }
        if (this.branchDepth > 0 && this.atElse()) break;
        if (!this.at('PUNCTUATION', ';') && !(this.candidate && this.at('PUNCTUATION', ','))) {
          const next = this.peek();
          // Operators still belong to the current expression; only a new
          // unsigned primary can start another top-level PRINT item.
          if (
            next.type !== 'NUMBER' &&
            !(this.candidate && next.type === 'RAW_NUMBER') &&
            next.type !== 'STRING' &&
            next.type !== 'IDENTIFIER' &&
            !(
              next.type === 'KEYWORD' &&
              (nativeIntrinsic(next.value) !== null ||
                (this.candidate &&
                  (next.value === 'SGN' ||
                    next.value === 'SQR' ||
                    next.value === 'CHR$' ||
                    isSelectedMa2StringNumber(next.value) ||
                    isSelectedMa2ErrorRegister(next.value) ||
                    selectedMa2FunctionName.test(next.value) ||
                    selectedMa2StringSlice(next.value) !== undefined)) ||
                (this.eduSystem30 && ['SQR', 'EXP', 'LOG', 'SGN', 'CHR$'].includes(next.value)))
            ) &&
            !this.at('PUNCTUATION', '(')
          )
            break;
          adjacent = true;
          continue;
        }
        adjacent = false;
        const separator = this.take();
        last = separator;
        separators.push(this.location(separator));
        if (this.candidate)
          candidateSeparators[candidateSeparators.length - 1] =
            separator.value === ',' ? 'comma' : 'semicolon';
        if (this.candidate && separator.value === ',') {
          while (this.at('PUNCTUATION', ',')) {
            const extra = this.take();
            separators.push(this.location(extra));
            candidateCommaSkips[candidateCommaSkips.length - 1]++;
            last = extra;
          }
          // The manual's skipped-zone example has an item after the run;
          // a final run of multiple commas has no settled source contract.
          if (candidateCommaSkips[candidateCommaSkips.length - 1] > 0 && atPrintEnd())
            this.fail('UNEXPECTED_TOKEN', 'Expected a PRINT item after consecutive commas');
        }
        if (atPrintEnd()) {
          trailingSemicolon = separator.value === ';';
          break;
        }
      }
    }
    const {guard: conditionModifier, forModifier} = this.statementModifiers(command, last, 'print');
    return this.node(
      'PrintStatement',
      command,
      forModifier?.guard?.condition ?? forModifier?.header ?? conditionModifier?.condition ?? last,
      {
        items,
        ...(forModifier ? {forModifier} : {}),
        ...(conditionModifier ? {conditionModifier} : {}),
        separators,
        trailingSemicolon,
        ...(eduSystem30Commas.some((count) => count > 0) ? {eduSystem30Commas} : {}),
        ...(this.candidate ? {candidateSeparators} : {}),
        ...(candidateCommaSkips.some((count) => count > 0) ? {candidateCommaSkips} : {}),
      },
    );
  }

  isPrintUsing(): boolean {
    if (!this.at('IDENTIFIER', 'USING')) return false;
    // The selected scanner recognizes USING as a contextual word after PRINT.
    if (this.candidate) return true;
    let depth = 0;
    // Tokens always end in EOF. Only a top-level comma distinguishes this new
    // syntax from ordinary PRINT, including USING arrays and adjacent items.
    for (let index = this.index + 1; ; index++) {
      const token = this.tokens[index];
      if (
        token.type === 'NEWLINE' ||
        token.type === 'EOF' ||
        (token.type === 'PUNCTUATION' && token.value === ':') ||
        (this.branchDepth > 0 &&
          depth === 0 &&
          token.type === 'IDENTIFIER' &&
          token.value === 'ELSE')
      )
        return false;
      if (token.type !== 'PUNCTUATION') continue;
      if (token.value === '(') depth++;
      else if (token.value === ')') {
        if (depth === 0) return false;
        depth--;
      } else if (token.value === ',' && depth === 0) return true;
    }
  }

  printUsing(command: Token): NodeOf<'PrintUsingStatement'> {
    this.take(); // Contextual USING stays an ordinary native name elsewhere.
    const format = this.expression();
    const separator = this.expect('PUNCTUATION', ',', 'Expected , after the PRINT USING template');
    const separators = [this.location(separator)];
    const items: Expression[] = [];
    let last: Token | Expression;
    let trailingSemicolon = false;
    for (;;) {
      const first = this.peek();
      last = this.expression();
      items.push(last);
      if (items.length > maxPrintUsingValues) {
        this.fail(
          'FORMAT_LIMIT',
          `PRINT USING permits at most ${maxPrintUsingValues} values`,
          first,
        );
      }
      if (!this.at('PUNCTUATION', ',')) break;
      separators.push(this.location(this.take()));
    }
    if (this.at('PUNCTUATION', ';')) {
      last = this.take();
      separators.push(this.location(last));
      trailingSemicolon = true;
    }
    return this.node('PrintUsingStatement', command, last, {
      format,
      items,
      separators,
      trailingSemicolon,
    });
  }

  requireTopLevelErrorControl(command: Token) {
    if (this.branchDepth > 0)
      this.fail('UNSUPPORTED_BRANCH', 'ON ERROR and RESUME require a top-level statement', command);
  }

  jumpTarget(minimum = 1): NodeOf<'NumberLiteral'> {
    const token = this.peek();
    if (
      (token.type !== 'NUMBER' && !(this.candidate && token.type === 'RAW_NUMBER')) ||
      !/^\d+$/.test(token.raw) ||
      Number(token.raw) < minimum ||
      Number(token.raw) > (this.candidate ? 32767 : 65535)
    ) {
      this.fail(
        'INVALID_TARGET',
        `Expected a literal line label from ${minimum} through ${this.candidate ? 32767 : 65535}`,
        token,
      );
    }
    this.take();
    return this.node('NumberLiteral', token, token, {value: Number(token.raw), raw: token.raw});
  }

  atConditionModifier(body: 'assignment' | 'print'): boolean {
    return (
      this.candidate &&
      (this.at('KEYWORD', 'IF') || (body === 'print' && this.at('KEYWORD', 'UNLESS')))
    );
  }

  conditionModifier(body: 'assignment' | 'print'): ConditionModifier<Condition> {
    if (this.conditionalDepth > 0)
      this.fail(
        'UNSUPPORTED_BRANCH',
        body === 'assignment'
          ? 'Assignment IF modifiers require a top-level statement'
          : 'PRINT IF and UNLESS require a top-level statement',
      );
    const keyword = this.take();
    return {
      kind: keyword.value === 'IF' ? 'if' : 'unless',
      condition: this.condition(),
      keywordLocation: this.location(keyword),
    };
  }

  statementModifiers(first: Token, last: Token | Expression, body: 'assignment' | 'print') {
    const guard = this.atConditionModifier(body)
      ? {...this.conditionModifier(body), bodyLocation: this.location(first, last)}
      : undefined;
    if (!this.candidate || !this.at('KEYWORD', 'FOR')) return {guard};
    if (this.branchDepth > 0)
      this.fail('UNSUPPORTED_BRANCH', 'FOR modifiers require a top-level statement');
    const header = this.forStatement(this.take());
    const outerGuard =
      !guard && this.atConditionModifier(body) ? this.conditionModifier(body) : null;
    return {
      guard,
      forModifier: {
        header,
        bodyLocation: this.location(first, guard?.condition ?? last),
        ...(outerGuard ? {guard: outerGuard} : {}),
      },
    };
  }

  forStatement(command: Token): NodeOf<'ForStatement'> {
    const variable = this.loopVariable();
    this.expect('OPERATOR', '=', 'Expected = after the loop variable');
    const start = this.expression();
    this.expect('KEYWORD', 'TO', 'Expected TO after the loop start');
    const end = this.expression();
    let step: Expression | null = null;
    if (this.at('KEYWORD', 'STEP')) {
      this.take();
      step = this.expression();
    }
    return this.node('ForStatement', command, step ?? end, {variable, start, end, step});
  }

  loopVariable(): NodeOf<'Variable'> {
    const name = this.expect('IDENTIFIER', undefined, 'Expected a numeric loop variable');
    if (name.value.endsWith('$'))
      this.fail('TYPE_MISMATCH', 'Loop variables must be numeric', name);
    if (this.candidate && name.value.endsWith('%'))
      this.fail('UNSUPPORTED_MA2_LOOP', 'Selected MA2 loops require a floating scalar', name);
    return this.node('Variable', name, name, {name: name.value});
  }

  functionDefinition(command: Token): NodeOf<'DefStatement'> | NodeOf<'DefBlockStatement'> {
    const name = this.expect(
      this.candidate ? 'KEYWORD' : 'IDENTIFIER',
      undefined,
      'Expected a function name after DEF',
    );
    if (this.candidate && !selectedMa2FunctionName.test(name.value))
      this.fail(
        'UNSUPPORTED_MA2_FUNCTION',
        'Selected MA2 DEF requires FNA through FNZ, optionally suffixed with %',
        name,
      );
    this.expect('PUNCTUATION', '(', 'Expected ( after the function name');
    const parameter = this.functionParameter();
    const close = this.expect('PUNCTUATION', ')', 'Expected ) after the function parameter');
    if (this.candidate && this.atEnd()) {
      this.requireOwnFunctionLine(command, 'DEF');
      return this.node('DefBlockStatement', command, close, {name: name.value, parameter});
    }
    this.expect('OPERATOR', '=', 'Expected = before the function body');
    const expression = this.wordOperands(this.candidate, () => this.expression());
    if (this.candidate) this.requireOwnFunctionLine(command, 'DEF');
    return this.node('DefStatement', command, expression, {
      name: name.value,
      parameter,
      expression,
    });
  }

  requireOwnFunctionLine(command: Token, verb: 'DEF' | 'FNEND'): void {
    if (this.lineStatementCount !== 1 || !this.atEnd())
      this.fail('UNSUPPORTED_MA2_FUNCTION', `Selected MA2 ${verb} requires its own line`, command);
  }

  functionParameter(): NodeOf<'Variable'> {
    if (!this.candidate) return this.loopVariable();
    const parameter = this.expect('IDENTIFIER', undefined, 'Expected a numeric function parameter');
    if (!selectedMa2FormalName.test(parameter.value))
      this.fail(
        'UNSUPPORTED_MA2_FUNCTION',
        'Selected MA2 DEF requires a one-letter numeric parameter, optionally suffixed with %',
        parameter,
      );
    return this.node('Variable', parameter, parameter, {name: parameter.value});
  }

  wordOperands<T>(allowWords: boolean, parse: () => T): T {
    if (!allowWords || this.allowWordLiterals) return parse();
    this.allowWordLiterals = true;
    try {
      return parse();
    } finally {
      this.allowWordLiterals = false;
    }
  }

  comparison(): Comparison {
    const left = this.expression();
    const operator = this.peek();
    if (operator.type !== 'OPERATOR' || !isComparisonOperator(operator.value)) {
      this.fail('EXPECTED_COMPARISON', 'Expected one comparison operator', operator);
    }
    this.take();
    const right = this.expression();
    return this.node('Comparison', left, right, {
      left,
      right,
      operator: operator.value,
      operatorLocation: this.location(operator),
    });
  }

  condition(): Condition {
    if (!this.candidate) return this.comparison();
    const scope = (this.ma2ConditionScope = {operators: 0});
    try {
      const expression = this.wordOperands(true, () => this.ma2LogicalExpression(scope));
      if (
        scope.operators === 1 &&
        expression.type === 'BinaryExpression' &&
        isComparisonOperator(expression.operator)
      ) {
        const {left, right, operatorLocation} = expression;
        return this.node('Comparison', left, right, {
          left,
          right,
          operator: expression.operator,
          operatorLocation,
        });
      }
      return this.node('Ma2Condition', expression, expression, {expression});
    } finally {
      this.ma2ConditionScope = undefined;
    }
  }

  ma2LogicalExpression(scope: {operators: number}, level = 0): Expression {
    const operators = ma2LogicalLevels[level];
    if (operators) return this.binary(() => this.ma2LogicalExpression(scope, level + 1), operators);
    if (this.at('OPERATOR', 'NOT')) {
      const operator = this.take();
      const argument = this.nested(operator, () => this.ma2Relation(scope));
      scope.operators++;
      return this.node('UnaryExpression', operator, argument, {
        operator: 'NOT',
        operatorLocation: this.location(operator),
        argument,
      });
    }
    return this.ma2Relation(scope);
  }

  ma2Relation(scope: {operators: number}): Expression {
    const left = this.expression();
    const operator = this.peek();
    if (operator.type !== 'OPERATOR' || !isComparisonOperator(operator.value)) return left;
    this.take();
    const right = this.expression();
    scope.operators++;
    return this.node('BinaryExpression', left, right, {
      left,
      right,
      operator: operator.value,
      operatorLocation: this.location(operator),
    });
  }

  ordinaryOperand(): Expression {
    const scope = this.ma2ConditionScope;
    if (!scope) return this.expression();
    // Arguments and subscripts keep the enclosing word-literal mode but their
    // own parentheses only group ordinary expressions.
    this.ma2ConditionScope = undefined;
    try {
      return this.expression();
    } finally {
      this.ma2ConditionScope = scope;
    }
  }

  expression(): Expression {
    if (!this.candidate || this.allowWordLiterals || this.ma2PowerExpression)
      return this.binary(() => this.term(), ['+', '-']);

    // Preserve the older word-literal gate unless this expression uses power.
    // Its groups, subexpressions and arguments share the same source expression.
    this.ma2PowerExpression = {hasPower: false};
    try {
      const expression = this.binary(() => this.term(), ['+', '-']);
      const {word, hasPower} = this.ma2PowerExpression;
      if (word && !hasPower)
        this.fail('UNSUPPORTED_NUMERIC_LITERAL', 'Unsupported MA2 literal: integer-kind', word);
      return expression;
    } finally {
      this.ma2PowerExpression = undefined;
    }
  }

  term(): Expression {
    return this.binary(() => this.unary(), ['*', '/']);
  }

  binary(operand: () => Expression, operators: readonly string[]): Expression {
    let left = operand();
    while (this.at('OPERATOR') && operators.includes(String(this.peek().value))) {
      const operator = this.take();
      const right = operand();
      if (this.ma2ConditionScope && ma2LogicalLevels.includes(operators))
        this.ma2ConditionScope.operators++;
      left = this.node('BinaryExpression', left, right, {
        operator: operator.value as string,
        operatorLocation: this.location(operator),
        left,
        right,
      });
    }
    return left;
  }

  unary(): Expression {
    if (this.at('OPERATOR', '+') || this.at('OPERATOR', '-')) {
      const operator = this.take();
      const argument = this.nested(operator, () => this.unary());
      return this.node('UnaryExpression', operator, argument, {
        operator: operator.value as string,
        operatorLocation: this.location(operator),
        argument,
      });
    }
    return this.power();
  }

  power(): Expression {
    let left = this.primary();
    if (this.candidate) {
      const first = this.peek();
      const following = this.tokens[this.index + 1];
      const doubleStar =
        this.at('OPERATOR', '*') &&
        following?.type === 'OPERATOR' &&
        following.value === '*' &&
        following.start.line === first.start.line;
      if (!doubleStar && !this.at('OPERATOR', '^')) return left;

      this.take();
      const last = doubleStar ? this.take() : first;
      if (this.ma2PowerExpression) this.ma2PowerExpression.hasPower = true;
      // Archived MA2 powers associate right, with a sign on the whole RHS power.
      const right = this.nested(first, () => this.unary());
      return this.node('BinaryExpression', left, right, {
        operator: '^',
        operatorLocation: this.location(first, last),
        left,
        right,
      });
    }

    // Other admitted profiles associate left; a sign after ^ applies only to
    // its operand. Recursing through unary() here would make 2^-2^2 group wrong.
    while (this.at('OPERATOR', '^')) {
      if (this.ma2)
        this.fail('UNSUPPORTED_OPERATOR', 'MA2 expression conformance does not support power');
      const operator = this.take();
      const right = this.powerOperand();
      left = this.node('BinaryExpression', left, right, {
        operator: '^',
        operatorLocation: this.location(operator),
        left,
        right,
      });
    }
    return left;
  }

  powerOperand(): Expression {
    if (this.at('OPERATOR', '+') || this.at('OPERATOR', '-')) {
      const operator = this.take();
      const argument = this.nested(operator, () => this.powerOperand());
      return this.node('UnaryExpression', operator, argument, {
        operator: operator.value as string,
        operatorLocation: this.location(operator),
        argument,
      });
    }
    return this.primary();
  }

  primary(): Expression {
    const token = this.peek();
    if (token.type === 'RAW_NUMBER') {
      this.take();
      // V4A omits fractional scaling when ELSE directly follows on the same row.
      const omitFractionalScale =
        this.candidate &&
        this.branchDepth > 0 &&
        this.atElse() &&
        token.end.line === this.peek().start.line &&
        token.raw.includes('.') &&
        !token.raw.includes('E');
      const powerScope =
        !this.allowWordLiterals && token.raw.endsWith('%') ? this.ma2PowerExpression : undefined;
      if (powerScope) powerScope.word ??= token;
      const result = prepareBasicPlusMa2Literal(
        token,
        this.allowWordLiterals || powerScope !== undefined,
        omitFractionalScale,
      );
      if (result.kind === 'unsupported')
        this.fail(
          'UNSUPPORTED_NUMERIC_LITERAL',
          `Unsupported MA2 literal: ${result.reason}`,
          token,
        );
      return result.literal;
    }
    if (
      this.ma2 &&
      !this.candidate &&
      (token.type === 'STRING' || (token.type === 'IDENTIFIER' && /[$%]$/.test(token.value)))
    )
      this.fail('UNSUPPORTED_EXPRESSION', 'Expected a numeric MA2 expression', token);
    if (token.type === 'NUMBER' || token.type === 'STRING') {
      this.take();
      return token.type === 'NUMBER'
        ? this.node('NumberLiteral', token, token, {value: token.value, raw: token.raw})
        : this.node('StringLiteral', token, token, {value: token.value, raw: token.raw});
    }
    if (token.type === 'IDENTIFIER') {
      this.take();
      if (this.eduSystem30 && eduSystem30FunctionName.test(token.value)) return this.call(token);
      return this.reference(token);
    }
    if (this.ma2 && token.type === 'KEYWORD') {
      if (
        this.candidate &&
        (selectedMa2FunctionName.test(token.value) ||
          token.value === 'CHR$' ||
          isSelectedMa2StringNumber(token.value) ||
          selectedMa2StringSlice(token.value))
      )
        return this.call();
      if (this.candidate && (token.value === 'RND' || isSelectedMa2ErrorRegister(token.value))) {
        this.take();
        if (token.value === 'RND' && this.at('PUNCTUATION', '(')) return this.call(token);
        return this.node('CallExpression', token, token, {
          name: token.value,
          nameLocation: this.location(token),
          arguments: [],
        });
      }
      if (!['INT', 'ABS', 'SGN', 'SIN', 'COS', 'TAN', 'SQR'].includes(token.value))
        this.fail('UNSUPPORTED_FUNCTION', 'Unsupported MA2 numeric intrinsic', token);
      return this.call();
    }
    if (
      token.type === 'KEYWORD' &&
      (nativeIntrinsic(token.value) !== null ||
        ((this.altair || this.eduSystem30) && token.value === 'CHR$') ||
        (this.eduSystem30 && ['SQR', 'EXP', 'LOG', 'SGN'].includes(token.value)))
    ) {
      return this.call();
    }
    if (this.at('PUNCTUATION', '(')) {
      this.take();
      const expression = this.nested(token, () =>
        this.ma2ConditionScope
          ? this.ma2LogicalExpression(this.ma2ConditionScope)
          : this.expression(),
      );
      const close = this.expect('PUNCTUATION', ')', 'Expected closing )');
      return this.node('GroupExpression', token, close, {expression});
    }
    this.fail('EXPECTED_EXPRESSION', 'Expected an expression');
  }

  call(
    name: TokenOf<'KEYWORD'> | TokenOf<'IDENTIFIER'> = this.expect(
      'KEYWORD',
      undefined,
      'Expected function name',
    ),
  ): Expression {
    const open = this.expect('PUNCTUATION', '(', `Expected ( after ${name.value}`);
    return this.nested(open, () => {
      const args = this.wordOperands(
        this.candidate && (selectedMa2FunctionName.test(name.value) || name.value === 'CHR$'),
        () => {
          const expressions: Expression[] = [];
          if (!this.at('PUNCTUATION', ')')) {
            for (;;) {
              expressions.push(this.ordinaryOperand());
              if (!this.at('PUNCTUATION', ',')) break;
              this.take();
            }
          }
          return expressions;
        },
      );
      const close = this.expect('PUNCTUATION', ')', 'Expected closing )');
      if (this.ma2) {
        const slice = this.candidate ? selectedMa2StringSlice(name.value) : undefined;
        const arity = slice?.arity ?? 1;
        if (args.length !== arity)
          this.fail(
            'INVALID_ARGUMENT_COUNT',
            `${name.value} requires ${arity === 1 ? 'one argument' : `${arity} arguments`}`,
            name,
          );
      }
      return this.node('CallExpression', name, close, {
        name: name.value,
        nameLocation: this.location(name),
        arguments: args,
      });
    });
  }
}
