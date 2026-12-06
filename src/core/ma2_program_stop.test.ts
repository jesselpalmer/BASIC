import {expect, test} from 'bun:test';
import {Basic, parseProgram} from '../index.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test('selected program STOP halts at its physical statement and a fresh RUN resets the DATA cursor', async () => {
  const source = '10 READ A\r\n20 PRINT A:STOP:PRINT "AFTER"\r\n30 DATA 7\r\n';
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const program = parseProgram(source, {dialect});
  expect(program.source).toBe(source);
  basic.reset(program);

  expect(basic.step().nextLocation).toMatchObject({label: 20, start: {column: 4}});
  expect(basic.step().nextLocation).toMatchObject({label: 20, start: {column: 12}});
  const halted = await basic.stepAsync();
  expect(halted).toMatchObject({
    status: 'halted',
    currentLocation: {label: 20, start: {line: 2, column: 12}, end: {line: 2, column: 16}},
    nextLocation: null,
    diagnostic: null,
  });
  expect(basic.step()).toEqual(halted);
  expect(basic.cancel()).toEqual(halted);
  expect(output).toEqual([' 7 \n']);
  expect(await basic.runAsync()).toEqual(halted);
  expect(output).toEqual([' 7 \n', ' 7 \n']);
});

test('selected STOP counts against the instruction budget and emits no monitor text', async () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = '10 PRINT "BEFORE";\n20 STOP\n30 PRINT "AFTER"';
  const limited = await basic
    .runAsync(source, {instructionLimit: 1})
    .catch((error: unknown) => error);
  expect(limited).toMatchObject({diagnostic: {code: 'INSTRUCTION_LIMIT', label: 20}});
  expect(await basic.runAsync(source, {instructionLimit: 2})).toMatchObject({
    status: 'halted',
    currentLocation: {label: 20},
    diagnostic: null,
  });
  expect(output).toEqual(['BEFORE', 'BEFORE']);
});

test('selected STOP admits neither operands nor unsupported code after a terminal instruction', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(() => parseProgram('10 STOP 1', {dialect})).toThrow('Unexpected token');
  expect(() => basic.run('10 PRINT "BEFORE":STOP\n20 PRINT "Ω"')).toThrow();
  expect(basic.state.diagnostic).toMatchObject({code: 'UNSUPPORTED_MA2_STRING', label: 20});
  expect(output).toEqual([]);
});

test('program STOP keeps the existing native, Altair and EDUSYSTEM-30 profiles', () => {
  expect(() => parseProgram('10 STOP')).toThrow();
  expect(() => parseProgram('10 STOP', {dialect: 'altair-8k-4.0'})).toThrow();
  const output: string[] = [];
  new Basic({write: (text) => output.push(text)}).run('10 STOP=3\n20 PRINT STOP\n30 END');
  expect(output).toEqual(['3\n']);

  for (const other of ['edusystem-30', 'edusystem-30-mark'] as const) {
    const basic = new Basic({write: (text) => output.push(text)}, {dialect: other});
    expect(basic.run('10 STOP\n20 PRINT "AFTER"\n30 END')).toMatchObject({
      status: 'halted',
      currentLocation: {label: 10},
      diagnostic: null,
    });
  }
  expect(output).toEqual(['3\n']);
});
