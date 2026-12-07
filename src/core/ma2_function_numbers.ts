import {BASIC_PLUS_WORD_MAXIMUM} from './basic_plus_words.ts';
import {isSelectedMa2ErrorRegister, isSelectedMa2StringNumber} from './intrinsics.ts';
import type {Expression, NodeOf} from './types.ts';

export const maxMa2FunctionBodyNodes = 4096;

export interface Ma2BlockAssignment {
  readonly target: NodeOf<'Variable'>;
  readonly expression: Expression;
}

export type Ma2BlockFunction = NodeOf<'DefBlockStatement'> & {
  readonly assignments: readonly Ma2BlockAssignment[];
  readonly expression: Expression;
};

export type Ma2Function = NodeOf<'DefStatement'> | Ma2BlockFunction;

export type Ma2WordLiterals = WeakSet<NodeOf<'Ma2NumberLiteral'>>;

/** Word tokens switch subsequent whole literals to signed-word arithmetic. */
export function markMa2WordLiterals(
  expressions: readonly Expression[],
  literals: Ma2WordLiterals,
): void {
  const pending = expressions.toReversed();
  let wordMode = false;
  while (pending.length) {
    const node = pending.pop()!;
    switch (node.type) {
      case 'BinaryExpression':
        pending.push(node.right, node.left);
        break;
      case 'GroupExpression':
        pending.push(node.expression);
        break;
      case 'UnaryExpression':
        pending.push(node.argument);
        break;
      case 'CallExpression':
        wordMode ||=
          node.name.endsWith('%') ||
          isSelectedMa2ErrorRegister(node.name) ||
          isSelectedMa2StringNumber(node.name);
        pending.push(...node.arguments.toReversed());
        break;
      case 'ArrayReference':
        pending.push(...node.indices.toReversed());
        break;
      case 'Variable':
        wordMode ||= node.name.endsWith('%');
        break;
      case 'Ma2NumberLiteral':
        if (node.raw.endsWith('%')) wordMode = true;
        else if (wordMode && /^\d+$/.test(node.raw) && Number(node.raw) <= BASIC_PLUS_WORD_MAXIMUM)
          literals.add(node);
        break;
      case 'StringLiteral':
      case 'NumberLiteral':
        break;
    }
  }
}
