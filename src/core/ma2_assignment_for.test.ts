import {expect, test} from 'bun:test';
import {parseProgram} from '../parser/parser.ts';
import {validateProgram} from '../parser/program_validation.ts';
import Basic from './runtime.ts';
import {decodeSourceDocument, encodeSourceDocument} from './source_document.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test('selected assignment FOR runs from an exact portable source with fresh loop state', () => {
  const source = [
    '10 DIM A(3)',
    '20 GOTO 40',
    '30 END',
    '40A(I)=I*2FORI=1TO3:C=C+1',
    '50 LET S=S+A(J) FOR J=3 TO 1 STEP -1',
    '60 A(I)=99 FOR I=3 TO 1',
    '70 PRINT A(1);A(2);A(3);S;C;I',
    '80 END',
  ].join('\r\n');
  const decoded = decodeSourceDocument(encodeSourceDocument(source, {dialect}));
  const program = parseProgram(decoded.source, {dialect: decoded.dialect});
  expect(program.source).toBe(source);
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});

  expect(basic.run(program).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output).toEqual([' 2  4  6  12  1  3 \n', ' 2  4  6  12  1  3 \n']);
});

test('selected assignment FOR steps through the physical header, body and implicit NEXT', async () => {
  const source = '10 A(I)=I*2 FOR I=1 TO 2:PRINT A(1)\n20 END';
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});

  expect(basic.reset(source).nextLocation).toMatchObject({label: 10, start: {column: 13}});
  expect(basic.step().nextLocation).toMatchObject({label: 10, start: {column: 4}});
  expect(basic.arrays[0].values[1]).toBe(0);
  expect(basic.step().nextLocation).toMatchObject({label: 10, start: {column: 17}});
  expect(basic.arrays[0].values[1]).toBe(2);
  expect(basic.cancel().status).toBe('halted');
  expect(basic.step().status).toBe('halted');
  const result = await basic
    .runAsync(source, {instructionLimit: 2})
    .catch((error: unknown) => error);
  expect(result).toBeInstanceOf(Error);
  expect((result as Error).message).toContain('Instruction limit of 2 reached');
  expect(output).toEqual([]);
});

test('selected assignment FOR rejects altered source spans and unsupported forms before effects', () => {
  const source = '10 PRINT "EARLY"\n20 A(I)=I FOR I=1 TO 2\n30 END';
  const program = structuredClone(parseProgram(source, {dialect}));
  const statement = program.lines[1].statement;
  if (statement.type !== 'LetStatement' || !statement.forModifier)
    throw new TypeError('Expected a modified assignment');
  Reflect.set(statement.forModifier.bodyLocation.end, 'column', 999);
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(() => basic.run(program)).toThrow('Supplied candidate tree disagrees with its source');

  for (const invalid of [
    'IF 1=1 THEN A=2 FOR I=1 TO 2',
    'A=2 FOR I=1 TO 2 FOR J=1 TO 2',
    'A=2 FOR I=1 TO "BAD"',
  ]) {
    expect(() => basic.run(`10 PRINT "EARLY"\n20 END\n30 ${invalid}`)).toThrow();
  }
  expect(output).toEqual([]);
});

test('assignment FOR stays unavailable in native and other selected profiles', () => {
  const source = '10 A=2 FOR I=1 TO 2\n20 END';
  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow();

  const lines = structuredClone(parseProgram('10 A=2\n20 END').lines);
  Object.assign(lines[0].statement, {forModifier: undefined});
  expect(() => validateProgram(lines)).toThrow('FOR modifiers require');
});
