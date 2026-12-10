import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-print-condition-reference.json';
import {parseProgram} from '../parser/parser.ts';
import {validateProgram} from '../parser/program_validation.ts';
import {programInstructions} from './instructions.ts';
import {prepareSelectedMa2Candidate} from './prepared_program.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(
  reference.probes.filter(({name}) => name === 'NUM' || name === 'TEXT' || name === 'SKIP'),
)(
  'selected conditional PRINT matches the V4A and V4B $name probe on fresh runs',
  ({source, outputs}) => {
    const text = source.join('\r\n');
    const program = parseProgram(text, {dialect});
    const output: string[] = [];
    const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});

    expect(program.source).toBe(text);
    expect(basic.run(program).status).toBe('halted');
    expect(output.join('')).toBe(outputs.v4a);
    output.length = 0;
    expect(basic.run().status).toBe('halted');
    expect(output.join('')).toBe(outputs.v4b);
  },
);

test.each(reference.probes.filter(({name}) => name === 'IFERR' || name === 'UNLERR'))(
  'active conditional PRINT stops atomically on the $name probe',
  ({source}) => {
    const output: string[] = [];
    const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});

    try {
      basic.run(source.join('\n'));
      throw Error('Expected the active PRINT to stop on the invalid subscript');
    } catch (error) {
      expect(error).toMatchObject({
        diagnostic: {
          code: 'MA2_SUBSCRIPT_BOUNDS',
          label: 30,
          line: 3,
          column: 19,
          offset: 47,
        },
      });
    }
    expect(output).toEqual(['BEGIN\n']);
  },
);

test('a conditional PRINT retains physical spans and its colon successor in preparation', () => {
  const source = '20 END\r\n10 PRINT "IF:UNLESS"; UNLESS 1=0:PRINT "TAIL"';
  const prepared = prepareSelectedMa2Candidate(source);
  const [first, second] = prepared.instructions;
  const statement = first.statement;
  if (statement.type !== 'PrintStatement' || !statement.conditionModifier)
    throw Error('Expected conditional PRINT');
  const span = ({start, end}: typeof statement.location) => source.slice(start.offset, end.offset);
  const modifier = statement.conditionModifier;
  expect(modifier.kind).toBe('unless');
  expect(span(statement.location)).toBe('PRINT "IF:UNLESS"; UNLESS 1=0');
  expect(span(modifier.bodyLocation)).toBe('PRINT "IF:UNLESS";');
  expect(span(modifier.keywordLocation)).toBe('UNLESS');
  expect(span(modifier.condition.location)).toBe('1=0');
  if (modifier.condition.type !== 'Comparison') throw Error('Expected a comparison');
  expect(span(modifier.condition.operatorLocation)).toBe('=');
  expect(statement.location).toMatchObject({
    label: 10,
    start: {line: 2, column: 4, offset: 11},
    end: {line: 2, column: 33, offset: 40},
  });
  expect(prepared.labelIndices.get(10)).toBe(0);
  expect(first.nextIndex).toBe(1);
  expect(span(second.statement.location)).toBe('PRINT "TAIL"');
});

test('one Step covers each conditional PRINT and a skip preserves the output column', () => {
  const source =
    '10 GOTO 30\n20 END\n30 PRINT "A"; IF 1=1:PRINT "WRONG" UNLESS 1=1:PRINT TAB(3);"B"\n40 END';
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  basic.reset(source);

  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 4}});
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 22}});
  expect(output.join('')).toBe('A');
  expect(basic.step().nextLocation).toMatchObject({label: 30, start: {column: 47}});
  expect(output.join('')).toBe('A');
  expect(basic.step().nextLocation?.label).toBe(40);
  expect(output.join('')).toBe('A  B\n');
});

