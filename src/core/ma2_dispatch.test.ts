import {describe, expect, test} from 'bun:test';
import reference from '../../docs/rsts-ma2-dispatch-reference.json';
import {Basic, BasicRuntimeError, BasicSyntaxError, parseLine, parseProgram} from '../index.ts';
import {createSelectedMa2Session} from './ma2_state_program.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;

function setup() {
  const output: string[] = [];
  return {basic: new Basic({write: (text) => output.push(text)}, options), output};
}

function failWith(
  action: () => unknown,
  expected: typeof BasicSyntaxError | typeof BasicRuntimeError,
) {
  try {
    action();
  } catch (error) {
    if (error instanceof expected) return error.diagnostic;
    throw error;
  }
  throw Error('Expected dispatch to fail');
}

describe('selected MA2 computed dispatch', () => {
  for (const probe of reference.probes) {
    const source = probe.source.join('\n');
    if (probe.name === 'UNSEL') {
      test('requires even unselected archived targets to resolve before effects', () => {
        const {basic, output} = setup();
        expect(failWith(() => basic.run(source), BasicSyntaxError)).toMatchObject({
          code: 'MISSING_TARGET',
          label: 10,
          column: probe.source[0].indexOf('99') + 1,
        });
        expect(output).toEqual([]);
      });
    } else if (probe.output.startsWith('ON STATEMENT OUT OF RANGE')) {
      test(`stops at the original selector for ${probe.name}`, () => {
        const {basic, output} = setup();
        expect(failWith(() => basic.run(source), BasicRuntimeError)).toMatchObject({
          code: 'DISPATCH_RANGE',
          label: 10,
          column: 7,
          offset: 6,
        });
        expect(output).toEqual([]);
        expect(basic.state.nextLocation).toBeNull();
      });
    } else {
      test(`matches archived ${probe.name} output on fresh runs`, () => {
        const {basic, output} = setup();
        expect(basic.run(parseProgram(source, options)).status).toBe('halted');
        expect(basic.run().status).toBe('halted');
        expect(output.join('')).toBe(probe.output.repeat(2));
      });
    }
  }

  test('preserves compact source spans and returns to the physical colon successor', () => {
    const call = '10ON(2.9)GOSUB0010,00100:PRINT "TAIL":END';
    const source = `100 PRINT "SUB":RETURN\r\n${call}`;
    const line = parseLine(call, {line: 2, offset: source.indexOf(call), ...options});
    const statement = line?.statement;
    if (statement?.type !== 'StatementSequence') throw Error('Expected a statement sequence');
    const dispatch = statement.statements[0];
    if (dispatch.type !== 'OnStatement') throw Error('Expected dispatch');
    expect(dispatch.transfer).toBe('gosub');
    expect(dispatch.targets[1]).toMatchObject({
      value: 100,
      raw: '00100',
      location: {start: {line: 2, column: call.indexOf('00100') + 1}},
    });
    expect(Object.isFrozen(dispatch.targets)).toBe(true);

    const {basic, output} = setup();
    const program = parseProgram(source, options);
    expect(program.source).toBe(source);
    basic.reset(program);
    expect(basic.step().nextLocation).toMatchObject({label: 100, start: {line: 1, column: 5}});
    expect(basic.step().nextLocation).toMatchObject({label: 100, start: {line: 1, column: 17}});
    expect(basic.step().nextLocation).toMatchObject({
      label: 10,
      start: {line: 2, column: call.indexOf('PRINT') + 1},
    });
    expect(basic.step().nextLocation).toMatchObject({
      label: 10,
      start: {line: 2, column: call.indexOf('END') + 1},
    });
    expect(basic.step().status).toBe('halted');
    expect(output.join('')).toBe('SUB\nTAIL\n');
  });

  test('preflights dead selectors and targets and rejects edits to a source-bound Program', () => {
    const {basic, output} = setup();
    basic.reset('10 PRINT "LOADED":END');
    for (const [source, code] of [
      ['10 PRINT "EARLY":END\n20 ON 1 GOTO 30,99\n30 END', 'MISSING_TARGET'],
      ['10 PRINT "EARLY":END\n20 ON "TEXT" GOSUB 30\n30 RETURN', 'TYPE_MISMATCH'],
    ] as const) {
      expect(failWith(() => basic.run(source), BasicSyntaxError)).toMatchObject({code, label: 20});
    }
    const forged = structuredClone(parseProgram('10 ON 1 GOTO 20,30\n20 END\n30 END', options));
    const statement = forged.lines[0].statement;
    if (statement.type !== 'OnStatement') throw Error('Expected dispatch');
    Reflect.set(statement.targets[1], 'value', 20);
    expect(() => basic.reset(forged)).toThrow('Supplied candidate tree disagrees with its source');
    expect(output).toEqual([]);
    expect(basic.run().status).toBe('halted');
    expect(output).toEqual(['LOADED\n']);
  });

  for (const [transfer, selector, variable] of [
    ['GOTO', 'A$+1', 'A$'],
    ['GOSUB', 'INT(2+(-B$))', 'B$'],
  ] as const) {
    test(`locates a string operand inside the ${transfer} selector before execution`, () => {
      const dispatchLine = `20 ON ${selector} ${transfer} 30`;
      const source = `10 PRINT "EARLY":END\n${dispatchLine}\n30 END`;
      const {basic, output} = setup();
      expect(failWith(() => basic.run(source), BasicSyntaxError)).toMatchObject({
        code: 'UNSUPPORTED_EXPRESSION',
        label: 20,
        line: 2,
        column: dispatchLine.indexOf(variable) + 1,
        offset: source.indexOf(variable),
      });
      expect(output).toEqual([]);
    });
  }

  test('uses the existing loop and call owners and budgets one step per dispatch', () => {
    const source =
      '10 FOR I=1 TO 2:ON I GOSUB 100,200:NEXT I:END\n100 PRINT "ONE":RETURN\n200 PRINT "TWO":RETURN';
    const session = createSelectedMa2Session(source, 2);
    expect(session.step().nextLocation?.label).toBe(10);
    expect(session.step()).toMatchObject({executed: 2, nextLocation: {label: 100}});
    expect(() => session.step()).toThrow('Instruction limit of 2 reached');
    const stopped = createSelectedMa2Session(source);
    stopped.step();
    stopped.step();
    expect(stopped.cancel()).toMatchObject({status: 'halted', executed: 2, output: ''});
    expect(stopped.step()).toMatchObject({status: 'halted', executed: 2, output: ''});
    expect(createSelectedMa2Session(source).advance().output).toBe('ONE\nTWO\n');
  });

  test('consumes one value of the selected random stream during selector evaluation', () => {
    const expected = setup();
    expected.basic.run('10 A=RND(0)\n20 PRINT INT(1000*RND(0)):END');
    const {basic, output} = setup();
    basic.run('10 ON 1+INT(RND(0)) GOTO 20\n20 PRINT INT(1000*RND(0)):END');
    expect(output).toEqual(expected.output);
  });

  test('keeps the target bound and literal labels under the normal parser', () => {
    const fullList = '20,'.repeat(4095) + '20';
    expect(parseProgram(`10 ON 1 GOTO ${fullList}\n20 END`, options).lines).toHaveLength(2);
    expect(
      failWith(() => parseProgram(`10 ON 1 GOTO ${fullList},20\n20 END`, options), BasicSyntaxError)
        .code,
    ).toBe('DISPATCH_LIMIT');
    for (const target of ['32768', '-1', '2.1', '1E1', 'N']) {
      expect(
        failWith(() => parseLine(`10 ON 1 GOSUB ${target}`, options), BasicSyntaxError).code,
      ).toBe('INVALID_TARGET');
    }
  });
});
