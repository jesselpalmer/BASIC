import {
  historicalNumericIntrinsicNames,
  isSelectedMa2ErrorRegister,
  selectedMa2CharacterIntrinsics,
  selectedMa2StringSlices,
} from '../core/intrinsics.ts';

// Internal scanner conformance is deliberately separate from public Dialect.
// A token stream alone cannot supply a historical program's runtime semantics.
export type LexicalPolicy =
  'native' | 'basic-plus-1972-10' | 'selected-ma2' | 'altair-8k-4.0' | 'edusystem-30';

export type Ma2ConditionContext = 'statement' | 'modifier';

interface ScannerPolicy {
  readonly compact: boolean;
  readonly maximumLabel: number;
  readonly ma2: boolean;
  readonly eduSystem30?: true;
  readonly closeStringsAtLineEnd?: true;
  readonly conditionalPrint?: true;
  readonly rejectInlineData?: true;
  readonly blockFunctions?: true;
  readonly listContinuations?: true;
  readonly word: (
    source: string,
    index: number,
    ma2Condition?: Ma2ConditionContext,
  ) => HistoricalWord | undefined;
}

const native = Object.freeze({
  compact: false,
  maximumLabel: 65535,
  ma2: false,
  word: historicalWord,
});
const basicPlus = Object.freeze({
  compact: true,
  maximumLabel: 32767,
  ma2: true,
  word: historicalWord,
});
const selectedMa2 = Object.freeze({
  ...basicPlus,
  closeStringsAtLineEnd: true as const,
  conditionalPrint: true as const,
  rejectInlineData: true as const,
  blockFunctions: true as const,
  listContinuations: true as const,
  word: selectedMa2Word,
});
const altair = Object.freeze({compact: true, maximumLabel: 65535, ma2: false, word: altairWord});
const eduSystem30 = Object.freeze({...native, eduSystem30: true as const});

export function scannerPolicy(policy: LexicalPolicy = 'native'): ScannerPolicy {
  switch (policy) {
    case 'native':
      return native;
    case 'basic-plus-1972-10':
      return basicPlus;
    case 'selected-ma2':
      return selectedMa2;
    case 'altair-8k-4.0':
      return altair;
    case 'edusystem-30':
      return eduSystem30;
    default:
      throw new TypeError(`Unsupported internal lexical policy ${JSON.stringify(policy)}`);
  }
}

interface HistoricalWord {
  readonly word: string;
  readonly role: 'statement' | 'function' | 'delimiter' | 'logical' | 'unsupported';
}

// Appendix A.4 identifies unsupported statement words too. Reject them as
// complete words before trying to split them into compact names and keywords.
const words: readonly HistoricalWord[] = Object.freeze([
  ...[
    'LET',
    'PRINT',
    'INPUT',
    'IF',
    'GOTO',
    'GOSUB',
    'RETURN',
    'ON',
    'FOR',
    'NEXT',
    'DIM',
    'CHANGE',
    'DATA',
    'READ',
    'RESTORE',
    'SLEEP',
    'RANDOMIZE',
    'STOP',
    'END',
    'REM',
  ].map((word) => Object.freeze({word, role: 'statement' as const})),
  ...['THEN', 'ELSE', 'TO', 'STEP'].map((word) =>
    Object.freeze({word, role: 'delimiter' as const}),
  ),
  ...historicalNumericIntrinsicNames.map((word) =>
    Object.freeze({word, role: 'function' as const}),
  ),
  Object.freeze({word: 'TAB', role: 'function' as const}),
  ...[
    'IMAGE',
    'MAT',
    'DEF',
    'FNEND',
    'RANDOM',
    'OPEN',
    'CLOSE',
    'NAME',
    'KILL',
    'RESUME',
    'CHAIN',
    'UNLESS',
    'WHILE',
    'UNTIL',
    'WAIT',
    'LSET',
    'RSET',
    'FIELD',
    'GET',
    'PUT',
    'UNLOCK',
    'LINE',
    'USING',
    'ERROR',
  ].map((word) => Object.freeze({word, role: 'unsupported' as const})),
]);

function historicalWord(source: string, index: number): HistoricalWord | undefined {
  return matchWord(words, source, index);
}

function matchWord(
  inventory: readonly HistoricalWord[],
  source: string,
  index: number,
): HistoricalWord | undefined {
  return inventory.find(({word, role}) => {
    if (!source.startsWith(word, index)) return false;
    // Intrinsic matching is maximal. A reviewed identity cannot be a prefix of
    // an unsupported longer spelling such as LOG100, SQRT or SINH.
    const following = source[index + word.length];
    return role !== 'function' || following === undefined || !/[A-Za-z0-9$%]/.test(following);
  });
}

export const selectedMa2FunctionName = /^FN[A-Z]%?$/;

const selectedMa2Words: readonly HistoricalWord[] = [
  {word: 'DEF', role: 'statement'},
  {word: 'FNEND', role: 'statement'},
  {word: 'RESUME', role: 'statement'},
  ...selectedMa2CharacterIntrinsics.map((word) => ({word, role: 'function' as const})),
  ...selectedMa2StringSlices.map(({name}) => ({word: name, role: 'function' as const})),
];

const selectedMa2LogicalWords: readonly HistoricalWord[] = [
  'NOT',
  'AND',
  'OR',
  'XOR',
  'IMP',
  'EQV',
].map((word) => ({word, role: 'logical'}));
const compactMa2RegisterClause = /^(?:THEN|ELSE|IF|UNLESS|FOR|TO|STEP|GOTO|GO[ \t]+TO|GOSUB)/;
const compactMa2BinaryLogicalOperator = /^(?:AND|OR|XOR|IMP|EQV)/;

function selectedMa2Word(
  source: string,
  index: number,
  ma2Condition?: Ma2ConditionContext,
): HistoricalWord | undefined {
  // In a condition, compact ERROR starts with ERR followed by OR.
  if (!ma2Condition && source.startsWith('ERROR', index)) return {word: 'ERROR', role: 'delimiter'};
  const prefix = source.slice(index, index + 3);
  const errorRegister = isSelectedMa2ErrorRegister(prefix);
  if (errorRegister || prefix === 'RND') {
    const following = source.slice(index + 3);
    if (
      (ma2Condition && compactMa2BinaryLogicalOperator.test(following)) ||
      (prefix === 'RND' && ma2Condition === 'modifier' && following.startsWith('FOR')) ||
      (errorRegister &&
        (!/[A-Za-z0-9$%]/.test(following[0] ?? '') || compactMa2RegisterClause.test(following)))
    )
      return {word: prefix, role: 'function'};
  }
  const end = index + (source[index + 3] === '%' ? 4 : 3);
  const name = source.slice(index, end);
  if (selectedMa2FunctionName.test(name) && !/[A-Za-z0-9$%]/.test(source[end] ?? ''))
    return {word: name, role: 'function'};
  return (
    (ma2Condition ? matchWord(selectedMa2LogicalWords, source, index) : undefined) ??
    matchWord(selectedMa2Words, source, index) ??
    historicalWord(source, index)
  );
}

const altairExtraWords: readonly HistoricalWord[] = [
  {word: 'CHR$', role: 'function'},
  {word: 'RUN', role: 'statement'},
  {word: 'CHANGE', role: 'unsupported'},
  {word: 'STOP', role: 'unsupported'},
];

function altairWord(source: string, index: number): HistoricalWord | undefined {
  return (
    altairExtraWords.find(({word}) => source.startsWith(word, index)) ??
    historicalWord(source, index)
  );
}
