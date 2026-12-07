import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4b-def-fn-reference.json' with {type: 'json'};
import typedReference from '../../docs/rsts-v4a-ma2-def-fn-reference.json' with {type: 'json'};
import rngReference from '../../docs/rsts-v4a-ma2-rng-reference.json' with {type: 'json'};
import {parseLine, parseProgram} from '../parser/parser.ts';
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
const typedProbe = (name: string) => typedReference.probes.find((probe) => probe.name === name)!;

test.each(reference.probes.slice(0, 4))('selected DEF FN reproduces $name', (probe) => {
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
  'INTEXP',
  'CASTEX',
  'LATNUM',
  'NUMBEF',
  'WORDS',
  'NEGOVF',
  'DIVOVF',
  'SAME',
  'UNTSLT',
  'COMP',
  'CMPCTX',
  'ARRCTX',
  'SLCCTX',
  'STRCTX',
])('selected numeric expression functions reproduce archived V4A %s', (name) => {
  const probe = typedProbe(name);
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);

  expect(basic.run(probe.listing).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(basic.activeSource).toBe(probe.listing);
  expect(output.join('')).toBe(probe.runs.join('').replaceAll('\r\n', '\n'));
});

test('numeric result suffixes bind separate names and promote arguments as archived', () => {
  const basic = new Basic({}, options);
  const source = [
    '10 DEF FNB(X)=X+.5',
    '20 DEF FNB%(I%)=I%+2%',
    '30 A=FNB(3):B=FNB%(3%):C=FNB(2%)',
    '40 D=FNE(3%):E=FNE(3.75)',
    '50 DEF FNE(I%)=I%/2%+.5',
    '60 END',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(basic.variables).toEqual([
    {name: 'A', value: 3.5},
    {name: 'B', value: 5},
    {name: 'C', value: 2.5},
    {name: 'D', value: 1.5},
    {name: 'E', value: 1.5},
  ]);
});

test('numeric expressions follow word mode through groups and floating operations', () => {
  const basic = new Basic({}, options);
  const source = [
    '10 A=3/2:B=FNA%(3)/2:C=FNA%(3)/2.0:D=FNA%(3)/2E0',
    '20 E=FNA%(32767)+1:F=FNA%(32767)+(1):G=FNA%(32767)+(+1):H=FNA%(32767)+(-1)',
    '30 I=FNA%(32767)+(1+1):J=FNA%(32767)+(1.0+1):K=FNA%(32767)+0.99999',
    '40 L=FNA%(32767)+1.0:M=FNA%(32767)+1E0:N=32767+1',
    '50 O=ABS(FNA%(32767))+1:P=INT(FNA%(32767))+1:Q=SGN(FNA%(32767))/2',
    '60 R=SQR(FNA%(4)):S=FNA%(32767)+FNA%(1):T=FNA%(32767)+32768',
    '70 U=FNA%(FNA%(9)/2):V=FNA%(32767)+(1+FNA%(1))',
    '80 W=FNA%(3/2*2):X=FNB(3/2*2):Y=FNA%(3/2*2.0)',
    '90 Z=(FNA%(32767)+1)+.5',
    '100 END',
    '110 DEF FNA%(I%)=I%',
    '120 DEF FNB(I)=I',
  ].join('\n');
  const expected = [
    1.5, 1, 1.5, 1.5, -32768, -32768, -32768, 32766, -32767, 32769, 32768, 32768, 32768, 32768,
    32768, 32768, 0.5, 2, -32768, 65535, 4, -32767, 2, 3, 2, -32767.5,
  ];
  expect(basic.run(source).status).toBe('halted');
  expect(basic.variables).toEqual(
    expected.map((value, index) => ({name: String.fromCharCode(65 + index), value})),
  );
});

test.each(['ORDER', 'ARGCTX', 'MODEFX', 'DEFCTX'])(
  'stored numeric values and terminal output match archived V4A %s',
  (name) => {
    const {listing, runs} = typedProbe(name);
    let assignments = 0;
    const source = listing.replace(
      /^(\d+) PRINT ([^\r]+)$/gm,
      (_, label: string, items: string) =>
        `${label} ${items
          .split(';')
          .map((item) => `${String.fromCharCode(65 + assignments++)}=${item}`)
          .join(':')}`,
    );
    // Compare stored results independently of terminal rounding.
    const expected = runs[0].trim().split(/\s+/).map(Number);
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, options);
    expect(basic.run(source).status).toBe('halted');
    expect(basic.variables).toEqual(
      expected.map((value, index) => ({name: String.fromCharCode(65 + index), value})),
    );

    expect(basic.run(listing).status).toBe('halted');
    expect(writes.join('')).toBe(runs[0].replaceAll('\r\n', '\n'));
    writes.length = 0;
    expect(basic.run().status).toBe('halted');
    expect(writes.join('')).toBe(runs[1].replaceAll('\r\n', '\n'));
  },
);

