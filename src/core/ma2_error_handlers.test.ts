import {expect, test} from 'bun:test';
import assert from 'node:assert/strict';
import reference from '../../docs/rsts-v4a-ma2-errors-reference.json';
import {parseLine, parseProgram, validateProgram} from '../parser/parser.ts';
import {tokenize} from '../parser/tokenizer.ts';
import {ControlFlow} from './control_flow.ts';
import {BasicRuntimeError} from './diagnostic.ts';
import {createBasicPlusMa2ArraySession, Evaluator} from './evaluator.ts';
import {GraphicsState} from './graphics.ts';
import {createHost} from './host.ts';
import {createNativeStatementPolicy} from './native_statement_policy.ts';
import {prepareSelectedMa2Candidate} from './prepared_program.ts';
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

const fatal = new Map([
  ['BASE', {code: 'MA2_NUMERIC_EVENT', label: 20}],
  ['DISABL', {code: 'MA2_SUBSCRIPT_BOUNDS', label: 40}],
  ['HANDLR', {code: 'MA2_SUBSCRIPT_BOUNDS', label: 110}],
  ['NORES', {code: 'RESUME_WITHOUT_ERROR', label: 20}],
  ['NEWTRP', {code: 'MA2_SUBSCRIPT_BOUNDS', label: 110}],
  ['OFFBOU', {code: 'MA2_SUBSCRIPT_BOUNDS', label: 30}],
  ['OFFSQR', {code: 'MA2_NUMERIC_EVENT', label: 20}],
]);

test.each(reference.probes)('selected error control matches probe $name', async (probe) => {
  const program = parseProgram(probe.listing, options);
  let output = '';
  const waits: number[] = [];
  const basic = new Basic(
    {write: (text) => (output += text), wait: (ms) => (waits.push(ms), Promise.resolve())},
    options,
  );
  const diagnostic = fatal.get(probe.name);
  for (const archivedOutput of probe.runs) {
    output = '';
    if (diagnostic) {
      await assert.rejects(basic.runAsync(program), (error: unknown) => {
        expect(error).toBeInstanceOf(BasicRuntimeError);
        expect(error).toMatchObject({diagnostic});
        return true;
      });
      expect(basic.status).toBe('error');
      const prefix =
        probe.name === 'BASE' ? 'INIT 0  0 \r\n' : archivedOutput.replace(/[^\n]*\r\n$/, '');
      expect(output).toBe(prefix.replaceAll('\r\n', '\n'));
    } else {
      expect((await basic.runAsync(program)).status).toBe('halted');
      expect(output).toBe(archivedOutput.replaceAll('\r\n', '\n'));
    }
  }
  expect(waits).toEqual([]);
});

test('the selected debugger stops at the handler and restarts the numbered line one instruction at a time', () => {
  const source = [
    '10 ONERRORGOTO100',
    '20 A=-4:Y=9',
    '30 PRINT "BEFORE":Y=SQR(A):PRINT Y',
    '40 END',
    '100 PRINTERR;ERL:A=4',
    '110 RESUME',
  ].join('\n');
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  basic.reset(source);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 4}});
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 19}});
  expect(basic.step().nextLocation).toMatchObject({label: 100, start: {column: 5}});
  expect(basic.state.currentLocation).toMatchObject({label: 30, start: {column: 19}});
  expect(basic.variables).toContainEqual({name: 'Y', value: 9});
  expect(writes).toEqual(['BEFORE\n']);
  expect(basic.step().nextLocation?.label).toBe(100);
  expect(writes).toEqual(['BEFORE\n', ' 54  30 \n']);
  expect(basic.step().nextLocation?.label).toBe(110);
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 4}});
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 19}});
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 28}});
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(basic.step().status).toBe('halted');
  expect(writes).toEqual(['BEFORE\n', ' 54  30 \n', 'BEFORE\n', ' 2 \n']);
  expect(basic.variables).toEqual([
    {name: 'A', value: 4},
    {name: 'Y', value: 2},
  ]);
});

test('a trapped PRINT leaves its output and cursor uncommitted', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  const source = [
    '10 ON ERROR GOTO 100',
    '20 PRINT "PREFIX";',
    '30 PRINT "UNCOMMITTED";SQR(-4)',
    '40 END',
    '100 PRINT TAB(9);"HANDLER"',
    '110 RESUME 40',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(writes).toEqual(['PREFIX', '   HANDLER\n']);
});

test('asynchronous Step completes a trapped SLEEP without starting a host wait', async () => {
  const source = '10 ON ERROR GOTO 100\n20 SLEEP SQR(-4)\n30 END\n100 RESUME 30';
  const waits: number[] = [];
  const basic = new Basic({wait: (ms) => (waits.push(ms), Promise.resolve())}, options);
  basic.reset(source);
  expect((await basic.stepAsync()).nextLocation?.label).toBe(20);
  expect((await basic.stepAsync()).nextLocation?.label).toBe(100);
  expect(basic.state.currentLocation?.label).toBe(20);
  expect(waits).toEqual([]);
  expect((await basic.stepAsync()).nextLocation?.label).toBe(30);
  expect((await basic.stepAsync()).status).toBe('halted');
});

