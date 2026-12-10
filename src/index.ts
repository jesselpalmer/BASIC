import type {
  Comparison,
  Condition,
  ParsedLine as CoreParsedLine,
  Program as CoreProgram,
  SimpleStatement as CoreSimpleStatement,
  Statement as CoreStatement,
} from './core/types.ts';

export {default as Basic} from './basic.ts';
export {createHost} from './core/host.ts';
export {parseLine, parseProgram, validateProgram} from './parser/parser.ts';
export type {
  Dialect,
  LanguageOptions,
  SourceOptions,
  BasicValue,
  LogicalKey,
  VariableSnapshot,
  ArraySnapshot,
  ArrayDeclaration,
  AssignmentTarget,
  GraphicsCommand,
  GraphicsStatement,
  Comparison,
  ComparisonOperator,
  Condition,
  Host,
  InputOptions,
  ExecutionScheduler,
  RunOptions,
  RunStatus,
  RunResult,
  Position,
  Location,
  Diagnostic,
  Token,
  Expression,
} from './core/types.ts';
export {BasicSyntaxError, BasicRuntimeError} from './core/diagnostic.ts';
export {Evaluator} from './core/evaluator.ts';

export type Statement<C extends Condition = Comparison> = CoreStatement<C>;
export type SimpleStatement<C extends Condition = Comparison> = CoreSimpleStatement<C>;
export type ParsedLine<C extends Condition = Comparison> = CoreParsedLine<C>;
export type Program<C extends Condition = Comparison> = CoreProgram<C>;
