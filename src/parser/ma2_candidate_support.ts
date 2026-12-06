import {BasicSyntaxError} from '../core/diagnostic.ts';
import type {Dialect, ParsedLine, SimpleStatement} from '../core/types.ts';
import {validateBasicPlusMa2Candidate} from './ma2_candidate_validation.ts';

// Accepted syntax is deliberately narrower than the shared native AST. This
// gate checks every instruction, including unreachable lines, before a future
// statement executor can take ownership of a candidate.
const candidateStatements = new Set<SimpleStatement['type']>([
  'DimStatement',
  'DataStatement',
  'ReadStatement',
  'RestoreStatement',
  'ChangeStatement',
  'LetStatement',
  'InputStatement',
  'InputTargetsStatement',
  'SleepStatement',
  'RandomizeStatement',
  'IfStatement',
  'GotoStatement',
  'GosubStatement',
  'OnStatement',
  'ReturnStatement',
  'ForStatement',
  'NextStatement',
  'PrintStatement',
  'PrintUsingStatement',
  'RemStatement',
  'StopStatement',
  'EndStatement',
]);

/** Internal first-game statement-form preflight; semantic support is separate. */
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
  return candidate;
}
