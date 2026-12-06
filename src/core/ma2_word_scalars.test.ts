import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-word-scalars-reference.json' with {type: 'json'};
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
const completedProbes = ['NAMES', 'CAST', 'WRAP', 'MODE', 'CMP', 'GUARD'];
const sourceFor = (name: string) =>
  reference.probes
    .find((probe) => probe.name === name)!
    .keys.join('')
    .replaceAll('\r', '\n');

test.each(reference.probes.filter((probe) => completedProbes.includes(probe.name)))(
  'selected word scalars reproduce both archived $name runs',
  ({name, runs}) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    expect(basic.run(sourceFor(name)).status).toBe('halted');
    expect(output.join('')).toBe(runs[0].replaceAll('\r\n', '\n'));
    output.length = 0;
    expect(basic.run().status).toBe('halted');
    expect(output.join('')).toBe(runs[1].replaceAll('\r\n', '\n'));
  },
);

test('word parameters shadow their global scalar and unwritten reads leave no snapshot entry', () => {
  const source = [
    '10 A%=7:B%=10',
    '20 PRINT FNA%(2);A%;B%;C%;C%/2',
    '30 X=2:LET A%=A%+1',
    '40 END',
    '50 DEF FNA%(A%)=A%+B%',
  ].join('\n');
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);

  basic.reset(source);
  basic.step();
  basic.step();
  basic.step();
  expect(output).toEqual([' 12  7  10  0  0 \n']);
  const before = basic.variables;
  expect(before).toEqual([
    {name: 'A%', value: 7},
    {name: 'B%', value: 10},
  ]);
  expect(Object.isFrozen(before)).toBe(true);
  expect(Object.isFrozen(before[0])).toBe(true);

  expect(basic.run().status).toBe('halted');
  expect(basic.variables).toEqual([
    {name: 'A%', value: 8},
    {name: 'B%', value: 10},
    {name: 'X', value: 2},
  ]);
  expect(before[0].value).toBe(7);
});

test.each([
  ['OVER', sourceFor('OVER'), 'MA2_INTEGER_CONVERSION', 7, {A: 7, B: 9, C: 13}],
  [
    'negative overflow',
    sourceFor('OVER').replace('20 A%=32768', '20 B%=-32769'),
    'MA2_INTEGER_CONVERSION',
    7,
    {A: 7, B: 9, C: 13},
  ],
  ['DIVZER', sourceFor('DIVZER'), 'MA2_NUMERIC_EVENT', 9, {A: 19, B: 7}],
] as const)(
  'selected %s failure leaves the destination intact',
  (_, source, code, column, state) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    expect(() => basic.run(source)).toThrow();
    expect(basic.state).toMatchObject({
      status: 'error',
      diagnostic: {code, label: 20, line: 2, column},
      nextLocation: null,
    });
    expect(basic.variables).toEqual(
      Object.entries(state).map(([name, value]) => ({name: name + '%', value})),
    );
    expect(output).toEqual([]);
  },
);

test.each(['10 A%=2% IF A%=1%', '10 A%=2%:PRINT 1%', '10 A%=2%:A=1%'])(
  'explicit word literal permission ends with the word assignment expression in %s',
  (source) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    expect(() => basic.run(source)).toThrow();
    expect(basic.state).toMatchObject({
      diagnostic: {
        code: 'UNSUPPORTED_NUMERIC_LITERAL',
        label: 10,
        column: source.indexOf('1%') + 1,
      },
    });
    expect(basic.variables).toEqual([]);
    expect(output).toEqual([]);
  },
);

test('the archived long word name is rejected before any source executes', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  expect(() => basic.run(sourceFor('BADNAM'))).toThrow();
  expect(basic.state).toMatchObject({
    diagnostic: {code: 'UNSUPPORTED_LEXICAL_FORM', label: 20, line: 2, column: 8},
  });
  expect(basic.variables).toEqual([]);
  expect(output).toEqual([]);
});

test.each([
  ['30 READ A%', 'UNSUPPORTED_MA2_DATA'],
  ['30 INPUT A%', 'UNSUPPORTED_MA2_INPUT'],
  ['30 FOR A%=2 TO 1\n40 NEXT A%', 'UNSUPPORTED_MA2_LOOP'],
  ['30 LET X=1 FOR A%=1 TO 2', 'UNSUPPORTED_MA2_LOOP'],
  ['30 DIM A%(1)', 'UNSUPPORTED_MA2_ARRAY_DECLARATION'],
  ['30 PRINT A%(1)', 'UNSUPPORTED_MA2_ARRAY_DEFAULT'],
] as const)('word scalar assignment keeps %s outside the subset', (line, code) => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  expect(() => basic.run(`10 PRINT "EARLY"\n20 END\n${line}`)).toThrow();
  expect(basic.state).toMatchObject({diagnostic: {code, label: 30}});
  expect(basic.variables).toEqual([]);
  expect(output).toEqual([]);
});

test.each(['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const)(
  '%s keeps word scalar syntax outside the dialect',
  (dialect) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, {dialect});
    expect(() => basic.run('10 A%=2\n20 PRINT A%')).toThrow();
    expect(output).toEqual([]);
  },
);
