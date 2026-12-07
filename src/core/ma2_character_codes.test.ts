import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-character-codes-reference.json';
import {Basic, parseProgram} from '../index.ts';
import {parseBasicPlusMa2NumericExpression} from '../parser/parser.ts';
import {createBasicPlusMa2ArraySession} from './evaluator.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

test.each(reference.probes)(
  'matches archived character-code program $name on both runs',
  (probe) => {
    const program = parseProgram(probe.listing, options);
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, options);
    expect(program.source).toBe(probe.listing);
    for (const [index, run] of probe.runs.entries()) {
      writes.length = 0;
      expect(basic.run(index === 0 ? program : undefined).status).toBe('halted');
      expect(writes.join('')).toBe(run.replaceAll('\r\n', '\n'));
    }
  },
);

test.each([
  ['CHR$()', 'INVALID_ARGUMENT_COUNT'],
  ['CHR$("A")', 'UNSUPPORTED_EXPRESSION'],
  ['ASCII(1)', 'UNSUPPORTED_MA2_STRING'],
  ['ASCII("A","B")', 'INVALID_ARGUMENT_COUNT'],
  ['LEN(1)', 'UNSUPPORTED_MA2_STRING'],
  ['LEN(CHR$(65)+1)', 'UNSUPPORTED_MA2_STRING'],
  ['ASCII("AΩ")', 'UNSUPPORTED_MA2_STRING'],
])('preflights unreachable misuse of %s without writing', (expression, code) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  expect(() => basic.run('10 PRINT "EARLY"\n20 END\n30 PRINT ' + expression)).toThrow();
  expect(basic.state.diagnostic).toMatchObject({code, label: 30});
  expect(writes).toEqual([]);
});

test('keeps selected byte values through storage while limiting terminal control effects', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  const source = [
    '10 A$=CHR$(135)+CHR$(0)+CHR$(8)+CHR$(255)',
    '20 PRINT LEN(A$);ASCII(A$);ASCII(MID(A$,2,1));ASCII(RIGHT(A$,4))',
    '30 PRINT "UNWRITTEN";MID(A$,3,1)',
    '40 END',
  ].join('\n');
  expect(() => basic.run(source)).toThrow('text-domain');
  expect(basic.state.diagnostic).toMatchObject({code: 'UNSUPPORTED_MA2_VALUE', label: 30});
  expect(writes).toEqual([' 4  135  0  255 \n']);
  expect(basic.variables).toContainEqual({name: 'A$', value: '\u0087\u0000\b\u00ff'});
});

test('CHR$ conversion faults transfer before committing the assignment or PRINT', async () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  const source = [
    '10 ON ERROR GOTO 100',
    '20 A$="OLD"',
    '30 A$=CHR$(32768)',
    '40 PRINT "UNWRITTEN";CHR$(-32769)',
    '50 PRINT A$',
    '60 END',
    '100 PRINT ERR;ERL',
    '110 IF ERL=30 THEN 130',
    '120 RESUME 50',
    '130 RESUME 40',
  ].join('\n');
  expect((await basic.runAsync(source)).status).toBe('halted');
  expect(writes).toEqual([' 51  30 \n', ' 51  40 \n', 'OLD\n']);
});

test('reports an unhandled CHR$ range failure at the numeric argument', () => {
  const basic = new Basic({}, options);
  expect(() => basic.run('10 PRINT ASCII(CHR$(32768))')).toThrow('CHR$ argument');
  expect(basic.state.diagnostic).toMatchObject({
    code: 'MA2_INTEGER_CONVERSION',
    label: 10,
    column: 21,
  });
});

test('preserves native arrays and the closed numeric conformance grammar', () => {
  const writes: string[] = [];
  const native = new Basic({write: (text) => writes.push(text)});
  expect(
    native.run(
      '10 DIM ASCII(1),LEN(1),CHR$(1)\n20 ASCII(1)=6\n30 LEN(1)=2\n40 CHR$(1)="X"\n50 PRINT ASCII(1);LEN(1);CHR$(1)\n60 END',
    ).status,
  ).toBe('halted');
  expect(writes).toEqual(['62X\n']);
  for (const expression of ['CHR$(65)', 'ASCII("A")', 'LEN("A")']) {
    expect(() => parseBasicPlusMa2NumericExpression(expression)).toThrow();
  }
});

test('the numeric validator rejects a malformed string intrinsic tree before resolving its operand', () => {
  const statement = parseProgram('10 PRINT ASCII("A")', options).lines[0].statement;
  const call = statement.type === 'PrintStatement' ? statement.items[0] : undefined;
  if (call?.type !== 'CallExpression') throw Error('Expected a numeric string intrinsic');
  const state = createBasicPlusMa2ArraySession([], {
    strings: {
      validateOperand: () => {
        throw Error('The operand should not be validated after an arity failure');
      },
      readScalar: () => '',
    },
  });
  expect(() => state.validateNode({...call, arguments: []})).toThrow('ASCII requires one argument');
});
