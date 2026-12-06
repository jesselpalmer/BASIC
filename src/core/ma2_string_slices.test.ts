import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-string-slices-reference.json';
import {parseBasicPlusMa2NumericExpression, parseLine, parseProgram} from '../parser/parser.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

const archivedSource = {
  plain:
    '10 LET A$="ABCDE"\n20 PRINT "[";LEFT(A$,2);"]"\n30 PRINT "[";RIGHT(A$,2);"]"\n40 PRINT "[";MID(A$,2,2);"]"\n50 END',
  scalar:
    '10 LET A$="ABCDE"\n20 I=2.9\n30 LET L$=LEFT(A$,I)\n40 LET R$=RIGHT(A$,I)\n50 LET M$=MID(A$,I,I)\n60 PRINT "[";L$;"]";"[";R$;"]";"[";M$;"]"\n70 END',
};

test.each([
  [archivedSource.plain, '[AB]\n[BCDE]\n[BC]\n'],
  [archivedSource.scalar, '[AB][BCDE][BC]\n'],
])('matches the V4A unsuffixed slice probe', (source, output) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  const program = parseProgram(source, {dialect});
  expect(program.source).toBe(source);
  expect(basic.run(program).status).toBe('halted');
  expect(writes.join('')).toBe(output);
  writes.length = 0;
  expect(basic.run().status).toBe('halted');
  expect(writes.join('')).toBe(output);
});

test.each(reference.probes.filter(({entryDiagnostics}) => !Object.keys(entryDiagnostics).length))(
  'matches the shared slice probe $name with unsuffixed indices',
  (probe) => {
    const source = probe.source.join('\n').replace(/(?<=\d)%/g, '');
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    expect(basic.run(source).status).toBe('halted');
    expect(writes.join('')).toBe(probe.output);
  },
);

test('slices preserve physical call and argument spans and bind to exact source', () => {
  const source = '10 PRINT "READY"\r\n20 A$=MID("ABCDE",2.9,1+1)\r\n30 END';
  const program = parseProgram(source, {dialect});
  const line = program.lines[1];
  const statement = line.statement;
  if (statement.type !== 'LetStatement' || statement.expression.type !== 'CallExpression')
    throw new Error('Expected a slice assignment');
  const call = statement.expression;
  const at = (text: string) => ({
    label: 20,
    start: {line: 2, column: line.source.indexOf(text) + 1, offset: source.indexOf(text)},
    end: {
      line: 2,
      column: line.source.indexOf(text) + text.length + 1,
      offset: source.indexOf(text) + text.length,
    },
  });
  expect(call).toMatchObject({
    name: 'MID',
    nameLocation: at('MID'),
    location: at('MID("ABCDE",2.9,1+1)'),
    arguments: [
      {type: 'StringLiteral', raw: '"ABCDE"', location: at('"ABCDE"')},
      {type: 'Ma2NumberLiteral', raw: '2.9', location: at('2.9')},
      {type: 'BinaryExpression', location: at('1+1')},
    ],
  });
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(() => basic.run({...program, source: source.replace('2.9', '2.8')})).toThrow(
    'Supplied candidate tree disagrees with its source',
  );
  expect(writes).toEqual([]);
});

test('dispatches string slices through existing arrays, adjacency and comparisons', () => {
  const source = [
    '10 DIM A$(2),N(2)',
    '20 A$(1)="ABCDE":N(1)=2.9',
    '30 A$(2)=MID(A$(1),N(1),1+1)',
    '40 IF LEFT(A$(2),1)="B " THEN 60',
    '50 STOP',
    '60 A$=LEFT(A$(1),1/0) IF RIGHT(A$(2),2)<>"C"',
    '70 PRINT "["RIGHT(A$(2),-32768.9)"]"',
    '80 PRINT "["LEFT(A$(2),32767.9)"]"',
    '90 END',
  ].join('\n');
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(basic.reset(source).nextLocation?.label).toBe(10);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(30);
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(basic.arrays.find(({name}) => name === 'A$')?.values[2]).toBe('BC');
  expect(basic.step().nextLocation?.label).toBe(60);
  expect(basic.step().nextLocation?.label).toBe(70);
  expect(basic.step().nextLocation?.label).toBe(80);
  expect(basic.step().nextLocation?.label).toBe(90);
  expect(basic.step().status).toBe('halted');
  expect(writes).toEqual(['[BC]\n', '[BC]\n']);
});

