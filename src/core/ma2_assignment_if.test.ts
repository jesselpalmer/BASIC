import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-ma2-assignment-if-reference.json';
import {parseProgram} from '../parser/parser.ts';
import {validateProgram} from '../parser/program_validation.ts';
import {programInstructions} from './instructions.ts';
import Basic from './runtime.ts';
import {decodeSourceDocument, encodeSourceDocument} from './source_document.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(reference.probes)('selected assignment IF matches the archived $name probe', (probe) => {
  const source = probe.source.join('\r\n');
  const decoded = decodeSourceDocument(encodeSourceDocument(source, {dialect}));
  const program = parseProgram(decoded.source, {dialect: decoded.dialect});
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});

  expect(program.source).toBe(source);
  expect(basic.run(program).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(probe.output.repeat(2));
});

test('one debugger step executes a selected guarded assignment at its physical source span', () => {
  const guarded = 'A=7 IF A=1';
  const source = `10 A=1\n20 ${guarded}:PRINT A\n30 END`;
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  basic.reset(source);

  expect(basic.step().nextLocation).toMatchObject({
    label: 20,
    start: {column: 4},
    end: {column: 4 + guarded.length},
  });
  expect(basic.step().nextLocation).toMatchObject({
    label: 20,
    start: {column: 5 + guarded.length},
  });
  expect(basic.variables).toContainEqual({name: 'A', value: 7});
  expect(output).toEqual([]);
  expect(basic.step().nextLocation?.label).toBe(30);
  expect(output).toEqual([' 7 \n']);
});

test('the async driver can cancel before a selected guarded assignment commits', async () => {
  const source = '10 A=1\n20 A=7 IF A=1\n30 END';
  const basic = new Basic({}, {dialect});
  const reached = Promise.withResolvers<void>();
  const gate = Promise.withResolvers<void>();
  const controller = new AbortController();
  const run = basic.runAsync(source, {
    signal: controller.signal,
    beforeStatement() {
      if (basic.state.nextLocation?.label !== 20) return;
      reached.resolve();
      return gate.promise;
    },
  });
  await reached.promise;
  controller.abort();
  const result = await run.catch((error: unknown) => error);
  gate.resolve();

  expect(result).toMatchObject({name: 'AbortError'});
  expect(basic.variables).toContainEqual({name: 'A', value: 1});
  expect(basic.run().status).toBe('halted');
  expect(basic.variables).toContainEqual({name: 'A', value: 7});
});

test('a selected guarded assignment uses one unit of the instruction budget', async () => {
  const guard = 'A=7 IF 1=1';
  const source = `10 A=1\n20 ${guard}:PRINT A\n30 END`;
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const result = await basic
    .runAsync(source, {instructionLimit: 2})
    .catch((error: unknown) => error);
  expect(result).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 20, column: 5 + guard.length},
  });
  expect(basic.variables).toContainEqual({name: 'A', value: 7});
  expect(output).toEqual([]);
});

test('selected assignment IF preflights both the condition and attached assignment', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  for (const statement of [
    'A=2 IF A$=1',
    'A=ATN(1) IF 1=0',
    'A=2 IF 1',
    'A=2 IF 1=0 ELSE A=3',
    'A=2 IF 1=0 IF 1=1',
    'A=2 IF 1=0 FOR I=1 TO 2',
    'A=2 FOR I=1 TO 2 IF 1=0',
    'A=2 UNLESS 1=0',
    'IF 1=1 THEN A=2 IF 1=0',
    'PRINT A IF A=0',
  ]) {
    expect(() => basic.run(`10 PRINT "EARLY"\n20 END\n30 ${statement}`)).toThrow();
    expect(output).toEqual([]);
  }
});

test('selected assignment IF validates a parseable assignment on an unreachable line', () => {
  const source = '10 PRINT "EARLY"\n20 END\n30 A="BAD" IF 1=0';
  const program = parseProgram(source, {dialect});
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});

  try {
    basic.run(program);
    throw new Error('Expected assignment preflight to reject the string value');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {
        code: 'UNSUPPORTED_EXPRESSION',
        label: 30,
        column: 6,
      },
    });
  }
  expect(output).toEqual([]);
});

test('selected instruction planning rejects malformed or combined assignment modifiers', () => {
  const source = '10 A=2 IF 1=1\n20 END';
  const invalid = structuredClone(parseProgram(source, {dialect}).lines);
  const stacked = structuredClone(parseProgram(source, {dialect}).lines);
  Object.assign(invalid[0].statement, {ifModifier: undefined});
  Object.assign(stacked[0].statement, {forModifier: undefined});

  for (const lines of [invalid, stacked]) {
    expect(() => programInstructions(lines, {ma2StatementModifiers: true})).toThrow(
      'Expected one comparison after the assignment IF modifier',
    );
  }
});

test('assignment IF stays source-bound and unavailable to other profiles', () => {
  const source = '10 A=2 IF 1=1\n20 END';
  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow();

  const program = structuredClone(parseProgram(source, {dialect}));
  const statement = program.lines[0].statement;
  if (statement.type !== 'LetStatement' || !statement.ifModifier)
    throw new TypeError('Expected an assignment IF');
  Reflect.set(statement.ifModifier, 'operator', '<>');
  expect(() => new Basic({}, {dialect}).run(program)).toThrow(
    'Supplied candidate tree disagrees with its source',
  );

  const lines = structuredClone(parseProgram('10 A=2\n20 END').lines);
  Object.assign(lines[0].statement, {ifModifier: undefined});
  expect(() => validateProgram(lines)).toThrow('IF modifiers require');
});
