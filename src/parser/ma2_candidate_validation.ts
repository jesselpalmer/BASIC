import {BasicSyntaxError} from '../core/diagnostic.ts';
import {selectedMa2ArrayDeclarations, validateArrays} from '../core/array_declarations.ts';
import {validateDispatch} from '../core/dispatch.ts';
import {programInstructions} from '../core/instructions.ts';
import {pairLoops} from '../core/loops.ts';
import type {Dialect, NodeOf, ParsedLine} from '../core/types.ts';
import {freezeTree} from './program_validation.ts';
import {parseBasicPlusMa2Candidate} from './parser.ts';
import {sameTree} from './canonical_tree.ts';
import {partitionMa2BlockFunctions} from './ma2_block_functions.ts';

/** Internal syntax snapshot; this does not authorize any statement to execute. */
export function validateBasicPlusMa2Candidate(
  source: string,
  supplied?: readonly ParsedLine[],
  dialect: Dialect = 'native',
) {
  if (typeof source !== 'string') throw new TypeError('Expected candidate source');
  // Reparse the exact source rather than trusting caller-owned word values,
  // locations, descendants or dialect metadata. The resulting tree is detached.
  const lines = parseBasicPlusMa2Candidate(source, dialect);
  if (supplied !== undefined && !sameTree(lines, supplied))
    throw new TypeError('Supplied candidate tree disagrees with its source');

  const labels = new Set<number>();
  for (const line of lines) {
    if (labels.has(line.label))
      throw new BasicSyntaxError(
        'DUPLICATE_LABEL',
        `Duplicate line label ${line.label}`,
        line.location.start,
        line.label,
      );
    labels.add(line.label);
  }
  const {executableLines, bodyLabels, blocks} = partitionMa2BlockFunctions(lines);
  const instructions = programInstructions(executableLines, {ma2StatementModifiers: true});
  for (const {statement} of instructions) {
    let targets: readonly NodeOf<'NumberLiteral'>[] = [];
    if (statement.type === 'OnStatement') {
      validateDispatch(statement);
      targets = statement.targets;
    } else if (
      statement.type === 'GotoStatement' ||
      statement.type === 'GosubStatement' ||
      statement.type === 'IfStatement'
    ) {
      targets = [statement.target];
    } else if (statement.type === 'OnErrorStatement' || statement.type === 'ResumeStatement') {
      if (statement.target && statement.target.value !== 0) targets = [statement.target];
    } else if (statement.type === 'InlineIfStatement') {
      targets = [statement.consequent, statement.alternate].filter(
        (node) => node?.type === 'NumberLiteral',
      );
    }
    for (const target of targets) {
      if (bodyLabels.has(target.value))
        throw new BasicSyntaxError(
          'UNSUPPORTED_MA2_FUNCTION',
          'Transfers into a block DEF body or FNEND are unsupported',
          target.location.start,
          statement.location.label,
        );
      if (!labels.has(target.value))
        throw new BasicSyntaxError(
          'MISSING_TARGET',
          `No line label ${target.value}`,
          target.location.start,
          statement.location.label,
        );
    }
  }
  const loopPairs = pairLoops(instructions);
  const arrayDeclarations = selectedMa2ArrayDeclarations(lines);
  validateArrays(lines, arrayDeclarations);
  return freezeTree({
    kind: 'ma2-candidate-syntax' as const,
    source,
    lines,
    instructions,
    blocks,
    loopPairs,
    arrayDeclarations,
  });
}
