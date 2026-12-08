import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-power-reference.json' with {type: 'json'};
import {parseBasicPlusMa2NumericExpression} from '../parser/parser.ts';
import {parseProgram} from '../index.ts';
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
const wordProbes = new Set(['WCAST', 'WNEG', 'ROLWRD', 'SGNWRD', 'EDGWRD']);

test.each(reference.probes.filter(({name}) => wordProbes.has(name)))(
  'selected MA2 word power matches both archived $name runs',
  ({listing, runs}) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    basic.reset(parseProgram(listing, options));
    for (const run of runs) {
      output.length = 0;
      expect(basic.run().status).toBe('halted');
      expect(output.join('')).toBe(run.replaceAll('\r\n', '\n'));
    }
    expect(basic.activeSource).toBe(listing);
  },
);

test('power retains physical operator spans and groups right under selected MA2', () => {
  const source = '10 PRINT 2%* *3%^2%\r\n20 END';
  const parsed = parseProgram(source, options);
  expect(parsed.source).toBe(source);
  expect(parsed.lines[0].statement).toMatchObject({
    type: 'PrintStatement',
    items: [
      {
        operator: '^',
        operatorLocation: {
          label: 10,
          start: {line: 1, column: 12, offset: 11},
          end: {line: 1, column: 15, offset: 14},
        },
        left: {raw: '2%'},
        right: {operator: '^', left: {raw: '3%'}, right: {raw: '2%'}},
      },
    ],
  });
});

test('word power works across DEF, comparisons and selected array indices', () => {
  const source = [
    '10 DIM A(4,4),B$(4)',
    '20 I%=2',
    '30 A(I%,2^2)=FNA%(3)',
    '40 B$(2%^2)="OK"',
    '50 IF I%=2^1 THEN PRINT A(I%,2^2);B$(2%^2)',
    '60 END',
    '70 DEF FNA%(X%)=X%^2',
  ].join('\n');
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  expect(basic.run(source).status).toBe('halted');
  expect(output.join('')).toBe(' 9 OK\n');
});

test.each(['2^3%', '2%^3.', 'A^B%', 'A(1)^2%', 'SQR(4)^2%', '"A"^"B"'])(
  'selected MA2 rejects unverified operand kinds before effects: %s',
  (expression) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, options);
    expect(() => basic.run('10 PRINT "EARLY"\n20 END\n30 PRINT ' + expression)).toThrow(
      'power requires two signed-word operands',
    );
    expect(basic.state.diagnostic).toMatchObject({
      code: 'UNSUPPORTED_OPERATOR',
      label: 30,
      column: 10 + expression.indexOf('^'),
    });
    expect(output).toEqual([]);
  },
);

test('selected power keeps independent source expressions and profiles apart', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)});
  expect(basic.run('10 PRINT 2^3^2\n20 END').status).toBe('halted');
  expect(output).toEqual(['64\n']);
  for (const dialect of ['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const)
    expect(() => parseProgram('10 PRINT 2* *3\n20 END', {dialect})).toThrow(
      'Expected an expression',
    );
  expect(() => parseBasicPlusMa2NumericExpression('2^3')).toThrow('does not support power');
  expect(() => parseProgram('10 PRINT 2%^3;1%\n20 END', options)).toThrow('integer-kind');
  expect(() => parseProgram('10 PRINT 2%^^3\n20 END', options)).toThrow('Expected an expression');
  expect(() => parseProgram('10 PRINT ' + '2%^'.repeat(257) + '2%\n20 END', options)).toThrow(
    'Expression nesting exceeds 256',
  );
});
