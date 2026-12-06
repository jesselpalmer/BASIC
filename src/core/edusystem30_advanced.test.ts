import assert from 'node:assert/strict';
import {expect, test} from 'bun:test';
import logarithmReference from '../../docs/edusystem30-log-reference.json';
import exponentialReference from '../../docs/edusystem30-exp-reference.json';
import reference from '../../docs/edusystem30-roots-reference.json';
import {Basic, BasicRuntimeError, BasicSyntaxError, parseProgram} from '../index.ts';
import {eduSystem30Exponential, eduSystem30Logarithm} from './edusystem30_advanced.ts';
import {
  eduSystem30FromNumber,
  eduSystem30Integer,
  evaluateEduSystem30Arithmetic,
  observeEduSystem30,
  parseEduSystem30Input,
  type EduSystem30FloatingValue,
} from './edusystem30_floating.ts';
import {formatEduSystem30Number} from './edusystem30_format.ts';

const options = {dialect: 'edusystem-30'} as const;

function words({exponent, significand}: EduSystem30FloatingValue): string[] {
  return [BigInt(exponent), significand >> 12n, significand].map((word) =>
    (word & 0o7777n).toString(8).padStart(4, '0'),
  );
}

async function run(source: string, input: string, resultName: string) {
  let output = '';
  const basic = new Basic(
    {readLine: () => Promise.resolve(input), write: (text) => (output += text)},
    options,
  );
  await basic.runAsync(source);
  const result = basic.variables.find(({name}) => name === resultName)?.value;
  assert(typeof result === 'number');
  return {output, result: words(eduSystem30FromNumber(result))};
}

test('EDUSYSTEM-30 SQR matches the archive at stored word precision', async () => {
  for (const sample of reference.squareRoot.observations) {
    if (sample.input.startsWith('-')) continue;
    expect(await run('10 INPUT A\n20 P=SQR(A)\n30 PRINT P\n40 END', sample.input, 'P')).toEqual({
      output: sample.output,
      result: sample.words.P,
    });
  }
});

test('EDUSYSTEM-30 bounded ^ matches the archive at stored word precision', async () => {
  for (const sample of reference.power.observations) {
    expect(await run('10 INPUT A,P\n20 C=A^P\n30 PRINT C\n40 END', sample.input, 'C')).toEqual({
      output: sample.output,
      result: sample.words.C,
    });
  }
});

test('EDUSYSTEM-30 SQR reports a source-located domain error before printing', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  assert.throws(
    () => basic.run('10 PRINT "VALUE";SQR(-4)\n20 END'),
    (error) =>
      error instanceof BasicRuntimeError &&
      error.diagnostic.code === 'NUMERIC_DOMAIN' &&
      error.diagnostic.label === 10,
  );
  expect(writes).toEqual([]);
});

test.each(['2^(-1)', '2^.5', '2^(1E-400)', '2^21', '0^0'])(
  'EDUSYSTEM-30 rejects unsupported evaluated power %s before printing',
  (expression) => {
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, options);
    assert.throws(
      () => basic.run(`10 PRINT "VALUE";${expression}\n20 END`),
      (error) =>
        error instanceof BasicRuntimeError &&
        error.diagnostic.code === 'NUMERIC_DOMAIN' &&
        error.diagnostic.label === 10,
    );
    expect(writes).toEqual([]);
  },
);

test('EDUSYSTEM-30 rejects unadmitted SQR arities at preparation', () => {
  for (const expression of ['SQR()', 'SQR(1,2)']) {
    expect(() => parseProgram(`10 END\n20 PRINT ${expression}\n30 END`, options)).toThrow(
      BasicSyntaxError,
    );
  }
});

test('EDUSYSTEM-30 EXP matches the archived INPUT, arithmetic, and PRINT words', () => {
  for (const sample of exponentialReference.observations) {
    const argument = parseEduSystem30Input(sample.input);
    expect(words(argument)).toEqual(sample.words.A);
    const result = eduSystem30Exponential(argument);
    expect(words(result)).toEqual(sample.words.P);
    expect(formatEduSystem30Number(result) + '\n').toEqual(sample.output);
  }
});

test.each([-701, 701, 2 ** -1001, -(2 ** -1001)])(
  'EDUSYSTEM-30 EXP rejects a stored argument of %s',
  (argument) => {
    expect(() => eduSystem30Exponential(eduSystem30FromNumber(argument))).toThrow(RangeError);
  },
);

test.each(['701', '1E-400'])('EDUSYSTEM-30 EXP reports %s at the source before printing', (arg) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  assert.throws(
    () => basic.run(`10 PRINT "VALUE";EXP(${arg})\n20 END`),
    (error) =>
      error instanceof BasicRuntimeError &&
      error.diagnostic.code === 'NUMERIC_DOMAIN' &&
      error.diagnostic.label === 10,
  );
  expect(writes).toEqual([]);
});

