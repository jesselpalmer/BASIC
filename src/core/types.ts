export type BasicValue = number | string;
/** Portable logical keys, independent of physical layouts and historical scan codes. */
export type LogicalKey =
  | 'A'
  | 'B'
  | 'C'
  | 'D'
  | 'E'
  | 'F'
  | 'G'
  | 'H'
  | 'I'
  | 'J'
  | 'K'
  | 'L'
  | 'M'
  | 'N'
  | 'O'
  | 'P'
  | 'Q'
  | 'R'
  | 'S'
  | 'T'
  | 'U'
  | 'V'
  | 'W'
  | 'X'
  | 'Y'
  | 'Z'
  | '0'
  | '1'
  | '2'
  | '3'
  | '4'
  | '5'
  | '6'
  | '7'
  | '8'
  | '9'
  | 'UP'
  | 'DOWN'
  | 'LEFT'
  | 'RIGHT'
  | 'ENTER'
  | 'SPACE';
/** A copied, immutable observation of an explicitly assigned variable. */
export interface VariableSnapshot {
  readonly name: string;
  readonly value: BasicValue;
}
/** A bounded, detached prefix in rightmost-index-fastest order. */
export interface ArraySnapshot {
  readonly name: string;
  readonly bounds: readonly number[];
  readonly elementCount: number;
  readonly values: readonly BasicValue[];
  readonly truncated: boolean;
}
export type ComparisonOperator = '=' | '<>' | '<' | '<=' | '>' | '>=';
/** Physical source coordinates; line/column are 1-based UTF-16 units, offset is 0-based. */
export interface Position {
  readonly line: number;
  readonly column: number;
  readonly offset: number;
}
/** A half-open source span. BASIC labels are independent of physical line numbers. */
export interface Location {
  readonly label: number | null;
  readonly start: Position;
  readonly end: Position;
}
/** Explicit language context for source, Programs and runs. */
export type Dialect =
  'native' | 'basic-plus-v4a12-ma2' | 'edusystem-30' | 'edusystem-30-mark' | 'altair-8k-4.0';
export interface LanguageOptions {
  dialect?: Dialect;
}
export interface SourceOptions extends LanguageOptions {
  /** Starting physical line (default 1); a fragment always begins at column 1. */
  line?: number;
  /** Starting UTF-16 offset in the original source (default 0). */
  offset?: number;
}
export interface InputOptions {
  signal?: AbortSignal;
}
/** Resolve to resume execution; yield to a host task and release owned resources on abort. */
export type ExecutionScheduler = (signal: AbortSignal) => Promise<void>;
export interface RunOptions extends InputOptions {
  /** Nonnegative safe integer; counts executed statements, including INPUT, WAIT, and END. */
  instructionLimit?: number;
  /** Positive safe integer; statements per batch (default 256). */
  yieldEvery?: number;
  /** Defaults to a cancellable timer task; an already-resolved promise does not yield to I/O. */
  scheduler?: ExecutionScheduler;
  /** Optional debugger gate before each statement; cancellation releases a suspended gate. */
  beforeStatement?: (signal: AbortSignal) => void | Promise<void>;
}
/** Stateless drawing in the fixed 320 by 200 logical pixel surface. */
export type GraphicsCommand =
  | {readonly kind: 'pset'; readonly x: number; readonly y: number; readonly color: number}
  | {
      readonly kind: 'line';
      readonly x1: number;
      readonly y1: number;
      readonly x2: number;
      readonly y2: number;
      readonly color: number;
    }
  | {
      readonly kind: 'circle';
      readonly x: number;
      readonly y: number;
      readonly radius: number;
      readonly color: number;
    };
