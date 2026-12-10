import type {
  Position,
  SourceOptions,
  Token,
  TokenOf,
  TokenType,
  TokenValues,
} from '../core/types.ts';
import {BasicSyntaxError} from '../core/diagnostic.ts';
import {isSelectedMa2ErrorRegister} from '../core/intrinsics.ts';
import {reservedWords} from '../dictionaries/reserved_words.ts';
import {numericLiteral} from '../core/numeric_literal.ts';
import {
  scannerPolicy,
  selectedMa2FunctionName,
  type LexicalPolicy,
  type Ma2ConditionContext,
} from './lexical_policy.ts';
import {eduSystem30CharacterLiteral} from '../core/edusystem30_floating.ts';
import {historicalNumericSpelling} from './historical_numeric.ts';
import {listContinuation, listContinuationEnd} from './list_continuation.ts';

const digit = (character: string | undefined) => /[0-9]/.test(character ?? '');
const letter = (character: string | undefined) => /[A-Za-z]/.test(character ?? '');

const historicalDataFieldLimit = 4096;
const historicalDataCharacterLimit = 32767;
const historicalDataPayloadLimit = 262144;

// Positions count UTF-16 code units, matching JavaScript string offsets.
// End positions are exclusive; tabs count as one source column.
export function tokenize(
  source: string,
  options: SourceOptions & {
    numbered?: boolean;
    expression?: boolean;
    lexicalPolicy?: LexicalPolicy;
  } = {},
): Token[] {
  return new Scanner(source, options).scan();
}

class Scanner {
  readonly policy: ReturnType<typeof scannerPolicy>;
  statementStart = true;
  statementWord: string | null = null;
  forModifierBody: 'PRINT' | 'LET' | null = null;
  statementTokenStart = 0;
  openConditionals = 0;
  ma2Condition: Ma2ConditionContext | undefined;
  printParentheses = 0;
  listContinuationStart = 0;
  listContinuationEnd = 0;
  source: string;
  numbered: boolean;
  line: number;
  offset: number;
  index: number;
  lineStart: number;
  beginning: boolean;
  label: number | null;
  tokens: Token[];
  constructor(
    source: string,
    {
      numbered = true,
      expression = false,
      line = 1,
      offset = 0,
      lexicalPolicy,
    }: SourceOptions & {
      numbered?: boolean;
      expression?: boolean;
      lexicalPolicy?: LexicalPolicy;
    },
  ) {
    this.policy = scannerPolicy(lexicalPolicy);
    this.statementStart = !expression;
    this.source = source;
    this.numbered = numbered;
    this.line = line;
    this.offset = offset;
    this.index = 0;
    this.lineStart = 0;
    this.beginning = true;
    this.label = null;
    this.tokens = [];
  }

  position() {
    return {
      line: this.line,
      column: this.index - this.lineStart + 1,
      offset: this.offset + this.index,
    };
  }

  emit<K extends TokenType>(type: K, start: Position, value: TokenValues[K]) {
    this.tokens.push({
      type,
      value,
      label: this.label,
      raw: this.source.slice(start.offset - this.offset, this.index),
      start,
      end: this.position(),
    } as TokenOf<K> as Token);
  }

  fail(code: string, message: string, position = this.position()): never {
    throw new BasicSyntaxError(code, message, position, this.label);
  }

