import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-def-fn-reference.json' with {type: 'json'};
import {parseLine, parseProgram, validateProgram} from '../parser/parser.ts';
import {ControlFlow} from './control_flow.ts';
import {Evaluator} from './evaluator.ts';
import {GraphicsState} from './graphics.ts';
import {createHost} from './host.ts';
import {programInstructions} from './instructions.ts';
import {createNativeStatementPolicy} from './native_statement_policy.ts';
import {prepareSelectedMa2Candidate} from './prepared_program.ts';
import Basic from './runtime.ts';

const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
const archived = (name: string) => reference.probes.find((probe) => probe.name === name)!;

test.each(['FALLTH', 'CASTBL', 'LETBLK', 'BLMODE', 'BLTYES', 'BLFWOR', 'BLFARG'])(
  'selected numeric block DEF matches both archived %s runs',
  (name) => {
    const {listing, runs} = archived(name);
    const program = parseProgram(listing, options);
    let output = '';
    const basic = new Basic({write: (text) => (output += text)}, options);
    expect(program.source).toBe(listing);
    for (const run of runs) {
      output = '';
      expect(basic.run(program).status).toBe('halted');
      expect(output).toBe(run.replaceAll('\r\n', '\n'));
    }
  },
);

test('block DEF steps over its body and restores the formal after a call', () => {
  const {listing} = archived('LETBLK');
  const basic = new Basic({}, options);
  basic.reset(listing);
  expect(basic.step().nextLocation?.label).toBe(10);
  expect(basic.step().nextLocation?.label).toBe(20);
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(basic.step().nextLocation?.label).toBe(80);
  expect(basic.variables).toEqual([
    {name: 'X', value: 8},
    {name: 'B', value: 2},
  ]);
  expect(basic.step().nextLocation?.label).toBe(90);
  expect(basic.variables).toEqual([
    {name: 'X', value: 8},
    {name: 'B', value: 3},
  ]);
  expect(basic.step().status).toBe('halted');
});

test('a failing block expression keeps its body location and completed global assignments', () => {
  const {listing} = archived('BLKERR');
  const basic = new Basic({}, options);
  expect(() => basic.run(listing)).toThrow('MA2 numeric-event: 61');
  expect(basic.state.diagnostic).toMatchObject({
    code: 'MA2_NUMERIC_EVENT',
    label: 60,
    line: 6,
    column: 9,
  });
  expect(basic.variables).toEqual([
    {name: 'X', value: 8},
    {name: 'B', value: 3},
    {name: 'Y', value: 9},
  ]);
});

test('block assignments consume the shared function work budget with the result', () => {
  const assignments = Array<string>(1365).fill('B=B+1').join(':');
  const source = [
    '10 PRINT FNA(1);FNA(2)',
    '20 END',
    '30 DEF FNA(X)',
    '40 ' + assignments,
    '50 FNA=X',
    '60 FNEND',
  ].join('\n');
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, options);
  expect(() => basic.run(source)).toThrow('Selected MA2 permits at most 4096');
  expect(basic.state.diagnostic).toMatchObject({code: 'FUNCTION_LIMIT', label: 10, column: 17});
  expect(basic.variables).toEqual([{name: 'B', value: 1365}]);
  expect(output).toEqual([]);
});

test('block declarations use numbered order and later rows retain physical locations', () => {
  const source = [
    '60 FNEND',
    '20 DEF FNA(X)',
    '50 FNA=-(X+1)',
    '30 X=X+2',
    '10 X=9',
    '80 END',
    '70 PRINT FNA(2);X',
  ].join('\n');
  const program = parseProgram(source, options);
  expect(program.lines[3].statement.location.start.line).toBe(3);
  const writes: string[] = [];
  expect(new Basic({write: (text) => writes.push(text)}, options).run(program).status).toBe(
    'halted',
  );
  expect(writes).toEqual(['-5  9 \n']);
});

test('word literals in floating block assignments follow label order and keep physical spans', () => {
  const {listing} = archived('BLFWOR');
  const rows = listing.trimEnd().split('\r\n');
  const source = [rows[5], rows[0], rows[3], rows[2], rows[4], rows[1]].join('\r\n');
  const program = parseProgram(source, options);
  const assignment = program.lines.find(({label}) => label === 40)?.statement;
  expect(assignment).toMatchObject({
    type: 'LetStatement',
    expression: {location: {label: 40, start: {line: 3, column: 6}}},
  });
  const writes: string[] = [];
  expect(new Basic({write: (text) => writes.push(text)}, options).run(program).status).toBe(
    'halted',
  );
  expect(writes).toEqual([' 3 \n']);
});