/** Synchronous output and async input capabilities; the interpreter owns no terminal or files. */
export interface Host {
  write(text: string): void;
  clear(): void;
  /** Optional graphics capability; clip primitives to the logical surface in bounded work. */
  draw?(command: GraphicsCommand): void;
  /** Consume one queued logical key; return an empty string when no key is queued. */
  readKey?(): LogicalKey | '';
  /** Observe a supported logical key without consuming queued input. */
  keyDown?(key: LogicalKey): boolean;
  /** Suspend for a normalized duration; honor cancellation to release owned timers. */
  wait(milliseconds: number, options?: InputOptions): Promise<void>;
  /** Return untrimmed text, or null at EOF. Honor the signal to release input resources. */
  readLine(prompt?: string, options?: InputOptions): Promise<string | null>;
  /** Resolve a canonical six-character EDUSYSTEM-30 tape name to source or null. */
  loadProgram?(name: string): string | null;
  /** Return a finite number in [0, 1). */
  random(): number;
}
export type RunStatus = 'ready' | 'running' | 'waiting' | 'halted' | 'error';
/** Immutable observation of execution; locations retain the original physical source positions. */
export interface RunResult {
  readonly status: RunStatus;
  /**
   * Most recently attempted statement, or the statement blocked by an instruction
   * limit or scheduler failure. Initially null.
   */
  readonly currentLocation: Location | null;
  /** Next statement when ready/running; null while waiting, halted, or in error. */
  readonly nextLocation: Location | null;
  readonly diagnostic: Readonly<Diagnostic> | null;
}
export interface Diagnostic extends Position {
  code: string;
  message: string;
  label: number | null;
}
export interface TokenValues {
  LABEL: number;
  NUMBER: number;
  /** Internal historical numeric spelling; conversion belongs to preparation. */
  RAW_NUMBER: null;
  STRING: string;
  KEYWORD: string;
  IDENTIFIER: string;
  OPERATOR: string;
  PUNCTUATION: string;
  COMMENT: string;
  NEWLINE: null;
  EOF: null;
}
export type TokenType = keyof TokenValues;
export type TokenOf<K extends TokenType> = {
  readonly type: K;
  readonly value: TokenValues[K];
  readonly raw: string;
  readonly label: number | null;
  readonly start: Position;
  readonly end: Position;
};
export type Token = {[K in TokenType]: TokenOf<K>}[TokenType];
export interface ConditionModifier<C extends Condition> {
  readonly kind: 'if' | 'unless';
  readonly condition: C;
  readonly keywordLocation: Location;
}

/** Selected MA2 loop suffix. The body span includes a guard preceding FOR, if present. */
interface ForModifier<C extends Condition> {
  readonly header: NodeOf<'ForStatement'>;
  readonly bodyLocation: Location;
  readonly guard?: ConditionModifier<C>;
}

/** Selected MA2 conditional suffix retained on one ordinary PRINT instruction. */
interface PrintConditionModifier<C extends Condition> extends ConditionModifier<C> {
  readonly bodyLocation: Location;
}

interface ConditionalNodeFields<C extends Condition> {
  IfStatement: {readonly condition: C; readonly target: NodeOf<'NumberLiteral'>};
  InlineIfStatement: {
    readonly condition: C;
    readonly consequent: SimpleStatement<C> | NodeOf<'NumberLiteral'>;
    readonly alternate: SimpleStatement<C> | NodeOf<'NumberLiteral'> | null;
  };
  LetStatement: {
    readonly target: AssignmentTarget;
    readonly expression: Expression;
    readonly forModifier?: ForModifier<C>;
    readonly ifModifier?: C;
  };
  PrintStatement: {
    readonly items: readonly Expression[];
    readonly separators: readonly Location[];
    readonly trailingSemicolon: boolean;
    /** EDUSYSTEM-30 zone advances before the first item and after each item. */
    readonly eduSystem30Commas?: readonly number[];
    /** Selected candidate punctuation after each item; null means adjacency/end. */
    readonly candidateSeparators?: readonly ('comma' | 'semicolon' | null)[];
    /** Extra consecutive commas after each candidate item's first comma. */
    readonly candidateCommaSkips?: readonly number[];
    readonly forModifier?: ForModifier<C>;
    readonly conditionModifier?: PrintConditionModifier<C>;
  };
  StatementSequence: {
    readonly statements: readonly SimpleStatement<C>[];
    readonly separators: readonly Location[];
  };
  Line: {
    /** Omitted only in legacy caller-supplied trees; omission means native. */
    readonly dialect?: Dialect;
    readonly label: number;
    readonly source: string;
    readonly statement: Statement<C>;
  };
}