  scan() {
    while (this.index < this.source.length) {
      const character = this.source[this.index];
      if (character === ' ' || character === '\t') {
        this.index++;
        continue;
      }
      if (this.atListContinuation()) {
        if (this.statementWord === 'DATA')
          this.fail('UNSUPPORTED_LEXICAL_FORM', 'Continued historical DATA is unsupported');
        this.continueListLine();
        continue;
      }
      if (character === '\n' || (character === '\r' && this.source[this.index + 1] === '\n')) {
        const start = this.position();
        this.advancePhysicalLine(character === '\r' ? 2 : 1);
        this.emit('NEWLINE', start, null);
        this.label = null;
        this.beginning = true;
        this.resetHistoricalClause();
        continue;
      }
      if (this.beginning) {
        this.beginning = false;
        if (this.numbered) {
          this.readLabel();
          continue;
        }
      }
      if (character === '"' || (this.policy.ma2 && character === "'")) {
        this.readString();
      } else if (this.policy.ma2 && character === '!') {
        this.readComment(true);
      } else if (digit(character) || character === '.') {
        this.readNumber();
      } else if (this.policy.eduSystem30 && character === '#') {
        const start = this.position();
        const value = eduSystem30CharacterLiteral(this.source.slice(this.index, this.index + 2));
        if (value === null)
          this.fail('INVALID_NUMBER', 'Expected a supported EDUSYSTEM-30 character literal', start);
        this.index += 2;
        this.emit('NUMBER', start, value);
      } else if (this.policy.ma2 && character === '&' && this.statementStart) {
        const start = this.position();
        this.index++;
        this.emit('KEYWORD', start, 'PRINT');
        this.statementStart = false;
        this.statementWord = 'PRINT';
      } else if (letter(character)) {
        this.readName();
      } else if ('+-*/^=<>'.includes(character)) {
        const start = this.position();
        const pair = this.source.slice(this.index, this.index + 2);
        if (this.policy.compact && pair === '==')
          this.fail(
            'UNSUPPORTED_LEXICAL_FORM',
            'Historical approximate equality is not implemented',
          );
        const operator = ['<=', '>=', '<>'].includes(pair) ? pair : character;
        this.index += operator.length;
        this.emit('OPERATOR', start, operator);
      } else if (
        '();,:'.includes(character) ||
        (this.policy.eduSystem30 && '\\$'.includes(character))
      ) {
        const start = this.position();
        this.index++;
        this.emit('PUNCTUATION', start, character);
        if (this.statementWord === 'PRINT' && this.printParentheses >= 0) {
          if (character === '(') this.printParentheses++;
          if (character === ')') this.printParentheses--;
        }
        if (character === ':' && this.policy.compact) this.resetHistoricalClause();
      } else {
        if (this.policy.compact && '\\%'.includes(character))
          this.fail('UNSUPPORTED_LEXICAL_FORM', 'This historical lexical form is not implemented');
        const unexpected = String.fromCodePoint(this.source.codePointAt(this.index)!);
        this.fail('UNEXPECTED_CHARACTER', `Unexpected character ${JSON.stringify(unexpected)}`);
      }
    }
    this.emit('EOF', this.position(), null);
    return this.tokens;
  }

  atListContinuation(index = this.index): boolean {
    if (
      !this.policy.listContinuations ||
      !this.numbered ||
      !this.source.startsWith(listContinuation, index)
    )
      return false;
    if (index >= this.listContinuationStart && index < this.listContinuationEnd) return true;

    this.listContinuationStart = index;
    this.listContinuationEnd = listContinuationEnd(this.source, index);
    return index < this.listContinuationEnd;
  }

  continueListLine() {
    if (this.label === null || this.index + 2 === this.source.length)
      this.fail('INVALID_CONTINUATION', 'Expected a continued LIST row owned by a numbered line');
    // LIST marks a physical break without starting a new BASIC line or clause.
    this.advancePhysicalLine(2);
  }

  advancePhysicalLine(width: number) {
    this.index += width;
    this.line++;
    this.lineStart = this.index;
  }

  resetHistoricalClause() {
    this.statementStart = true;
    this.statementWord = null;
    this.forModifierBody = null;
    this.statementTokenStart = this.tokens.length;
    this.openConditionals = 0;
    this.ma2Condition = undefined;
    this.printParentheses = 0;
  }