test('a trapped SLEEP retry reaches the scheduler and remains cancellable', async () => {
  const source = '10 ON ERROR GOTO 100\n20 SLEEP SQR(-4)\n100 RESUME 20';
  const controller = new AbortController();
  const waits: number[] = [];
  const yields: Array<number | null> = [];
  const basic = new Basic({wait: (ms) => (waits.push(ms), Promise.resolve())}, options);
  await assert.rejects(
    basic.runAsync(source, {
      signal: controller.signal,
      instructionLimit: 12,
      yieldEvery: 4,
      scheduler: () => {
        yields.push(basic.state.currentLocation?.label ?? null);
        controller.abort();
        return Promise.resolve();
      },
    }),
    {name: 'AbortError'},
  );
  expect(basic.state).toMatchObject({status: 'halted', diagnostic: null});
  expect(yields).toEqual([20]);
  expect(waits).toEqual([]);
});

test('unmapped SLEEP duration failures end the run before any wait or handler', async () => {
  const source = '10 ON ERROR GOTO 100\n20 SLEEP 1/0\n30 END\n100 PRINT "HANDLER"';
  const waits: number[] = [];
  const writes: string[] = [];
  const basic = new Basic(
    {wait: (ms) => (waits.push(ms), Promise.resolve()), write: (text) => writes.push(text)},
    options,
  );
  await assert.rejects(basic.runAsync(source), BasicRuntimeError);
  expect(basic.state.diagnostic).toMatchObject({
    code: 'MA2_NUMERIC_EVENT',
    label: 20,
    column: 11,
    message: 'MA2 numeric-event: 61',
  });
  expect(waits).toEqual([]);
  expect(writes).toEqual([]);
});

test('cancelling a pending selected wait with a handler halts the run', async () => {
  const source = '10 ON ERROR GOTO 100\n20 SLEEP 1\n30 END\n100 PRINT "HANDLER"';
  const writes: string[] = [];
  const waiting = Promise.withResolvers<void>();
  const basic = new Basic(
    {write: (text) => writes.push(text), wait: () => waiting.promise},
    options,
  );
  basic.reset(source);
  basic.step();
  const pending = basic.stepAsync();
  expect(basic.status).toBe('waiting');
  basic.cancel();
  await assert.rejects(pending, {name: 'AbortError'});
  waiting.resolve();
  expect(basic.status).toBe('halted');
  expect(writes).toEqual([]);
});

test('host callback failures with MA2 diagnostics bypass the selected handler', () => {
  const writes: string[] = [];
  const basic = new Basic(
    {
      write(text) {
        writes.push(text);
        throw new BasicRuntimeError(
          'MA2_NUMERIC_EVENT',
          'MA2 numeric-event: 54',
          {
            line: 2,
            column: 4,
            offset: 24,
          },
          20,
        );
      },
    },
    options,
  );
  expect(() => basic.run('10 ON ERROR GOTO 100\n20 PRINT "HOST"\n30 END\n100 END')).toThrow(
    'Host write failed',
  );
  expect(basic.state.diagnostic).toMatchObject({code: 'HOST_ERROR', label: 20});
  expect(writes).toEqual(['HOST\n']);
});

test.each([
  {body: 'PRINT 1/0', code: 'MA2_NUMERIC_EVENT', message: 'MA2 numeric-event: 61'},
  {
    body: 'DIM A(2):PRINT A(32768)',
    code: 'MA2_INTEGER_CONVERSION',
    message: 'MA2 subscript cannot be converted to a signed word',
  },
])('unmapped selected runtime failure $code bypasses the handler', ({body, code, message}) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  expect(() =>
    basic.run(`10 ON ERROR GOTO 100\n20 ${body}\n30 END\n100 PRINT "TRAPPED"`),
  ).toThrow();
  expect(basic.state.diagnostic).toMatchObject({code, message, label: 20});
  expect(writes).toEqual([]);
});

test('selected error control validates every literal target before effects', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, options);
  for (const directive of ['ON ERROR GOTO 999', 'RESUME 999']) {
    const line = parseLine(`30 ${directive}`, options);
    expect(line?.statement.type).toBe(
      directive.startsWith('ON') ? 'OnErrorStatement' : 'ResumeStatement',
    );
    expect(() => basic.run(`10 PRINT "EARLY"\n20 END\n30 ${directive}`)).toThrow(
      'No line label 999',
    );
    expect(basic.state.diagnostic).toMatchObject({code: 'MISSING_TARGET', label: 30});
  }
  const source = '10 ON ERROR GOTO 30\n20 END\n30 RESUME 20';
  const program = structuredClone(parseProgram(source, options));
  const handler = program.lines[0].statement;
  if (handler.type !== 'OnErrorStatement') throw new Error('Expected an error handler');
  Reflect.set(handler.target, 'value', 20);
  expect(() => basic.run(program)).toThrow('Supplied candidate tree disagrees with its source');
  const forged = program.lines.map((line) => ({...line, dialect: 'native' as const}));
  expect(() => validateProgram(forged)).toThrow(
    'ON ERROR and RESUME require the selected BASIC-PLUS profile',
  );
  expect(writes).toEqual([]);
});