test('word results address normal numeric array elements', () => {
  const basic = new Basic({}, options);
  expect(
    basic.run(
      [
        '10 DEF FNA%(I%)=I%',
        '20 DIM X(2)',
        '30 X(FNA%(2))=7',
        '40 A=X(FNA%(2)):B=FNA%(X(2)-1.5)',
        '50 END',
      ].join('\n'),
    ).status,
  ).toBe('halted');
  expect(basic.variables).toEqual([
    {name: 'A', value: 7},
    {name: 'B', value: 5},
  ]);
});

test.each([
  ['ARGOVF', 'MA2_INTEGER_CONVERSION', 20, '32768'],
  ['RETOVF', 'MA2_INTEGER_CONVERSION', 50, '32768'],
  ['DIVZER', 'MA2_NUMERIC_EVENT', 50, '/'],
] as const)(
  'typed %s stops at the selected failing expression without later output',
  (name, code, label, at) => {
    const probe = typedProbe(name);
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    const row = probe.listing.split('\r\n').find((line) => line.startsWith(`${label} `))!;

    expect(() => basic.run(probe.listing)).toThrow();
    expect(basic.state.diagnostic).toMatchObject({code, label, column: row.indexOf(at) + 1});
    expect(output).toEqual(['BEFORE\n']);
    expect(basic.variables).toEqual([]);
  },
);

test.each([
  ['40 A(FNE(2))=1', 'UNDEFINED_FUNCTION', 40],
  ['40 DEF FNA(X)=X\n50 DEF FNA(Y)=Y', 'DUPLICATE_FUNCTION', 50],
  ['40 DEF FNA(X)=FNA(X)', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=FNB(X)\n50 DEF FNB(Y)=Y+1', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=X+RND', 'UNSUPPORTED_MA2_FUNCTION', 40],
  ['40 DEF FNA(X)=X+B$', 'UNSUPPORTED_EXPRESSION', 40],
  ['40 DEF FNA(X)=X\n50 PRINT FNA("A")', 'UNSUPPORTED_EXPRESSION', 50],
  ['40 DEF FNA%(I%)="RESULT"', 'UNSUPPORTED_EXPRESSION', 40],
  ['40 DEF FNA%(I%)=I%\n50 PRINT FNA%("A")', 'UNSUPPORTED_EXPRESSION', 50],
  ['40 DEF FNA%(I%)=I%\n50 DEF FNA%(J%)=J%', 'DUPLICATE_FUNCTION', 50],
  ['40 DEF FNA(X)=X\n50 PRINT FNA%(2%)', 'UNDEFINED_FUNCTION', 50],
  ['40 DEF FNA%(X%)=FNB%(X%)\n50 DEF FNB%(Y%)=Y%', 'UNSUPPORTED_MA2_FUNCTION', 40],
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
  'DEF FNA(X):X=1',
  'FNEND:PRINT 1',
  'DEF FNA()=1',
  'DEF FNA(X,Y)=X',
  'DEF FNA(X$)=1',
  'DEF FNA(X1%)=1',
  'DEF FNA(X1)=X1',
  'DEF FNA1(X)=X',
  'DEF FNA$(X)=X',
  'DEF FNA%%(X)=X',
  'DEF FNA(X)=X:PRINT 1',
  'PRINT 1:DEF FNA(X)=X',
  'PRINT FNA()',
  'PRINT FNA(1,2)',
  'PRINT FNA%()',
  'PRINT 1%',
  'PRINT FNA%(1%)+1%',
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