  historicalWordAllowed(word: string): boolean {
    const entry = this.policy.word(word, 0, this.ma2Condition)!;
    const body = this.forModifierBody ?? this.statementWord;
    if (
      this.policy.ma2 &&
      ((word === 'FOR' && (this.statementWord === 'PRINT' || this.statementWord === 'LET')) ||
        (word === 'IF' && body === 'LET'))
    )
      return true;
    if (this.policy.conditionalPrint && body === 'PRINT' && (word === 'IF' || word === 'UNLESS'))
      return true;
    if (word === 'USING' && this.statementWord === 'PRINT') return true;
    if (entry.role === 'unsupported') return false;
    if (word === 'ERROR') {
      const previous = this.tokens.at(-1);
      return previous?.type === 'KEYWORD' && previous.value === 'ON';
    }
    if (word === 'ELSE') return this.openConditionals > 0;
    if (this.statementStart)
      return (
        entry.role === 'statement' ||
        (this.policy.blockFunctions === true && selectedMa2FunctionName.test(word))
      );
    if (entry.role === 'function') return true;
    if (entry.role === 'logical') return this.ma2Condition !== undefined;
    if (word === 'TO' && this.statementWord === 'CHANGE') return true;
    if (word === 'TO' || word === 'STEP') return this.statementWord === 'FOR';
    if (word === 'THEN') return this.statementWord === 'IF';
    return (
      (word === 'GOTO' || word === 'GOSUB') &&
      (this.statementWord === 'ON' || this.statementWord === 'IF')
    );
  }

  acceptHistoricalWord(word: string) {
    if (!this.historicalWordAllowed(word))
      this.fail('UNSUPPORTED_LEXICAL_FORM', 'Unsupported or misplaced historical word');
    if (word === 'DATA' && this.policy.rejectInlineData) {
      const previous = this.tokens.at(-1);
      // The physical-row DATA scanner would consume an ELSE branch delimiter.
      if (previous?.type === 'KEYWORD' && (previous.value === 'THEN' || previous.value === 'ELSE'))
        this.fail('UNSUPPORTED_BRANCH', 'Unsupported selected MA2 inline branch body');
    }
    if (word === 'IF' || word === 'UNLESS') {
      const body = this.forModifierBody ?? this.statementWord;
      this.ma2Condition = body === 'PRINT' || body === 'LET' ? 'modifier' : 'statement';
    }
    if (
      word === 'FOR' &&
      this.policy.conditionalPrint &&
      (this.statementWord === 'PRINT' || this.statementWord === 'LET')
    )
      this.forModifierBody = this.statementWord;
    if (word === 'THEN' || word === 'ELSE' || word === 'GOTO' || word === 'GOSUB' || word === 'FOR')
      this.ma2Condition = undefined;
    if (word === 'THEN' || word === 'ELSE') {
      if (word === 'ELSE') this.openConditionals--;
      this.statementStart = true;
      this.statementWord = null;
      this.forModifierBody = null;
      // Start the branch after the delimiter token, which has yet to be emitted.
      this.statementTokenStart = this.tokens.length + 1;
      this.printParentheses = 0;
    } else if (this.statementStart || word === 'GOTO' || word === 'GOSUB' || word === 'FOR') {
      this.statementStart = false;
      this.statementWord = word;
      if (word === 'IF') this.openConditionals++;
    }
  }

  readLabel() {
    const start = this.position();
    const beginning = this.index;
    while (
      this.index < this.source.length &&
      (this.policy.compact
        ? digit(this.source[this.index])
        : !/[ \t\r\n]/.test(this.source[this.index]))
    )
      this.index++;
    // Compact labels may meet a verb or optional-LET target, never punctuation.
    if (
      this.policy.compact &&
      this.index < this.source.length &&
      !letter(this.source[this.index]) &&
      this.source[this.index] !== '!' &&
      !(this.policy.ma2 && this.source[this.index] === '&') &&
      !/[ \t\r\n]/.test(this.source[this.index])
    )
      while (this.index < this.source.length && !/[ \t\r\n]/.test(this.source[this.index]))
        this.index++;
    const raw = this.source.slice(beginning, this.index);
    const value = Number(raw);
    if (!/^\d+$/.test(raw) || value < 1 || value > this.policy.maximumLabel) {
      this.fail(
        'INVALID_LABEL',
        `Invalid line label ${JSON.stringify(raw)}; expected 1 through ${this.policy.maximumLabel}`,
        start,
      );
    }
    this.label = value;
    this.emit('LABEL', start, value);
    this.statementTokenStart = this.tokens.length;
  }

