import {expect, test} from 'bun:test';
import v4a from '../../docs/rsts-v4a-ma2-sqr-reference.json';
import v4b from '../../docs/rsts-v4b-sqr-reference.json';
import {BasicSyntaxError} from './diagnostic.ts';
import {basicPlusMa2SquareRoot, observeBasicPlusMa2} from './basic_plus_ma2_values.ts';
import {evaluateBasicPlusMa2Constant} from './evaluator.ts';
import Basic from './runtime.ts';

type Words = readonly [number, number];
const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

function capturedWords(reference: typeof v4a | typeof v4b, name: string): Words[] {
  const probe = reference.probes.find((candidate) => candidate.name === name);
  if (!probe) throw new Error(`Missing reference probe ${name}`);
  return Array.from(
    probe.output.matchAll(/^BYTES 4 +(\d+) +(\d+) +(\d+) +(\d+) *$/gm),
    ([, a, b, c, d]) => [Number(c) * 256 + Number(d), Number(a) * 256 + Number(b)],
  );
}

test.each([v4a, v4b])(
  'selected SQR matches zero, squares and adjacent values on $system',
  (reference) => {
    const exact = capturedWords(reference, 'zero-and-exact-squares');
    // The selected parser uses floating arguments, including for the archive's integer one.
    const squares = ['0.', '1.', '.25', '4.', '81.', '16777216.'];
    expect(exact).toHaveLength(squares.length);
    for (let index = 0; index < squares.length; index++)
      expect(evaluateBasicPlusMa2Constant(`SQR(${squares[index]})`)).toEqual({
        kind: 'value',
        value: {kind: 'ma2', words: exact[index]},
      });

    const adjacent = capturedWords(reference, 'adjacent-nonsquares');
    const expressions = ['2.-1./8388608.', '2.', '2.+1./4194304.'];
    expect(adjacent).toHaveLength(2 * expressions.length);
    for (let index = 0; index < expressions.length; index++) {
      const input = adjacent[2 * index];
      const expected = adjacent[2 * index + 1];
      expect(basicPlusMa2SquareRoot(input)).toEqual({kind: 'value', words: expected});
      expect(evaluateBasicPlusMa2Constant(`SQR(${expressions[index]})`)).toEqual({
        kind: 'value',
        value: {kind: 'ma2', words: expected},
      });
    }
  },
);

// Positive MA2 values expressed in units of the smallest stored place, 2^-151.
function storedMagnitude([high, low]: Words): bigint {
  return BigInt((128 + (high % 128)) * 65536 + low) << BigInt(Math.floor(high / 128) - 1);
}

function neighbor([high, low]: Words, direction: -1 | 1): Words {
  const encoding = high * 65536 + low + direction;
  return [Math.floor(encoding / 65536), encoding % 65536];
}

test('selected SQR falls between the exact rounding boundaries across stored exponents', () => {
  for (let exponent = 1; exponent <= 255; exponent++) {
    for (const fraction of [0, 1, 0xffff, 0x10000, 0x3fffff, 0x7ffffe, 0x7fffff]) {
      const input: Words = [exponent * 128 + Math.floor(fraction / 65536), fraction % 65536];
      const result = basicPlusMa2SquareRoot(input);
      if (result.kind !== 'value') throw new Error('Positive input must have a root');
      const magnitude = storedMagnitude(result.words);
      const lower = magnitude + storedMagnitude(neighbor(result.words, -1));
      const upper = magnitude + storedMagnitude(neighbor(result.words, 1));
      const radicand = storedMagnitude(input) << 153n; // Four times the input in squared units.
      expect(lower * lower < radicand && radicand < upper * upper).toBe(true);
    }
  }
});

test('selected SQR retains the code 54 continuation in the numeric result', () => {
  const [replacement] = capturedWords(v4a, 'untrapped-negative');
  const result = evaluateBasicPlusMa2Constant('1.+SQR(-4.)', {line: 5, offset: 50});
  expect(result).toMatchObject({
    kind: 'numeric-event',
    code: 54,
    reason: 'imaginary-square-root',
    continuation: {kind: 'ma2', words: replacement},
    location: {start: {line: 5, column: 4, offset: 53}},
  });
  if (result.kind !== 'numeric-event') throw new Error('Expected SQR event');
  expect(Object.isFrozen(result.continuation.words)).toBe(true);
  expect(evaluateBasicPlusMa2Constant('SQR(1/0)')).toMatchObject({
    kind: 'numeric-event',
    code: 61,
    location: {start: {column: 6}},
  });
});

test('selected SQR preserves unsupported operand encodings', () => {
  expect(basicPlusMa2SquareRoot([0, 0, 0, 0])).toEqual({
    kind: 'unsupported',
    reason: 'four-word-precision',
  });
  expect(basicPlusMa2SquareRoot([32768, 0])).toEqual({
    kind: 'unsupported',
    reason: 'signed-zero',
  });
  expect(basicPlusMa2SquareRoot([0, 1])).toEqual({
    kind: 'unsupported',
    reason: 'zero-exponent-fraction',
  });
});

test('selected programs evaluate SQR in stored assignments and PRINT expressions', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  const source = [
    '10 A=2.+1./4194304.',
    '20 A=SQR(A):B=SQR(SQR(81.))',
    '30 PRINT "ROOT="SQR(4.)',
    '40 END',
  ].join('\n');
  const expected = observeBasicPlusMa2(capturedWords(v4a, 'adjacent-nonsquares')[5]);
  if (expected.kind !== 'value') throw new Error('Invalid archive result');
  expect(basic.run(source).status).toBe('halted');
  expect(basic.variables).toEqual([
    {name: 'A', value: expected.value},
    {name: 'B', value: 3},
  ]);
  expect(output).toEqual(['ROOT= 2 \n']);
});

test('selected programs stop at a negative SQR before writing the assignment or continuing', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  const source = '10 A=7.\n20 PRINT "BEFORE"\n30 A=1.+SQR(-4.)\n40 PRINT "AFTER"\n50 END';
  expect(() => basic.run(source)).toThrow('MA2 numeric-event: 54');
  expect(basic.state).toMatchObject({
    status: 'error',
    diagnostic: {code: 'MA2_NUMERIC_EVENT', label: 30, line: 3, column: 9},
  });
  expect(basic.variables).toEqual([{name: 'A', value: 7}]);
  expect(output).toEqual(['BEFORE\n']);
});

test.each(['SQR()', 'SQR(1,2)', 'SQR', 'SQR(A$)', 'SQR(1%)', 'SQRT(4)'])(
  'selected preparation rejects unsupported square-root syntax %s',
  (expression) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    expect(() => basic.run(`10 PRINT "BEFORE"\n20 END\n30 A=${expression}`)).toThrow(
      BasicSyntaxError,
    );
    expect(basic.state.diagnostic?.label).toBe(30);
    expect(output).toEqual([]);
  },
);