test('a skipped conditional PRINT consumes one instruction before its colon successor', async () => {
  const source = '10 PRINT "WRONG" IF 1=0:PRINT "TAIL"\n20 END';
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  const result = await basic
    .runAsync(source, {instructionLimit: 1})
    .catch((error: unknown) => error);
  expect(result).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 10, column: 25},
  });
  expect(output).toEqual([]);
});

test('conditional PRINT preflights the condition and items even after END', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  for (const [statement, code] of [
    ['PRINT "BODY" IF A$=1', 'UNSUPPORTED_MA2_STRING'],
    ['PRINT "BODY" UNLESS A$<1', 'UNSUPPORTED_MA2_STRING'],
    ['PRINT ATN(1) IF 1=0', 'UNSUPPORTED_FUNCTION'],
    ['PRINT TAB("A") UNLESS 1=1', 'UNSUPPORTED_MA2_TAB'],
    ['PRINT A(1,2) IF 1=0', 'ARRAY_RANK_MISMATCH'],
    ['PRINT "BODY" IF FNZ(1)=0', 'UNDEFINED_FUNCTION'],
  ]) {
    const source = ['10 PRINT "EARLY"', '20 END', '30 ' + statement, '40 DIM A(2)'].join('\n');
    try {
      basic.run(source);
      throw Error('Expected conditional PRINT to fail preflight');
    } catch (error) {
      expect(error).toMatchObject({diagnostic: {code, label: 30}});
    }
    expect(output).toEqual([]);
  }
});

test('conditional PRINT requires one top-level ordinary PRINT modifier', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  for (const statement of [
    'PRINT "BODY" IF 1',
    'PRINT "BODY" UNLESS 1=0 IF 1=1',
    'PRINT "BODY" IF 1=1 UNLESS 1=0',
    'PRINT "BODY" IF 1=1 FOR I=1 TO 2',
    'PRINT "BODY" FOR I=1 TO 2 UNLESS 1=0',
    'PRINT USING B$,2 IF 1=1',
    'PRINT USING B$,2 UNLESS 1=0',
    'IF 1=1 THEN PRINT "BODY" IF 1=0',
    'IF 1=1 THEN PRINT "BODY" UNLESS 1=1',
    'A=1 UNLESS 1=0',
  ]) {
    expect(() => basic.run(['10 PRINT "EARLY"', '20 END', '30 ' + statement].join('\n'))).toThrow();
    expect(output).toEqual([]);
  }

  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    for (const keyword of ['IF', 'UNLESS'])
      expect(() =>
        parseProgram('10 PRINT "BODY" ' + keyword + ' 1=1\n20 END', {dialect: other}),
      ).toThrow();
});

test('conditional PRINT remains source-bound and rejects malformed supplied modifier fields', () => {
  const supplied = structuredClone(parseProgram('10 PRINT "BODY" UNLESS 1=0\n20 END', {dialect}));
  const statement = supplied.lines[0].statement;
  if (statement.type !== 'PrintStatement' || !statement.conditionModifier)
    throw Error('Expected conditional PRINT');
  Reflect.set(statement.conditionModifier, 'kind', 'if');
  expect(() => new Basic({}, {dialect}).run(supplied)).toThrow(
    'Supplied candidate tree disagrees with its source',
  );

  for (const modifierFields of [
    {conditionModifier: undefined},
    {conditionModifier: {kind: 'if'}},
    {forModifier: undefined},
  ]) {
    const lines = structuredClone(supplied.lines);
    Object.assign(lines[0].statement, modifierFields);
    expect(() => programInstructions(lines, {ma2StatementModifiers: true})).toThrow(
      'Expected a condition after the PRINT IF or UNLESS modifier',
    );
  }
  for (const source of ['10 PRINT "BODY"', '10 PRINT "BODY":END', '10 END']) {
    const lines = structuredClone(parseProgram(source).lines);
    Object.assign(lines[0].statement, {conditionModifier: undefined});
    expect(() => validateProgram(lines)).toThrow();
  }
});