  readString() {
    const start = this.position();
    const delimiter = this.source[this.index];
    this.index++;
    let value = '';
    while (this.index < this.source.length) {
      const character = this.source[this.index];
      if (character === '\r' || character === '\n') break;
      this.index++;
      if (character === delimiter) {
        if (this.policy.compact || this.source[this.index] !== '"') {
          this.emit('STRING', start, value);
          return;
        }
        this.index++;
      }
      value += character;
    }
    if (this.canCloseStringAtLineEnd(delimiter)) {
      this.emit('STRING', start, value);
      return;
    }
    this.fail('UNTERMINATED_STRING', 'Unterminated string', start);
  }

  canCloseStringAtLineEnd(delimiter: string): boolean {
    if (!this.policy.closeStringsAtLineEnd || this.label === null) return false;
    const boundary = this.source[this.index];
    if (boundary !== undefined && boundary !== '\n' && !this.source.startsWith('\r\n', this.index))
      return false;

    // Only the selected V4A-12 PRINT items and string assignment RHS use
    // physical line endings here. Colons and inline branches reset the statement prefix.
    const first = this.tokens[this.statementTokenStart];
    const previous = this.tokens.at(-1);
    if (this.statementWord === 'PRINT' && first?.type === 'KEYWORD' && first.value === 'PRINT') {
      return (
        previous === first || (!this.isPrintUsing() && this.atTopLevelPrintItemBoundary(previous))
      );
    }
    if (
      delimiter !== '"' ||
      this.statementWord !== 'LET' ||
      previous?.type !== 'OPERATOR' ||
      previous.value !== '='
    )
      return false;

    const explicitLet = first?.type === 'KEYWORD' && first.value === 'LET';
    return this.atStringAssignmentValue(this.statementTokenStart + (explicitLet ? 1 : 0));
  }

  isPrintUsing(): boolean {
    const firstItem = this.tokens[this.statementTokenStart + 1];
    return firstItem?.type === 'IDENTIFIER' && firstItem.value === 'USING';
  }

  atTopLevelPrintItemBoundary(previous: Token | undefined): boolean {
    if (this.printParentheses !== 0) return false;
    if (previous?.type === 'PUNCTUATION') {
      return previous.value === ')' || previous.value === ';' || previous.value === ',';
    }
    return (
      previous?.type === 'STRING' ||
      previous?.type === 'RAW_NUMBER' ||
      previous?.type === 'IDENTIFIER' ||
      (previous?.type === 'KEYWORD' &&
        (previous.value === 'RND' || isSelectedMa2ErrorRegister(previous.value)))
    );
  }

  atStringAssignmentValue(targetIndex: number): boolean {
    const target = this.tokens[targetIndex];
    if (target?.type !== 'IDENTIFIER' || !target.value.endsWith('$')) return false;
    const equalsIndex = this.tokens.length - 1;
    if (targetIndex + 1 === equalsIndex) return true;
    const open = this.tokens[targetIndex + 1];
    if (open?.type !== 'PUNCTUATION' || open.value !== '(') return false;

    // The complete subscript must end just before the assignment operator.
    let depth = 1;
    for (let index = targetIndex + 2; index < equalsIndex; index++) {
      const token = this.tokens[index];
      if (token.type !== 'PUNCTUATION') continue;
      if (token.value === '(') depth++;
      if (token.value === ')' && --depth === 0) return index + 1 === equalsIndex;
    }
    return false;
  }

  readComment(introducer = false) {
    const start = this.position();
    if (introducer) this.index++;
    const beginning = this.index;
    while (this.index < this.source.length) {
      if (this.atListContinuation()) this.continueListLine();
      else if (/[\r\n]/.test(this.source[this.index])) break;
      else this.index++;
    }
    this.emit('COMMENT', start, this.source.slice(beginning, this.index));
  }

