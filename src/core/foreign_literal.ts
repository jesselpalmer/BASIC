import {isMa2LogicalOperator} from './basic_plus_words.ts';
import {isComparisonOperator, ma2ConditionContextError} from './comparison.ts';
import type {Expression, Location, NodeOf} from './types.ts';

export const ma2LiteralContextError = {
  code: 'UNSUPPORTED_NUMERIC_LITERAL',
  message: 'MA2 literals require a supported historical context',
};

type ForeignSyntax = Readonly<{code: string; message: string; location: Location}>;

function diagnosticLocation(location: Location | undefined): Location | undefined {
  const start = location?.start;
  return start &&
    Number.isFinite(start.line) &&
    Number.isFinite(start.column) &&
    Number.isFinite(start.offset)
    ? location
    : undefined;
}

/** Reject historical syntax without observing literal words or evaluating hosts. */
export function findForeignMa2Syntax(root: unknown): ForeignSyntax | null {
  const pending: unknown[] = [root];
  const visited = new Set<object>();
  let conditionFound = false;
  let conditionLocation: Location | undefined;
  while (pending.length) {
    const value = pending.pop();
    if (value === null || typeof value !== 'object' || visited.has(value)) continue;
    visited.add(value);
    if ('type' in value) {
      const node = value as Expression | NodeOf<'Ma2Condition'>;
      // Keep the existing literal diagnostic when the tree also uses a condition.
      if (node.type === 'Ma2NumberLiteral')
        return {...ma2LiteralContextError, location: node.location};
      if (
        node.type === 'Ma2Condition' ||
        (node.type === 'UnaryExpression' && node.operator === 'NOT') ||
        (node.type === 'BinaryExpression' &&
          (isMa2LogicalOperator(node.operator) || isComparisonOperator(node.operator)))
      ) {
        conditionFound = true;
        conditionLocation ??=
          diagnosticLocation(node.type === 'Ma2Condition' ? undefined : node.operatorLocation) ??
          diagnosticLocation(node.location);
      }
    }
    const children = Object.values(value);
    for (let index = children.length - 1; index >= 0; index--) pending.push(children[index]);
  }
  if (!conditionFound) return null;
  if (!conditionLocation)
    throw new TypeError(ma2ConditionContextError.message + ' (missing source location)');
  return {...ma2ConditionContextError, location: conditionLocation};
}