export interface NodeFields {
  NumberLiteral: {readonly value: number; readonly raw: string};
  /** Prepared selected-MA2 expression literal; native execution rejects this case. */
  Ma2NumberLiteral: {readonly raw: string; readonly words: readonly [number, number]};
  StringLiteral: {readonly value: string; readonly raw: string};
  Variable: {readonly name: string};
  ArrayReference: {
    readonly name: string;
    readonly nameLocation: Location;
    readonly indices: readonly Expression[];
  };
  ArrayDeclaration: {
    readonly name: string;
    readonly nameLocation: Location;
    readonly bounds: readonly NodeOf<'NumberLiteral'>[];
  };
  DimStatement: {readonly declarations: readonly ArrayDeclaration[]};
  DefStatement: {
    readonly name: string;
    readonly parameter: NodeOf<'Variable'>;
    readonly expression: Expression;
  };
  DefBlockStatement: {
    readonly name: string;
    readonly parameter: NodeOf<'Variable'>;
  };
  FnEndStatement: Record<never, never>;
  GroupExpression: {readonly expression: Expression};
  UnaryExpression: {
    readonly operator: string;
    readonly operatorLocation: Location;
    readonly argument: Expression;
  };
  BinaryExpression: {
    readonly operator: string;
    readonly operatorLocation: Location;
    readonly left: Expression;
    readonly right: Expression;
  };
  CallExpression: {
    readonly name: string;
    readonly nameLocation: Location;
    readonly arguments: readonly Expression[];
  };
  Comparison: {
    readonly left: Expression;
    readonly right: Expression;
    readonly operator: ComparisonOperator;
    readonly operatorLocation: Location;
  };
  /** Selected BASIC-PLUS signed-word conditional expression. */
  Ma2Condition: {readonly expression: Expression};
  IfStatement: ConditionalNodeFields<Condition>['IfStatement'];
  InlineIfStatement: ConditionalNodeFields<Condition>['InlineIfStatement'];
  GotoStatement: {readonly target: NodeOf<'NumberLiteral'>};
  GosubStatement: {readonly target: NodeOf<'NumberLiteral'>};
  ChainStatement: {
    readonly target: NodeOf<'StringLiteral'>;
    /** Six-character archived tape key, right-padded with spaces. */
    readonly name: string;
  };
  OnStatement: {
    readonly selector: Expression;
    readonly transfer: 'goto' | 'gosub';
    readonly targets: readonly NodeOf<'NumberLiteral'>[];
  };
  OnErrorStatement: {readonly target: NodeOf<'NumberLiteral'>};
  ResumeStatement: {readonly target: NodeOf<'NumberLiteral'> | null};
  ReturnStatement: Record<never, never>;
  DataStatement: {readonly items: readonly (NodeOf<'NumberLiteral'> | NodeOf<'StringLiteral'>)[]};
  ReadStatement: {readonly targets: readonly AssignmentTarget[]};
  RestoreStatement: Record<never, never>;
  ChangeStatement: {readonly source: NodeOf<'Variable'>; readonly target: NodeOf<'Variable'>};
  ForStatement: {
    readonly variable: NodeOf<'Variable'>;
    readonly start: Expression;
    readonly end: Expression;
    readonly step: Expression | null;
  };
  NextStatement: {readonly variable: NodeOf<'Variable'>};
  LetStatement: ConditionalNodeFields<Condition>['LetStatement'];
  InputStatement: {
    readonly prompt: NodeOf<'StringLiteral'> | null;
    readonly target: NodeOf<'Variable'>;
    /** EDUSYSTEM-30 INPUT $ converts one character to its ASCII code. */
    readonly character?: true;
  };
  InputLineStatement: {readonly target: AssignmentTarget};
  InputTargetsStatement: {
    readonly prompt: NodeOf<'StringLiteral'> | null;
    readonly targets: readonly AssignmentTarget[];
    /** EDUSYSTEM-30 indexed INPUT $ reads one character into its numeric target. */
    readonly character?: true;
  };
  PrintStatement: ConditionalNodeFields<Condition>['PrintStatement'];
  PrintUsingStatement: {
    readonly format: Expression;
    readonly items: readonly Expression[];
    /** Physical template/value commas and an optional terminal semicolon. */
    readonly separators: readonly Location[];
    readonly trailingSemicolon: boolean;
  };
  RemStatement: {readonly text: string};
  WaitStatement: {readonly duration: Expression};
  SleepStatement: {readonly seconds: Expression};
  ColorStatement: {readonly color: Expression};
  PsetStatement: {readonly x: Expression; readonly y: Expression};
  LineStatement: {
    readonly x1: Expression;
    readonly y1: Expression;
    readonly x2: Expression;
    readonly y2: Expression;
  };
  CircleStatement: {readonly x: Expression; readonly y: Expression; readonly radius: Expression};
  ClsStatement: Record<never, never>;
  EndStatement: Record<never, never>;
  StopStatement: Record<never, never>;
  RunStatement: Record<never, never>;
  RandomizeStatement: Record<never, never>;
  StatementSequence: ConditionalNodeFields<Condition>['StatementSequence'];
  Line: ConditionalNodeFields<Condition>['Line'];
}
type LocatedNode<K extends string> = {
  readonly type: K;
  readonly location: Location;
};
export type NodeOf<K extends keyof NodeFields> = LocatedNode<K> & NodeFields[K];
type ConditionalNode<
  K extends keyof ConditionalNodeFields<C>,
  C extends Condition,