  readHistoricalData() {
    const newline = this.source.indexOf('\n', this.index);
    const end =
      newline === -1
        ? this.source.length
        : this.source[newline - 1] === '\r'
          ? newline - 1
          : newline;
    if (end - this.index > historicalDataPayloadLimit)
      this.fail('DATA_LIMIT', 'Historical DATA payload exceeds the implementation limit');
    let fields = 0;
    while (true) {
      if (fields === historicalDataFieldLimit)
        this.fail('DATA_LIMIT', 'Historical DATA field count exceeds the implementation limit');
      let start = this.position();
      while (this.source[this.index] === ' ') this.index++;
      const delimiter = this.source[this.index];
      const quoted = delimiter === '"' || delimiter === "'";
      let value = '';
      const append = (character: string) => {
        const code = character.charCodeAt(0);
        if (code < 32 || code > 126)
          this.fail('UNSUPPORTED_LEXICAL_FORM', 'Unsupported historical DATA character');
        if (value.length === historicalDataCharacterLimit)
          this.fail('DATA_LIMIT', 'Historical DATA field exceeds the implementation limit');
        value += character;
      };
      if (quoted) {
        start = this.position();
        this.index++;
        while (this.index < end && this.source[this.index] !== delimiter) {
          append(this.source[this.index]);
          this.index++;
        }
        if (this.index === end) this.fail('UNTERMINATED_STRING', 'Unterminated DATA string', start);
        this.index++;
        this.emit('STRING', start, value);
        while (this.source[this.index] === ' ') this.index++;
        if (this.index < end && this.source[this.index] !== ',')
          this.fail('INVALID_DATA', 'Expected a comma or physical line end after DATA string');
      } else {
        // Unquoted token spans retain all blanks even though its value ignores them.
        while (this.index < end && this.source[this.index] !== ',') {
          const character = this.source[this.index];
          if ('"\':\\'.includes(character))
            this.fail('UNSUPPORTED_LEXICAL_FORM', 'Unsupported unquoted historical DATA delimiter');
          if (character !== ' ') append(character);
          this.index++;
        }
        if (value.length === 0) this.fail('INVALID_DATA', 'Expected a nonempty DATA field', start);
        this.emit('STRING', start, value);
      }
      fields++;
      if (this.index === end) return;
      const comma = this.position();
      this.index++;
      this.emit('PUNCTUATION', comma, ',');
    }
  }

  readNumber() {
    const start = this.position();
    const beginning = this.index;
    if (this.policy.compact) this.readCompactNumber();
    // Consume the whole native numeric-looking word, never a valid prefix of 12oops.
    else
      while (this.index < this.source.length) {
        const character = this.source[this.index];
        if (
          /[A-Za-z0-9.$]/.test(character) ||
          ((character === '+' || character === '-') && /[Ee]/.test(this.source[this.index - 1]))
        )
          this.index++;
        else break;
      }
    const raw = this.source.slice(beginning, this.index);
    if (this.policy.ma2) {
      try {
        historicalNumericSpelling(raw);
      } catch (error) {
        if (error instanceof RangeError)
          this.fail(
            'UNSUPPORTED_LEXICAL_FORM',
            'Historical integer literal range is unsupported',
            start,
          );
        this.fail('INVALID_NUMBER', `Invalid decimal literal ${JSON.stringify(raw)}`, start);
      }
    }
    if (this.policy.compact) {
      const word = this.policy.word(this.source, this.index, this.ma2Condition);
      if (word && !this.historicalWordAllowed(word.word))
        this.fail('UNSUPPORTED_LEXICAL_FORM', 'Unsupported or misplaced historical word');
      this.statementStart = false;
    }
    if (this.policy.ma2) {
      this.emit('RAW_NUMBER', start, null);
      return;
    }
    const value = Number(raw);
    if (!numericLiteral.test(raw) || !Number.isFinite(value))
      this.fail('INVALID_NUMBER', `Invalid decimal literal ${JSON.stringify(raw)}`, start);
    this.emit('NUMBER', start, value);
  }