test.each([
  'ON ERROR GOSUB 30',
  'ON ERROR GOTO 30,40',
  'ON ERROR GOTO',
  'ON ERROR GOTO 32768',
  'RESUME -1',
  'RESUME 30.0',
  'IF 1=1 THEN ON ERROR GOTO 30',
  'IF 1=1 THEN RESUME 30',
  'ERR=7',
  'PRINT ERL(0)',
])('selected preflight rejects the malformed or unsupported statement %s', (statement) => {
  expect(() => parseProgram(`10 END\n20 ${statement}\n30 END\n40 END`, options)).toThrow();
});

test.each([
  ['ERRERL', 'UNSUPPORTED_LEXICAL_FORM', 10],
  ['ERRSQR(4)', 'UNSUPPORTED_LEXICAL_FORM', 10],
  ['ERR1', 'UNSUPPORTED_LEXICAL_FORM', 10],
  ['ERR%', 'UNSUPPORTED_LEXICAL_FORM', 10],
  ['ERR()', 'EXPECTED_EXPRESSION', 14],
  ['ERR.5', 'UNEXPECTED_TOKEN', 13],
  ['111ERR', 'UNEXPECTED_TOKEN', 13],
  ['AERR', 'UNEXPECTED_TOKEN', 11],
  ['ERRTHEN20', 'UNSUPPORTED_LEXICAL_FORM', 13],
])(
  'the selected PRINT register boundary rejects %s at its first invalid token',
  (item, code, column) => {
    try {
      parseProgram(`10 PRINT ${item}\n20 END`, options);
      throw new Error('Expected the malformed register boundary to be rejected');
    } catch (error) {
      expect(error).toMatchObject({
        diagnostic: {code, label: 10, line: 1, column, offset: column - 1},
      });
    }
  },
);

test('a compact register and inline ELSE retain separate source spans', () => {
  const tokens = tokenize('100 IF1=1THENPRINT ERRELSEPRINT ERL\r\n', {
    lexicalPolicy: 'selected-ma2',
  });
  const registerIndex = tokens.findIndex(({value}) => value === 'ERR');
  expect(tokens.slice(registerIndex, registerIndex + 2)).toMatchObject([
    {
      type: 'KEYWORD',
      raw: 'ERR',
      label: 100,
      start: {line: 1, column: 20, offset: 19},
      end: {line: 1, column: 23, offset: 22},
    },
    {
      type: 'KEYWORD',
      raw: 'ELSE',
      label: 100,
      start: {line: 1, column: 23, offset: 22},
      end: {line: 1, column: 27, offset: 26},
    },
  ]);
});

test('the numeric evaluator enforces bare error registers on supplied expression trees', () => {
  const source = parseLine('10 PRINT SQR(1)', options);
  if (source?.statement.type !== 'PrintStatement') throw new Error('Expected a print statement');
  const expression = source.statement.items[0];
  if (expression.type !== 'CallExpression') throw new Error('Expected a call expression');
  const numeric = createBasicPlusMa2ArraySession([], {errorRegisters: {ERR: 0, ERL: 0}});
  try {
    numeric.evaluateNode({...expression, name: 'ERR'});
    throw new Error('Expected the error-register argument to be rejected');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {code: 'INVALID_ARGUMENT_COUNT', label: 10, column: 10},
    });
  }
});

test('shared native dispatch rejects selected error instructions before any effects', () => {
  const prepared = prepareSelectedMa2Candidate('10 ON ERROR GOTO 30\n20 RESUME 30\n30 END');
  const evaluator = new Evaluator();
  const noEffect = () => {
    throw new Error('Unexpected native effect');
  };
  const policy = createNativeStatementPolicy({
    evaluator,
    data: noEffect,
    graphics: new GraphicsState(),
  });
  const context = {
    controlFlow: new ControlFlow(prepared, evaluator),
    host: createHost({write: noEffect, clear: noEffect}),
    callHost: noEffect,
    halt: noEffect,
    restart: noEffect,
    chain: noEffect,
  };
  for (const instruction of prepared.instructions.slice(0, 2)) {
    expect(() => policy.execute(instruction, context)).toThrow(
      'ON ERROR and RESUME require the selected BASIC-PLUS profile',
    );
  }
});

test('native ERROR and ERR retain their variable and computed dispatch semantics', () => {
  const writes: string[] = [];
  const native = new Basic({write: (text) => writes.push(text)});
  expect(native.run('10 ERROR=2:ERR=9\n20 ON ERROR GOTO 30,40\n30 END\n40 PRINT ERR').status).toBe(
    'halted',
  );
  expect(writes).toEqual(['9\n']);
  for (const dialect of ['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const)
    expect(() => parseProgram('10 RESUME 30\n30 END', {dialect})).toThrow();
});