test('a numbered block leaves the surrounding floating assignment syntax unchanged', () => {
  expect(() => parseLine('40 B=3%', options)).toThrow('Unsupported MA2 literal: integer-kind');
  const {listing} = archived('BLFWOR');
  const source = '70 B=3%\r\n' + listing;
  try {
    parseProgram(source, options);
    throw new Error('Expected a top-level word literal to be rejected');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {code: 'UNSUPPORTED_NUMERIC_LITERAL', label: 70, line: 1, column: 6},
    });
  }
});

test.each(
  [
    ['40 FNEND', 40],
    ['40 FNA=1', 40],
    ['40 DEF FNA(X)', 40],
    ['40 DEF FNA(X)\n50 FNEND', 50],
    ['40 DEF FNA(X)\n45 X=1\n50 FNEND', 50],
    ['40 DEF FNA(X)\n45 FNB=1\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=1:X=2\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=1:FNA=2\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 PRINT X\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 GOTO 60\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 DEF FNB(X)\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 X=1 IF X=0\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 A(1)=1\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 A$="S"\n50 FNA=X\n60 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=X+B$\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=X+A(1)\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=SQR(X)\n50 FNEND', 45],
    ['40 DEF FNA(X)\n45 FNA=FNB(X)\n50 FNEND\n60 DEF FNB(X)=X', 45],
    ['40 DEF FNA(X)\n45 FNA=X\n50 FNEND\n60 DEF FNA(X)=1', 60, 'DUPLICATE_FUNCTION'],
  ].map(([tail, label, code]) => ({tail, label, code})),
)(
  'selected block preflight rejects invalid dead source $tail before output',
  ({tail, label, code}) => {
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, options);
    try {
      basic.run('10 PRINT "BEFORE"\n20 END\n' + tail);
      throw new Error('Expected block preflight to fail');
    } catch (error) {
      expect(error).toMatchObject({diagnostic: {code: code ?? 'UNSUPPORTED_MA2_FUNCTION', label}});
    }
    expect(writes).toEqual([]);
  },
);

test.each([
  'GOTO 40',
  'GOSUB 50',
  'ON 1 GOSUB 40, 60',
  'IF 1=1 THEN 40 ELSE 60',
  'ON ERROR GOTO 40',
  'RESUME 50',
])('selected preflight rejects %s into a function-only label', (body) => {
  const src = '10 ' + body + '\n20 END\n30 DEF FNA(X)\n40 FNA=X\n50 FNEND\n60 END';
  expect(() => parseProgram(src, options)).toThrow('Transfers into a block DEF body or FNEND');
});

test('a block body cannot contain more assignments than its function work budget', () => {
  const assignments = Array<string>(4096).fill('B=1').join(':');
  const source = '10 END\n20 DEF FNA(X)\n30 ' + assignments + '\n40 FNA=X\n50 FNEND';
  expect(() => parseProgram(source, options)).toThrow('block DEF exceeds the function body budget');
});

test('native syntax and native supplied paths stay separate from block declarations', () => {
  expect(parseLine('10 FNEND=12')?.statement.type).toBe('LetStatement');
  expect(parseLine('10 FNEND', options)?.statement.type).toBe('FnEndStatement');
  const header = parseLine('10 DEF FNA(X)', options)!;
  const closer = parseLine('30 FNEND', options)!;
  expect(header.statement.type).toBe('DefBlockStatement');
  expect(() => validateProgram([{...header, dialect: 'native'}])).toThrow('Block DEF and FNEND');
  const prepared = prepareSelectedMa2Candidate('10 DEF FNA(X)\n20 FNA=X\n30 FNEND\n40 END');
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
    host: createHost({write: noEffect}),
    callHost: noEffect,
    halt: noEffect,
    restart: noEffect,
    chain: noEffect,
  };
  for (const instruction of programInstructions([header, closer]))
    expect(() => policy.execute(instruction, context)).toThrow('Block DEF and FNEND');
});
