import assert from 'node:assert/strict';
import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-indexed-input-reference.json';
import {Basic, parseProgram} from '../index.ts';
import {createSelectedMa2Session} from './ma2_state_program.ts';
import {SelectedMa2ErrorEvent} from './ma2_error_event.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

test.each(reference.probes)('selected indexed INPUT matches archive $name', async (probe) => {
  const program = parseProgram(probe.source.join('\r\n'), options);
  let output = '';
  let answers: string[] = [];
  const basic = new Basic(
    {
      write: (text) => (output += text),
      readLine(prompt) {
        output += (prompt ?? '') + '? ';
        return Promise.resolve(answers.shift() ?? null);
      },
    },
    options,
  );
  for (const archivedRun of probe.runs) {
    output = '';
    answers = [...probe.answers];
    // The host owns typed echo, CRLF rendering and the monitor's blank before Ready.
    const expected = archivedRun.join('').replaceAll('\r\n', '\n').slice(0, -1);
    expect((await basic.runAsync(program)).status).toBe('halted');
    expect(output).toBe(expected);
    expect(answers).toEqual([]);
  }
});

test('Step transfers a faulting INPUT to its handler and RESUME retries the source line', async () => {
  const answers = ['X', '4'];
  const output: string[] = [];
  const source = [
    '10 DIM A(2)',
    '20 ON ERROR GOTO 100',
    '30 PRINT "PREFIX";:INPUT A(1):PRINT A(1)',
    '40 END',
    '100 PRINT TAB(3);ERR;ERL',
    '110 RESUME',
  ].join('\n');
  const basic = new Basic(
    {
      write: (text) => output.push(text),
      readLine: () => Promise.resolve(answers.shift() ?? null),
    },
    options,
  );
  basic.reset(source);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(30);
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 20}});
  expect((await basic.stepAsync()).nextLocation?.label).toBe(100);
  expect(basic.state.currentLocation).toMatchObject({label: 30, start: {column: 20}});
  expect(basic.arrays[0].values).toEqual([0, 0, 0]);
  expect(basic.step().nextLocation?.label).toBe(110);
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 4}});
  basic.step();
  expect((await basic.stepAsync()).nextLocation?.label).toBe(30);
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(basic.step().status).toBe('halted');
  expect(output).toEqual(['PREFIX', '    52  30 \n', 'PREFIX', ' 4 \n']);
});

test('malformed scalar-only INPUT lists retain their retry path with a handler installed', async () => {
  const answers = ['X', '3,4'];
  let output = '';
  const basic = new Basic(
    {
      write: (text) => (output += text),
      readLine(prompt) {
        output += (prompt ?? '') + '? ';
        return Promise.resolve(answers.shift() ?? null);
      },
    },
    options,
  );
  const source = '10 ON ERROR GOTO 100\n20 INPUT X,Y\n30 PRINT X;Y\n40 END\n100 END';
  expect((await basic.runAsync(source)).status).toBe('halted');
  expect(output).toBe('? ILLEGAL NUMBER at line 20 \n?  3  4 \n');
  expect(answers).toEqual([]);
});

test.each([
  {target: 'A(10)', untouched: 'A(0)', bounds: [10], answer: '8'},
  {target: 'A(10,10)', untouched: 'A(0,0)', bounds: [10, 10], answer: '6'},
])(
  'indexed INPUT uses implicit dimensions for $target',
  async ({target, untouched, bounds, answer}) => {
    const writes: string[] = [];
    const basic = new Basic(
      {write: (text) => writes.push(text), readLine: () => Promise.resolve(answer)},
      options,
    );
    expect(
      (await basic.runAsync(`10 INPUT ${target}\n20 PRINT ${target};${untouched}\n30 END`)).status,
    ).toBe('halted');
    expect(basic.arrays[0].bounds).toEqual(bounds);
    expect(writes).toEqual([` ${answer}  0 \n`]);
  },
);

test('unhandled indexed INPUT faults retain earlier fields and locate the failing subscript', async () => {
  const basic = new Basic({readLine: () => Promise.resolve('7,8,9')}, options);
  await assert.rejects(
    basic.runAsync('10 DIM A(2)\n20 INPUT A(1),A(3),A(2)\n30 END'),
    (error: unknown) => {
      expect(error).toMatchObject({
        diagnostic: {code: 'MA2_SUBSCRIPT_BOUNDS', label: 20, line: 2, column: 17},
      });
      return true;
    },
  );
  expect(basic.arrays[0].values).toEqual([0, 7, 0]);
});

