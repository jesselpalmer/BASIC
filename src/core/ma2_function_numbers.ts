import {BASIC_PLUS_WORD_MAXIMUM} from './basic_plus_words.ts';
import type {Expression} from './types.ts';

type Kind = 'float' | 'whole' | 'word';
export type Ma2FunctionNumberKinds = WeakMap<Expression, Kind>;

/** Mark whole expressions that can evaluate in either numeric mode. */
export function classifyMa2FunctionNumbers(
  expression: Expression,
  kinds: Ma2FunctionNumberKinds,
): void {
  const pending = [{node: expression, ready: false}];
  while (pending.length) {
    const {node, ready} = pending.pop()!;
    if (kinds.has(node)) continue;
    switch (node.type) {
      case 'GroupExpression':
      case 'UnaryExpression': {
        const child = node.type === 'GroupExpression' ? node.expression : node.argument;
        if (ready) kinds.set(node, kinds.get(child)!);
        else pending.push({node, ready: true}, {node: child, ready: false});
        break;
      }
      case 'BinaryExpression':
        if (ready) {
          const left = kinds.get(node.left)!;
          const right = kinds.get(node.right)!;
          kinds.set(
            node,
            left === 'float' || right === 'float'
              ? 'float'
              : left === 'word' || right === 'word'
                ? 'word'
                : 'whole',
          );
        } else {
          pending.push(
            {node, ready: true},
            {node: node.right, ready: false},
            {node: node.left, ready: false},
          );
        }
        break;
      case 'Ma2NumberLiteral':
        kinds.set(
          node,
          node.raw.endsWith('%')
            ? 'word'
            : /^\d+$/.test(node.raw) && Number(node.raw) <= BASIC_PLUS_WORD_MAXIMUM
              ? 'whole'
              : 'float',
        );
        break;
      case 'Variable':
        kinds.set(node, node.name.endsWith('%') ? 'word' : 'float');
        break;
      case 'CallExpression':
      case 'ArrayReference':
        if (ready)
          kinds.set(
            node,
            node.type === 'CallExpression' && node.name.endsWith('%') ? 'word' : 'float',
          );
        else {
          const operands = node.type === 'CallExpression' ? node.arguments : node.indices;
          pending.push({node, ready: true});
          for (const child of operands) pending.push({node: child, ready: false});
        }
        break;
      case 'StringLiteral':
      case 'NumberLiteral':
        kinds.set(node, 'float');
        break;
    }
  }
}