  readCompactNumber() {
    while (digit(this.source[this.index])) this.index++;
    if (this.source[this.index] === '.') {
      this.index++;
      while (digit(this.source[this.index])) this.index++;
    }
    if (this.source[this.index] === 'e')
      this.fail('UNSUPPORTED_LEXICAL_FORM', 'Lowercase historical spelling is not implemented');
    // ELSE/END start new words; an E exponent remains part of its number.
    if (
      this.source[this.index] === 'E' &&
      !this.policy.word(this.source, this.index, this.ma2Condition)
    ) {
      this.index++;
      if (this.source[this.index] === '+' || this.source[this.index] === '-') this.index++;
      while (digit(this.source[this.index])) this.index++;
    }
    if (this.source[this.index] === '%') {
      this.index++;
      // A second suffix or numeric continuation cannot become a second token.
      if (/[0-9.$%]/.test(this.source[this.index] ?? '')) {
        while (this.index < this.source.length && /[A-Za-z0-9.$%]/.test(this.source[this.index]))
          this.index++;
      }
    }
    const following = this.source[this.index];
    if (
      following === '.' ||
      following === '$' ||
      (letter(following) && !this.policy.word(this.source, this.index, this.ma2Condition))
    )
      while (this.index < this.source.length && /[A-Za-z0-9.$]/.test(this.source[this.index]))
        this.index++;
  }

  atImplicitAssignment(): boolean {
    let next = this.index;
    while (this.source[next] === ' ' || this.source[next] === '\t') next++;
    while (this.atListContinuation(next)) {
      next += 2;
      while (this.source[next] === ' ' || this.source[next] === '\t') next++;
    }
    return this.source[next] === '=' || this.source[next] === '(';
  }

  ma2WordStartsWithName(word: string): boolean {
    if (!this.policy.conditionalPrint) return false;

    const iBeforeFor = word === 'IF' && this.source.startsWith('FOR', this.index + 1);
    if (this.ma2Condition !== 'modifier')
      return (
        iBeforeFor &&
        this.forModifierBody === null &&
        (this.statementWord === 'PRINT' || this.statementWord === 'LET')
      );

    // At a condition operand, I FOR, F OR, X OR, and D IMP start with the scalar name.
    const overlapsName =
      word === 'FOR' ||
      word === 'XOR' ||
      iBeforeFor ||
      (word === 'DIM' && this.source.startsWith('IMP', this.index + 1));
    if (!overlapsName) return false;

    const previous = this.tokens.at(-1);
    return (
      previous?.type === 'OPERATOR' ||
      (previous?.type === 'KEYWORD' && (previous.value === 'IF' || previous.value === 'UNLESS')) ||
      (previous?.type === 'PUNCTUATION' && (previous.value === '(' || previous.value === ','))
    );
  }

  atBareRndLoopBoundary(): boolean {
    if (
      !this.policy.conditionalPrint ||
      this.ma2Condition ||
      !this.source.startsWith('RND', this.index)
    )
      return false;

    const body = this.forModifierBody ?? this.statementWord;
    if (body !== 'LET' && (body !== 'PRINT' || this.isPrintUsing())) return false;
    const branch = this.tokens[this.statementTokenStart - 1];
    if (branch?.type === 'KEYWORD' && (branch.value === 'THEN' || branch.value === 'ELSE'))
      return false;

    const next = this.index + 3;
    if (this.forModifierBody === null) return this.source.startsWith('FOR', next);
    return (
      this.source.startsWith('TO', next) ||
      this.source.startsWith('STEP', next) ||
      this.source.startsWith('IF', next) ||
      (body === 'PRINT' && this.source.startsWith('UNLESS', next))
    );
  }