test('uses current INPUT on each run and preserves trailing blanks', async () => {
  const answers = ['ABC ', ''];
  const writes: string[] = [];
  const basic = new Basic(
    {write: (text) => writes.push(text), readLine: () => Promise.resolve(answers.shift()!)},
    {dialect},
  );
  const source = '10 INPUT A$\n20 B$=RIGHT(A$,2)\n30 PRINT "[";B$;"]"\n40 END';
  expect((await basic.runAsync(source)).status).toBe('halted');
  expect((await basic.runAsync()).status).toBe('halted');
  expect(writes).toEqual(['[BC ]\n', '[]\n']);
});

test.each([
  ['PRINT LEFT$(A$,2)', 'UNSUPPORTED_LEXICAL_FORM'],
  ['PRINT RIGHT$(A$,2)', 'UNSUPPORTED_LEXICAL_FORM'],
  ['PRINT MID$(A$,2,2)', 'UNSUPPORTED_LEXICAL_FORM'],
  ['PRINT LEFT(A$)', 'INVALID_ARGUMENT_COUNT'],
  ['PRINT RIGHT(A$,1,2)', 'INVALID_ARGUMENT_COUNT'],
  ['PRINT MID(A$,1)', 'INVALID_ARGUMENT_COUNT'],
  ['PRINT LEFT(1,2)', 'UNSUPPORTED_MA2_STRING'],
  ['PRINT LEFT("AΩ",0)', 'UNSUPPORTED_MA2_STRING'],
  ['PRINT MID(LEFT(A$,2),1,1)', 'UNSUPPORTED_MA2_STRING'],
  ['PRINT MID(A$,1,"X")', 'UNSUPPORTED_EXPRESSION'],
  ['PRINT LEFT(A$,1%)', 'UNSUPPORTED_NUMERIC_LITERAL'],
  ['X=1%', 'UNSUPPORTED_NUMERIC_LITERAL'],
])('preflights invalid syntax %s before any host effect', async (statement, code) => {
  const write = () => {
    throw new Error('Unexpected output');
  };
  const readLine = () => {
    throw new Error('Unexpected input');
  };
  const source = `10 PRINT "EARLY"\n20 INPUT A$\n30 END\n40 ${statement}`;
  const basic = new Basic({write, readLine}, {dialect});
  const failure = await basic.runAsync(source).catch((error: unknown) => error);
  expect(failure).toMatchObject({diagnostic: {code, label: 40}});
});

test.each([
  ['32768', 'MA2_INTEGER_CONVERSION'],
  ['-32769', 'MA2_INTEGER_CONVERSION'],
  ['1/0', 'MA2_NUMERIC_EVENT'],
])('keeps a failing slice on its argument and PRINT atomic for %s', (index, code) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  const statement = `20 PRINT "PARTIAL";MID("ABC",1,${index})`;
  try {
    basic.run(`10 PRINT "EARLIER"\n${statement}\n30 END`);
    throw new Error('Expected a slice diagnostic');
  } catch (error) {
    const column = statement.indexOf(index) + 1 + (index === '1/0' ? 1 : 0);
    expect(error).toMatchObject({diagnostic: {code, label: 20, line: 2, column}});
  }
  expect(writes).toEqual(['EARLIER\n']);
});

test('keeps slice names out of other profiles and internal numeric conformance', () => {
  const line = '10 PRINT LEFT(1,1)';
  expect(parseLine(line)?.statement).toMatchObject({
    items: [{type: 'ArrayReference', name: 'LEFT'}],
  });
  for (const other of ['edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseLine(line, {dialect: other})).toThrow();
  expect(() => parseBasicPlusMa2NumericExpression('LEFT(1,1)')).toThrow();
});
