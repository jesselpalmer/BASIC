import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4b-def-fn-reference.json' with {type: 'json'};
import rngReference from '../../docs/rsts-v4a-ma2-rng-reference.json' with {type: 'json'};
import {parseLine, parseProgram} from '../parser/parser.ts';
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

test.each(reference.probes.slice(0, 3))('selected DEF FN reproduces $name', (probe) => {
  const source = probe.source.join('\n') + '\n';
  const program = parseProgram(source, options);
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);

  expect(basic.run(program).status).toBe('halted');
  expect(program.source).toBe(probe.listing);
  expect(basic.activeSource).toBe(source);
  expect(output.join('')).toBe(probe.output);
});

test('selected DEF is a numbered no-op and shares MA2 arithmetic and array reads', () => {
  const source = [
    '  40PRINT "V="FNA(FNA(X));X;FNB(16777216)',
    '10 DEF FNB(X)=(X+1)-X',
    '20 X=3:X(2)=5',
    '30DEFFNA(X)=X+X(2)+G',
    '50END',
    '',
  ].join('\r\n');
  const program = parseProgram(source, options);
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);

  expect(program.source).toBe(source);
  expect(program.lines[2].statement).toMatchObject({
    type: 'DefStatement',
    name: 'FNA',
    parameter: {name: 'X'},
    location: {label: 30, start: {line: 4, column: 3}},
  });
  expect(basic.reset(program).nextLocation?.label).toBe(10);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.variables).toEqual([]);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(30);
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(basic.step().nextLocation?.label).toBe(50);
  expect(basic.step().status).toBe('halted');
  expect(output).toEqual(['V= 13  3  2 \n']);
  expect(basic.variables).toEqual([{name: 'X', value: 3}]);
});

test('selected calls evaluate even an unused argument exactly once before the body', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  const source = '10 PRINT FNA(RND);RND*32768\n20 END\n30 DEF FNA(X)=7';
  const secondDraw = rngReference.scaledDefaultValues[1];
  expect(basic.run(source).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output).toEqual([` 7  ${secondDraw} \n`, ` 7  ${secondDraw} \n`]);
  expect(basic.variables).toEqual([]);
});

test('selected function numeric events use the body location and leave caller state intact', () => {
  const source = '10 X=12\n20 PRINT FNA(X+2);X\n30 END\n40 DEF FNA(X)=1/(X-X)';
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);

  expect(() => basic.run(source)).toThrow('MA2 numeric-event: 61');
  expect(basic.state).toMatchObject({
    status: 'error',
    diagnostic: {code: 'MA2_NUMERIC_EVENT', label: 40, line: 4, column: 16},
  });
  expect(basic.variables).toEqual([{name: 'X', value: 12}]);
  expect(output).toEqual([]);
  expect(basic.run(source.replace('1/(X-X)', 'X+1')).status).toBe('halted');
  expect(output).toEqual([' 15  12 \n']);
});

test.each(['+', ';'])(
  'selected function work is bounded across calls separated by %s',
  (separator) => {
    const body = '+X' + '+0'.repeat(127);
    const calls = Array<string>(16).fill('FNA(1)').join('+');
    const excessivePrint = `40 PRINT ${calls}${separator}FNA(1)`;
    const source = [
      `10 DEF FNA(X)=${body}`,
      `20 PRINT ${calls}`,
      `30 PRINT ${calls}`,
      excessivePrint,
      '50 END',
    ].join('\n');
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);

    expect(basic.reset(source).nextLocation?.label).toBe(10);
    expect(basic.step().nextLocation?.label).toBe(20);
    expect(basic.step().nextLocation?.label).toBe(30);
    expect(basic.step().nextLocation?.label).toBe(40);
    expect(() => basic.step()).toThrow('4096 function body expression nodes');
    expect(basic.state.diagnostic).toMatchObject({
      code: 'FUNCTION_LIMIT',
      label: 40,
      line: 4,
      column: excessivePrint.lastIndexOf('FNA') + 1,
    });
    expect(output).toEqual([' 16 \n', ' 16 \n']);
    expect(basic.variables).toEqual([]);
  },
);

test('selected function work resets for the async SLEEP instruction', async () => {
  const body = '+X' + '+0'.repeat(127);
  const calls = Array<string>(16).fill('FNA(1)').join('+');
  const source = `10 DEF FNA(X)=${body}\n20 A=${calls}\n30 SLEEP(FNA(1))\n40 END`;
  const waits: number[] = [];
  const basic = new Basic(
    {wait: (milliseconds) => (waits.push(milliseconds), Promise.resolve())},
    options,
  );

  expect((await basic.runAsync(source, {instructionLimit: 4})).status).toBe('halted');
  expect(waits).toEqual([1000]);
  expect(basic.variables).toEqual([{name: 'A', value: 16}]);
});

test.each([
  ['40 A(FNE(2))=1', 'UNDEFINED_FUNCTION', 40],
  ['40 DEF FNA(X)=X\n50 DEF FNA(Y)=Y', 'DUPLICATE_FUNCTION', 50],
  ['40 DEF FNA(X)=FNA(X)', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=FNB(X)\n50 DEF FNB(Y)=Y+1', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=X+RND', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=X+B$', 'UNSUPPORTED_EXPRESSION', 40],
  ['40 DEF FNA(X)=X\n50 PRINT FNA("A")', 'UNSUPPORTED_EXPRESSION', 50],
] as const)(
  'selected preflight rejects dead function source %s before effects',
  async (tail, code, label) => {
    const effects: string[] = [];
    const basic = new Basic(
      {
        write: (text) => effects.push(text),
        readLine: () => {
          effects.push('input');
          return Promise.resolve('0');
        },
      },
      options,
    );
    const failure = await basic
      .runAsync(`10 PRINT "EARLY"\n20 INPUT X\n30 END\n${tail}`)
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({diagnostic: {code, label}});
    expect(effects).toEqual([]);
  },
);

test.each([
  'DEF FNA(X)',
  'FNEND',
  'DEF FNA()=1',
  'DEF FNA(X,Y)=X',
  'DEF FNA(X$)=1',
  'DEF FNA(X%)=1',
  'DEF FNA(X1)=X1',
  'DEF FNA1(X)=X',
  'DEF FNA$(X)=X',
  'DEF FNA(X)=X:PRINT 1',
  'PRINT 1:DEF FNA(X)=X',
  'PRINT FNA()',
  'PRINT FNA(1,2)',
])('selected syntax gates %s', (form) => {
  expect(() => parseLine(`10 ${form}`, options)).toThrow();
});

test('selected DEF rejects a reserved intrinsic at its source token', () => {
  try {
    parseLine('10 DEF ABS(X)=X', options);
    throw new Error('Expected DEF to reject a reserved intrinsic');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {code: 'UNSUPPORTED_MA2_FUNCTION', label: 10, line: 1, column: 8},
    });
  }
});

test('selected parseLine permits forward edits and native retains FN array names', () => {
  expect(parseLine('10 PRINT FNA(2)', options)?.statement).toMatchObject({
    type: 'PrintStatement',
    items: [{type: 'CallExpression', name: 'FNA'}],
  });
  expect(() => parseProgram('10 PRINT FNA(2)\n20 END', options)).toThrow('No numbered DEF for FNA');
  expect(() => parseLine('10 DEF FNA(X)=X')).toThrow();
  const output: string[] = [];
  const native = new Basic({write: (text) => output.push(text)});
  expect(native.run('10 DIM FNA(2)\n20 FNA(2)=6\n30 PRINT FNA(2)\n40 END').status).toBe('halted');
  expect(output).toEqual(['6\n']);
});