  readName() {
    const start = this.position();
    const beginning = this.index;
    const spacedGoto = this.policy.ma2 && /^GO[ \t]+TO/.exec(this.source.slice(this.index));
    if (spacedGoto) {
      this.acceptHistoricalWord('GOTO');
      this.index += spacedGoto[0].length;
      this.emit('KEYWORD', start, 'GOTO');
      return;
    }
    let historicalKeyword = false;
    let historicalLogical = false;
    if (this.policy.compact) {
      if (this.source[this.index] !== this.source[this.index].toUpperCase())
        this.fail(
          'UNSUPPORTED_LEXICAL_FORM',
          'Lowercase historical spelling is not implemented',
          start,
        );
      const word = this.atBareRndLoopBoundary()
        ? {word: 'RND', role: 'function' as const}
        : this.policy.word(this.source, this.index, this.ma2Condition);
      if (word && !this.ma2WordStartsWithName(word.word)) {
        this.acceptHistoricalWord(word.word);
        this.index += word.word.length;
        historicalKeyword = true;
        historicalLogical = word.role === 'logical';
      } else {
        this.index++;
        if (digit(this.source[this.index])) this.index++;
        if (this.source[this.index] === '$' || this.source[this.index] === '%') this.index++;
        if (this.source[this.index] === '$' || this.source[this.index] === '%')
          this.fail('UNSUPPORTED_LEXICAL_FORM', 'Expected one historical name suffix', start);
        const nextWord = this.policy.word(this.source, this.index, this.ma2Condition);
        if (
          digit(this.source[this.index]) ||
          (letter(this.source[this.index]) &&
            (!nextWord || !this.historicalWordAllowed(nextWord.word)))
        )
          this.fail(
            'UNSUPPORTED_LEXICAL_FORM',
            'Expected a short historical name or documented word',
            start,
          );
        if (this.statementStart) {
          if (!this.atImplicitAssignment())
            this.fail(
              'UNSUPPORTED_LEXICAL_FORM',
              'Expected a historical assignment target or statement',
              start,
            );
          this.statementStart = false;
          this.statementWord = 'LET';
        }
      }
    } else {
      this.index++;
      while (letter(this.source[this.index]) || digit(this.source[this.index])) this.index++;
      if (this.source[this.index] === '$') this.index++;
    }
    let value = this.source.slice(beginning, this.index).toUpperCase();
    if (this.policy.eduSystem30) {
      const previous = this.tokens.at(-1);
      const atStatementStart =
        previous?.type === 'LABEL' || (previous?.type === 'PUNCTUATION' && previous.value === '\\');
      if (atStatementStart && value === 'INPUT$' && letter(this.source[this.index])) {
        this.index--;
        value = 'INPUT';
      }
      if (atStatementStart && /^LET[A-Z][0-9]?$/.test(value)) {
        let next = this.index;
        while (this.source[next] === ' ' || this.source[next] === '\t') next++;
        if (this.source[next] === '=') {
          this.index = beginning + 3;
          value = 'LET';
        }
      }
      const branch = atStatementStart && /^(GOTO|GOSUB)\d+$/.exec(value);
      const spacedBranch =
        previous?.type === 'IDENTIFIER' && previous.value === 'GO' && /^TO\d+$/.test(value);
      if (branch || spacedBranch) {
        value = branch ? branch[1] : 'TO';
        this.index = beginning + value.length;
      }
    }
    // Altair uses the shared contextual grammar for these compact tokens.
    const altairContextual =
      this.policy.compact &&
      !this.policy.ma2 &&
      ['DATA', 'READ', 'GOSUB', 'RETURN'].includes(value);
    const type = (
      this.policy.compact
        ? historicalKeyword && value !== 'USING' && !altairContextual
        : reservedWords.has(value) ||
          (this.policy.eduSystem30 &&
            ['RANDOMIZE', 'CHR$', 'TAB', 'SQR', 'EXP', 'LOG', 'SGN'].includes(value))
    )
      ? 'KEYWORD'
      : 'IDENTIFIER';
    this.emit(historicalLogical ? 'OPERATOR' : type, start, value);
    if (this.policy.ma2 && value === 'DATA') this.readHistoricalData();
    if (value === 'REM') {
      this.readComment();
    }
  }
}
