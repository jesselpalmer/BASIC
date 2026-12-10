import {describe, expect, test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import * as publicAPI from '../index.ts';
import {BASIC_PLUS_STRING_LIMIT} from './basic_plus_strings.ts';
import {preflightBasicPlusMa2Candidate} from '../parser/ma2_candidate_support.ts';
import {readSelectedMa2Input} from './ma2_statement_input.ts';
import {SelectedMa2StringState} from './ma2_replay_strings.ts';
import type {Comparison, NodeOf} from './types.ts';

const fixture = readFileSync(
  join(import.meta.dir, '../../scripts/package/fixtures/classic/1check-mar75-text.bas'),
  'utf8',
);
const instructions = preflightBasicPlusMa2Candidate(fixture).instructions;
function statement(label: number) {
  const result = instructions.find((instruction) => instruction.label === label)?.statement;
  if (!result) throw Error('Missing fixture statement');
  return result;
}
function replay(label: number): NodeOf<'IfStatement'> & {readonly condition: Comparison} {
  const result = statement(label);
  if (result.type !== 'IfStatement' || result.condition.type !== 'Comparison')
    throw Error('Expected IF comparison');
  return {...result, condition: result.condition};
}
function input(): NodeOf<'InputStatement'> {
  const result = statement(562);
  if (result.type !== 'InputStatement') throw Error('Expected INPUT');
  return result;
}

describe('selected MA2 replay string state', () => {
  test('binds the source B$ image and compares fixture replay branches with blank padding', async () => {
    const state = new SelectedMa2StringState();
    const image = statement(72);
    if (image.type !== 'LetStatement') throw Error('Expected image assignment');
    state.assignSource(image);
    expect(state.resolve(replay(570).condition.right)).toBe('YES');
    expect(state.snapshot()).toEqual([{name: 'B$', value: '## ##  ##  ##  ##  ##  ##  ##'}]);
    for (const [answer, yes, no] of [
      ['YES', true, false],
      ['YES  ', true, false],
      ['NO', false, true],
      ['MAYBE', false, false],
      ['', false, false],
    ] as const) {
      const response = await readSelectedMa2Input(
        {readLine: () => Promise.resolve(answer)},
        input(),
        new AbortController().signal,
      );
      if (response.kind !== 'value') throw Error('Expected selected response');
      state.commitInput(input(), response);
      expect(state.compareReplay(replay(570).condition)).toBe(yes);
      expect(state.compareReplay(replay(575).condition)).toBe(no);
    }
    const prior = state.snapshot();
    expect(Object.isFrozen(prior)).toBe(true);
    expect(Object.isFrozen(prior[0])).toBe(true);
    state.reset();
    expect(state.snapshot()).toEqual([]);
    expect(prior).toContainEqual({name: 'A$', value: ''});
    expect(state.compareReplay(replay(570).condition)).toBe(false);
    expect(state.resolve(replay(570).condition.left)).toBe('');
    expect(state.snapshot()).toEqual([]);
    expect('SelectedMa2StringState' in publicAPI).toBe(false);
  });

  test('rejects unsupported assignments, mismatched input and comparisons before writes', () => {
    const state = new SelectedMa2StringState();
    const assign = publicAPI.parseProgram('10 A$=A$+42').lines[0].statement;
    if (assign.type !== 'LetStatement') throw Error('Expected LET');
    expect(() => state.assignSource(assign)).toThrow('short string scalar or literal');
    const arrayWrite = publicAPI.parseProgram('5 DIM A$(1)\n10 A$(1)="YES"').lines[1].statement;
    if (arrayWrite.type !== 'LetStatement') throw Error('Expected LET');
    expect(() => state.validateAssignment(arrayWrite)).toThrow('short scalar target');
    expect(() => state.commitInput(input(), {kind: 'value', target: 'F', value: 'YES'})).toThrow(
      'matching selected string',
    );
    expect(() => state.commitInput(input(), {kind: 'value', target: 'A$', value: 'Ω'})).toThrow(
      'character-domain',
    );
    expect(state.snapshot()).toEqual([]);
    const numeric = publicAPI.parseProgram('10 IF 1=1 THEN 20\n20 END').lines[0].statement;
    if (numeric.type !== 'IfStatement' || numeric.condition.type !== 'Comparison')
      throw Error('Expected IF comparison');
    const comparison = numeric.condition;
    expect(() => state.validateReplay(comparison)).toThrow('short string scalar or literal');
    expect(() => state.resolve(comparison.left)).toThrow('selected short string');
    expect(state.resolve(replay(570).condition.left)).toBe('');
    expect(state.snapshot()).toEqual([]);
  });

  test('joins scalar strings and preserves the target after a concatenation limit', () => {
    const state = new SelectedMa2StringState();
    const program = publicAPI.parseProgram('10 A$="A"+("B"+"C")\n20 A$=A$+"X"');
    const complete = program.lines[0].statement;
    const oversized = program.lines[1].statement;
    if (complete.type !== 'LetStatement' || oversized.type !== 'LetStatement')
      throw Error('Expected string assignments');
    state.assignSource(complete);
    expect(state.readScalar('A$')).toBe('ABC');
    const limit = 'X'.repeat(BASIC_PLUS_STRING_LIMIT);
    state.commitInput(input(), {kind: 'value', target: 'A$', value: limit});
    expect(() => state.assignSource(oversized)).toThrow('exceeds the byte-string limit');
    expect(state.readScalar('A$')).toBe(limit);
  });

  test.each([
    ['MID("ABC",2,1)', 'MID requires 3 arguments', 2],
    ['CHR$(65)', 'CHR$ requires one argument', 0],
  ])(
    'rejects a malformed string call before validating its operands',
    (expression, message, argumentCount) => {
      const program = publicAPI.parseProgram('10 PRINT ' + expression, {
        dialect: 'basic-plus-v4a12-ma2',
      });
      const statement = program.lines[0].statement;
      const operand = statement.type === 'PrintStatement' ? statement.items[0] : undefined;
      if (operand?.type !== 'CallExpression') throw Error('Expected a string call');

      const calls: string[] = [];
      const state = new SelectedMa2StringState({
        validateNumber: () => calls.push('validate'),
        evaluate: () => {
          calls.push('evaluate');
          return 'B';
        },
        validateArray: () => calls.push('validate array'),
        writeArray: () => calls.push('write array'),
        markWordLiterals: () => {},
      });
      const incomplete = {...operand, arguments: operand.arguments.slice(0, argumentCount)};

      try {
        state.resolve(incomplete);
        throw new Error('Expected the string state to reject the malformed call');
      } catch (error) {
        expect(error).toMatchObject({
          diagnostic: {code: 'UNSUPPORTED_MA2_STRING', label: 10, line: 1, column: 10, message},
        });
      }
      expect(calls).toEqual([]);
    },
  );
});