test.each(['cancel', 'replace'] as const)(
  '%s preserves an indexed prefix and keeps a late answer out of fresh array storage',
  async (action) => {
    const pending = Promise.withResolvers<string>();
    const continuation = Promise.withResolvers<void>();
    let reads = 0;
    const basic = new Basic(
      {
        readLine() {
          if (reads++ === 0) return Promise.resolve('7');
          continuation.resolve();
          return pending.promise;
        },
      },
      options,
    );
    const operation = basic.runAsync('10 DIM A(2)\n20 INPUT A(1),A(2)\n30 END');
    await continuation.promise;
    const previous = basic.arrays[0];
    expect(previous.values).toEqual([0, 7, 0]);
    if (action === 'cancel') {
      expect(basic.cancel().status).toBe('halted');
      expect(basic.arrays).toEqual([previous]);
    }
    basic.run('10 DIM A(2)\n20 A(2)=6\n30 END');
    await assert.rejects(operation, {name: 'AbortError'});
    pending.resolve('9');
    await Promise.resolve();
    expect(previous.values).toEqual([0, 7, 0]);
    expect(basic.arrays[0].values).toEqual([0, 0, 6]);
  },
);

test('indexed INPUT validates unsupported array forms and ranks before host effects', () => {
  let effects = 0;
  const basic = new Basic(
    {readLine: () => (effects++, Promise.resolve('1')), write: () => effects++},
    options,
  );
  for (const [body, code] of [
    ['DIM A(2):INPUT A(1,2)', 'ARRAY_RANK_MISMATCH'],
    ['DIM A$(2):INPUT A$(1)', 'UNSUPPORTED_MA2_INPUT'],
    ['DIM A(2):INPUT A("X")', 'TYPE_MISMATCH'],
  ]) {
    assert.throws(
      () => basic.reset('10 PRINT "UNREACHABLE"\n20 END\n30 ' + body),
      (error: unknown) => {
        expect(error).toMatchObject({diagnostic: {code, label: 30}});
        return true;
      },
    );
  }
  expect(effects).toBe(0);
});

test('internal resumable INPUT takes the same handler and counts the same instruction', async () => {
  const session = createSelectedMa2Session(
    '10 DIM A(2)\n20 ON ERROR GOTO 100\n30 INPUT A(3)\n40 END\n100 PRINT ERR;ERL\n110 RESUME 40',
  );
  expect(session.advance()).toMatchObject({status: 'waiting', executed: 2});
  expect(
    await session.resumeInput({readLine: () => Promise.resolve('6')}, new AbortController().signal),
  ).toMatchObject({status: 'halted', executed: 6, output: ' 55  30 \n'});
});

test('internal retry writer failures cannot route a foreign MA2 event to a BASIC handler', async () => {
  const session = createSelectedMa2Session(
    '10 ON ERROR GOTO 100\n20 INPUT A,B\n30 END\n100 PRINT ERR;ERL\n110 RESUME 30',
  );
  const location = parseProgram('10 END', options).lines[0].statement.location;
  const foreign = new SelectedMa2ErrorEvent(55, 'Foreign array failure', location);
  expect(session.advance()).toMatchObject({status: 'waiting', executed: 1});
  const input = session.resumeInput(
    {
      readLine: () => Promise.resolve('X'),
      write() {
        throw foreign;
      },
    },
    new AbortController().signal,
  );
  await assert.rejects(input, (error: unknown) => error === foreign);
  expect(() => session.advance()).toThrow(foreign.message);
});

test('internal optional writer lookup is deferred to retries and accessor failures end the run', async () => {
  const location = parseProgram('10 END', options).lines[0].statement.location;
  const foreign = new SelectedMa2ErrorEvent(55, 'Closed writer', location);
  let lookups = 0;
  let answer = '4';
  const host = {
    readLine: () => Promise.resolve(answer),
    get write(): (text: string) => void {
      lookups++;
      throw foreign;
    },
  };
  const signal = new AbortController().signal;
  const completed = createSelectedMa2Session('10 INPUT A(1)\n20 PRINT A(1)\n30 END');
  expect(completed.advance()).toMatchObject({status: 'waiting'});
  expect(await completed.resumeInput(host, signal)).toMatchObject({
    status: 'halted',
    executed: 3,
    output: ' 4 \n',
  });
  expect(lookups).toBe(0);

  answer = 'X';
  const retried = createSelectedMa2Session(
    '10 ON ERROR GOTO 100\n20 INPUT A,B\n30 END\n100 PRINT ERR;ERL\n110 RESUME 30',
  );
  expect(retried.advance()).toMatchObject({status: 'waiting'});
  await assert.rejects(retried.resumeInput(host, signal), (error: unknown) => error === foreign);
  expect(() => retried.advance()).toThrow(foreign.message);
  expect(lookups).toBe(1);
});
