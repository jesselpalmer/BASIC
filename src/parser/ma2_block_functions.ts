import {BasicSyntaxError} from '../core/diagnostic.ts';
import {
  maxMa2FunctionBodyNodes,
  type Ma2BlockAssignment,
  type Ma2BlockFunction,
} from '../core/ma2_function_numbers.ts';
import type {Expression, Location, NodeOf, ParsedLine} from '../core/types.ts';
import {selectedMa2FunctionName} from './lexical_policy.ts';

function fail(message: string, location: Location): never {
  throw new BasicSyntaxError('UNSUPPORTED_MA2_FUNCTION', message, location.start, location.label);
}

function checkBlockExpression(expression: Expression): void {
  const pending = [expression];
  while (pending.length) {
    const node = pending.pop()!;
    switch (node.type) {
      case 'BinaryExpression':
        pending.push(node.right, node.left);
        break;
      case 'UnaryExpression':
        pending.push(node.argument);
        break;
      case 'GroupExpression':
        pending.push(node.expression);
        break;
      case 'Variable':
        if (!node.name.endsWith('$')) break;
        return fail('Selected MA2 block DEF requires numeric scalar expressions', node.location);
      case 'Ma2NumberLiteral':
        break;
      case 'ArrayReference':
      case 'CallExpression':
      case 'NumberLiteral':
      case 'StringLiteral':
        return fail('Selected MA2 block DEF requires numeric scalar expressions', node.location);
    }
  }
}

/** Keep source lines intact while excluding function-only rows from ordinary flow. */
export function partitionMa2BlockFunctions(lines: readonly ParsedLine[]) {
  const executableLines: ParsedLine[] = [];
  const bodyLabels = new Set<number>();
  const blocks = new Map<NodeOf<'DefBlockStatement'>, Ma2BlockFunction>();
  let block: {
    header: NodeOf<'DefBlockStatement'>;
    assignments: Ma2BlockAssignment[];
    result: Expression | null;
  } | null = null;
  for (const line of lines) {
    const {statement} = line;
    if (statement.type === 'FnEndStatement') {
      if (!block) fail('FNEND requires an open block DEF', statement.location);
      if (!block.result)
        fail('Block DEF requires a function-result assignment', statement.location);
      blocks.set(
        block.header,
        Object.freeze({
          ...block.header,
          assignments: Object.freeze(block.assignments),
          expression: block.result,
        }),
      );
      bodyLabels.add(line.label);
      block = null;
      continue;
    }
    if (!block) {
      if (statement.type === 'DefBlockStatement')
        block = {header: statement, assignments: [], result: null};
      executableLines.push(line);
      continue;
    }
    bodyLabels.add(line.label);
    const statements = statement.type === 'StatementSequence' ? statement.statements : [statement];
    for (const member of statements) {
      if (
        member.type !== 'LetStatement' ||
        member.target.type !== 'Variable' ||
        member.target.name.endsWith('$') ||
        member.forModifier ||
        member.ifModifier
      )
        fail(
          'Selected MA2 block DEF permits only unmodified numeric scalar assignments',
          member.location,
        );
      if (block.result)
        fail(
          'The function-result assignment must be the last assignment in block DEF',
          member.location,
        );
      checkBlockExpression(member.expression);
      if (selectedMa2FunctionName.test(member.target.name)) {
        if (member.target.name !== block.header.name)
          fail('Function-result assignment must match its block DEF name', member.target.location);
        block.result = member.expression;
      } else {
        if (block.assignments.length === maxMa2FunctionBodyNodes - 1)
          fail('Selected MA2 block DEF exceeds the function body budget', member.location);
        block.assignments.push(
          Object.freeze({target: member.target, expression: member.expression}),
        );
      }
    }
  }
  if (block) fail('Block DEF requires a matching FNEND', block.header.location);
  return {executableLines, bodyLabels, blocks};
}
