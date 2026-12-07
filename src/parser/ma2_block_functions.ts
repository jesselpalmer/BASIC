import {BasicSyntaxError} from '../core/diagnostic.ts';
import {
  maxMa2FunctionBodyNodes,
  type Ma2BlockAssignment,
  type Ma2BlockFunction,
} from '../core/ma2_function_numbers.ts';
import type {Expression, Location, NodeOf, ParsedLine, Statement} from '../core/types.ts';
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

type Ma2BlockBody = {
  assignments: Ma2BlockAssignment[];
  result: Expression | null;
};

function appendBodyRow(statement: Statement, body: Ma2BlockBody, functionName?: string): void {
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
    if (body.result)
      fail(
        'The function-result assignment must be the last assignment in block DEF',
        member.location,
      );
    checkBlockExpression(member.expression);
    if (selectedMa2FunctionName.test(member.target.name)) {
      if (functionName !== undefined && member.target.name !== functionName)
        fail('Function-result assignment must match its block DEF name', member.target.location);
      body.result = member.expression;
    } else {
      if (body.assignments.length === maxMa2FunctionBodyNodes - 1)
        fail('Selected MA2 block DEF exceeds the function body budget', member.location);
      body.assignments.push(Object.freeze({target: member.target, expression: member.expression}));
    }
  }
}

/** The surrounding header can be entered later, but this entire row must fit a block. */
export function validateMa2BlockDraft(statement: Statement): void {
  appendBodyRow(statement, {assignments: [], result: null});
}

/** Keep source lines intact while excluding function-only rows from ordinary flow. */
export function partitionMa2BlockFunctions(lines: readonly ParsedLine[]) {
  const executableLines: ParsedLine[] = [];
  const bodyLabels = new Set<number>();
  const blocks = new Map<NodeOf<'DefBlockStatement'>, Ma2BlockFunction>();
  let block: (Ma2BlockBody & {header: NodeOf<'DefBlockStatement'>}) | null = null;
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
    appendBodyRow(statement, block, block.header.name);
  }
  if (block) fail('Block DEF requires a matching FNEND', block.header.location);
  return {executableLines, bodyLabels, blocks};
}
