import {BasicSyntaxError} from '../core/diagnostic.ts';
import type {Dialect, NodeOf, ParsedLine} from '../core/types.ts';
import type {Instruction} from '../core/instructions.ts';
import type {Ma2BlockFunction, Ma2Function} from '../core/ma2_function_numbers.ts';
import {selectedMa2FunctionName} from './lexical_policy.ts';
import {validateBasicPlusMa2Candidate} from './ma2_candidate_validation.ts';

// Selected source admission checks every instruction, including unreachable lines.
const candidateStatements = new Set<Instruction['statement']['type']>([
  'DimStatement',
  'DataStatement',
  'DefStatement',
  'DefBlockStatement',
  'ReadStatement',
  'RestoreStatement',
  'ChangeStatement',
  'LetStatement',
  'InputStatement',
  'InputTargetsStatement',
  'SleepStatement',
  'RandomizeStatement',
  'IfStatement',
  'InlineIfStatement',
  'GotoStatement',
  'GosubStatement',
  'OnStatement',
  'OnErrorStatement',
  'ResumeStatement',
  'ReturnStatement',
  'ForStatement',
  'Ma2LoopGuard',
  'NextStatement',
  'PrintStatement',
  'PrintUsingStatement',
  'RemStatement',
  'StopStatement',
  'EndStatement',
]);

/** Internal statement-form preflight and static function binding. */
export function preflightBasicPlusMa2Candidate(
  source: string,
  supplied?: readonly ParsedLine[],
  dialect: Dialect = 'native',
) {
  const candidate = validateBasicPlusMa2Candidate(source, supplied, dialect);
  for (const {statement} of candidate.instructions) {
    if (
      !candidateStatements.has(statement.type) ||
      (statement.type === 'ChangeStatement' && !statement.source.name.endsWith('$'))
    )
      throw new BasicSyntaxError(
        'UNSUPPORTED_MA2_STATEMENT',
        `Selected MA2 candidate does not support ${statement.type}`,
        statement.location.start,
        statement.location.label,
      );
  }
  return Object.freeze({
    ...candidate,
    functions: bindFunctions(candidate.instructions, candidate.blocks),
  });
}

function bindFunctions(
  instructions: readonly Instruction[],
  blocks: ReadonlyMap<NodeOf<'DefBlockStatement'>, Ma2BlockFunction>,
): ReadonlyMap<string, Ma2Function> {
  const definitions = new Map<string, Ma2Function>();
  for (const {statement} of instructions) {
    if (statement.type === 'LetStatement' && selectedMa2FunctionName.test(statement.target.name))
      throw new BasicSyntaxError(
        'UNSUPPORTED_MA2_FUNCTION',
        'Function-result assignment requires a matching block DEF',
        statement.target.location.start,
        statement.target.location.label,
      );
    if (statement.type !== 'DefStatement' && statement.type !== 'DefBlockStatement') continue;
    if (definitions.has(statement.name))
      throw new BasicSyntaxError(
        'DUPLICATE_FUNCTION',
        `Duplicate DEF for ${statement.name}`,
        statement.location.start,
        statement.location.label,
      );
    definitions.set(
      statement.name,
      statement.type === 'DefBlockStatement' ? blocks.get(statement)! : statement,
    );
  }
  for (const {statement} of instructions) {
    const pending: unknown[] = [statement];
    while (pending.length) {
      const node = pending.pop();
      if (node === null || typeof node !== 'object') continue;
      if ('type' in node && node.type === 'CallExpression') {
        const call = node as NodeOf<'CallExpression'>;
        const userFunction = selectedMa2FunctionName.test(call.name);
        if (statement.type === 'DefStatement' && (userFunction || call.name === 'RND'))
          throw new BasicSyntaxError(
            'UNSUPPORTED_MA2_FUNCTION',
            'Selected MA2 DEF bodies cannot call FN functions or RND',
            call.nameLocation.start,
            call.nameLocation.label,
          );
        if (userFunction && !definitions.has(call.name))
          throw new BasicSyntaxError(
            'UNDEFINED_FUNCTION',
            `No numbered DEF for ${call.name}`,
            call.nameLocation.start,
            call.nameLocation.label,
          );
      }
      for (const child of Object.values(node).reverse()) pending.push(child);
    }
  }
  return definitions;
}