test('EDUSYSTEM-30 rejects unadmitted EXP arities without reserving the native variable name', () => {
  for (const expression of ['EXP()', 'EXP(1,2)']) {
    expect(() => parseProgram(`10 PRINT ${expression}\n20 END`, options)).toThrow(BasicSyntaxError);
  }
  const basic = new Basic();
  basic.run('10 EXP=2\n20 END');
  expect(basic.variables).toEqual([{name: 'EXP', value: 2}]);
});

test('EDUSYSTEM-30 LOG matches the archived INPUT, arithmetic, and PRINT words', () => {
  for (const sample of logarithmReference.observations) {
    const argument = parseEduSystem30Input(sample.input);
    expect(words(argument)).toEqual(sample.words.A);
    const result = eduSystem30Logarithm(argument);
    expect(words(result)).toEqual(sample.words.P);
    expect(formatEduSystem30Number(result) + '\n').toEqual(sample.output);
  }
});

test('EDUSYSTEM-30 LOG rejects zero and preserves the GUESS power-of-two benchmark', () => {
  expect(() => eduSystem30Logarithm(eduSystem30FromNumber(0))).toThrow(RangeError);
  const logTwo = eduSystem30Logarithm(eduSystem30FromNumber(2));
  for (const [limit, expected] of [
    [1, 1],
    [7, 3],
    [8, 4],
    [31, 5],
    [32, 6],
    [100, 7],
  ]) {
    const logLimit = eduSystem30Logarithm(eduSystem30FromNumber(limit));
    const ratio = evaluateEduSystem30Arithmetic('/', logLimit, logTwo);
    expect(observeEduSystem30(eduSystem30Integer(ratio)) + 1).toBe(expected);
  }
});

test.each(['0', '6E-617'])(
  'EDUSYSTEM-30 LOG reports %s at the source before printing',
  (argument) => {
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, options);
    assert.throws(
      () => basic.run(`10 PRINT "VALUE";LOG(${argument})\n20 END`),
      (error) =>
        error instanceof BasicRuntimeError &&
        error.diagnostic.code === 'NUMERIC_DOMAIN' &&
        error.diagnostic.label === 10 &&
        error.diagnostic.column === 18,
    );
    expect(writes).toEqual([]);
  },
);

test('LOG requires one selected argument and remains a native variable name', () => {
  for (const expression of ['LOG()', 'LOG(1,2)']) {
    expect(() => parseProgram(`10 PRINT ${expression}\n20 END`, options)).toThrow(BasicSyntaxError);
  }
  const basic = new Basic();
  basic.run('10 LOG=2\n20 END');
  expect(basic.variables).toEqual([{name: 'LOG', value: 2}]);
});

test.each(['edusystem-30', 'edusystem-30-mark'] as const)(
  '%s SGN matches the archived negative, zero and positive output',
  (dialect) => {
    const source = '10 PRINT SGN(-.5);SGN(0);SGN(.5)\n20 END';
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    basic.run(parseProgram(source, {dialect}));
    expect(writes.join('')).toBe('-1  0  1 \n');
  },
);

test('EDUSYSTEM-30 SGN uses the stored sign before host-number observation', () => {
  const source =
    '10 A=SGN(1E-400)\n20 B=SGN(-1E-400)\n30 C=SGN(1-1)\n' + '40 PRINT "S=" SGN(A+B+C)\n50 END';
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  basic.run(source);
  expect(basic.variables).toEqual([
    {name: 'A', value: 1},
    {name: 'B', value: -1},
    {name: 'C', value: 0},
  ]);
  expect(writes.join('')).toBe('S= 0 \n');
});

test.each(['SGN', 'SGN()', 'SGN(1,2)', 'SGN("1")'])(
  'EDUSYSTEM-30 rejects %s even on an unreachable line',
  (expression) => {
    expect(() => parseProgram(`10 END\n20 PRINT ${expression}\n30 END`, options)).toThrow(
      BasicSyntaxError,
    );
  },
);

test('SGN preserves native scalar and array names and remains unavailable to other profiles', () => {
  const source = '10 DIM SGN(1)\n20 SGN=3\n30 SGN(1)=4\n40 PRINT SGN;SGN(1)\n50 END';
  const writes: string[] = [];
  new Basic({write: (text) => writes.push(text)}).run(source);
  expect(writes.join('')).toBe('34\n');

  for (const dialect of ['basic-plus-v4a12-ma2', 'altair-8k-4.0'] as const)
    expect(() => parseProgram('10 PRINT SGN(1)\n20 END', {dialect})).toThrow(BasicSyntaxError);
});