> = LocatedNode<K> & ConditionalNodeFields<C>[K];
// Map each kind separately so the discriminator stays paired with its own fields.
type Nodes<K extends keyof NodeFields> = {[P in K]: NodeOf<P>}[K];
export type Expression = Nodes<
  | 'NumberLiteral'
  | 'Ma2NumberLiteral'
  | 'StringLiteral'
  | 'Variable'
  | 'ArrayReference'
  | 'GroupExpression'
  | 'UnaryExpression'
  | 'BinaryExpression'
  | 'CallExpression'
>;
export type AssignmentTarget = NodeOf<'Variable'> | NodeOf<'ArrayReference'>;
export type ArrayDeclaration = NodeOf<'ArrayDeclaration'>;
export type Comparison = NodeOf<'Comparison'>;
export type Condition = Comparison | NodeOf<'Ma2Condition'>;
type UnconditionalStatement = Nodes<
  | 'DimStatement'
  | 'DefStatement'
  | 'DefBlockStatement'
  | 'FnEndStatement'
  | 'InputStatement'
  | 'InputTargetsStatement'
  | 'InputLineStatement'
  | 'GotoStatement'
  | 'GosubStatement'
  | 'ChainStatement'
  | 'OnStatement'
  | 'OnErrorStatement'
  | 'ResumeStatement'
  | 'ReturnStatement'
  | 'DataStatement'
  | 'ReadStatement'
  | 'RestoreStatement'
  | 'ChangeStatement'
  | 'ForStatement'
  | 'NextStatement'
  | 'PrintUsingStatement'
  | 'RemStatement'
  | 'WaitStatement'
  | 'SleepStatement'
  | 'ColorStatement'
  | 'PsetStatement'
  | 'LineStatement'
  | 'CircleStatement'
  | 'ClsStatement'
  | 'EndStatement'
  | 'StopStatement'
  | 'RunStatement'
  | 'RandomizeStatement'
>;
export type SimpleStatement<C extends Condition = Condition> =
  | UnconditionalStatement
  | ConditionalNode<'IfStatement', C>
  | ConditionalNode<'InlineIfStatement', C>
  | ConditionalNode<'LetStatement', C>
  | ConditionalNode<'PrintStatement', C>;
export type Statement<C extends Condition = Condition> =
  SimpleStatement<C> | ConditionalNode<'StatementSequence', C>;
export type GraphicsStatement = Extract<
  Statement,
  {type: 'ColorStatement' | 'PsetStatement' | 'LineStatement' | 'CircleStatement'}
>;
export type ParsedLine<C extends Condition = Condition> = ConditionalNode<'Line', C>;
export interface Program<C extends Condition = Condition> {
  readonly type: 'Program';
  /** Omitted only in legacy caller-supplied trees; omission means native. */
  readonly dialect?: Dialect;
  /** Exact source is required for historical programs and is never reconstructed from lines. */
  readonly source?: string;
  readonly lines: readonly ParsedLine<C>[];
}
