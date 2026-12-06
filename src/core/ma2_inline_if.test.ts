import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-inline-if-reference.json';
import {parseProgram} from '../parser/parser.ts';
import {tokenize} from '../parser/tokenizer.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(reference.probes.filter(({entryResponses}) => entryResponses.length === 0))(
  'selected inline IF executes the exact V4A $name listing on fresh runs',
  ({listing, runs}) => {
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    const program = parseProgram(listing, {dialect});
    expect(program.source).toBe(listing);
    expect(program.lines.map(({source}) => source + '\r\n').join('')).toBe(listing);
    expect(basic.run(program).status).toBe('halted');
    expect(writes.join('')).toBe(runs[0].replaceAll('\r\n', '\n'));
    writes.length = 0;
    expect(basic.run().status).toBe('halted');
    expect(writes.join('')).toBe(runs[1].replaceAll('\r\n', '\n'));
  },
);

test.each(reference.probes.filter(({entryResponses}) => entryResponses.length > 0))(
  'rejects the archive $name separator form before any output',
  ({keys, name}) => {
    const source = keys.map((row) => row.slice(0, -1) + '\r\n').join('');
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    const offset = source.indexOf(name === 'IFELCO' ? 'ELSE' : '\\');
    const line = name === 'IFELCO' ? 1 : 2;
    const label = name === 'IFELCO' ? 10 : 20;

    try {
      basic.run(source);
      throw Error('Expected a separator diagnostic');
    } catch (error) {
      expect(error).toMatchObject({
        diagnostic: {code: 'UNSUPPORTED_LEXICAL_FORM', label, line, offset},
      });
    }
    expect(writes).toEqual([]);
  },
);

test('bare and parenthesized decimals before ELSE retain distinct stored values', () => {
  const {listing} = reference.probes.find(({name}) => name === 'ELNUM')!;
  const basic = new Basic({}, {dialect});
  const program = structuredClone(parseProgram(listing, {dialect}));
  expect(basic.run(program).status).toBe('halted');
  expect(basic.variables.find(({name}) => name === 'A')?.value).toBe(123451);
  const fractional = basic.variables.find(({name}) => name === 'B')?.value;
  expect(fractional).toBeCloseTo(0.0123451, 8);

  const direct = program.lines[0].statement;
  const grouped = program.lines[1].statement;
  if (
    direct.type !== 'InlineIfStatement' ||
    direct.consequent.type !== 'LetStatement' ||
    direct.consequent.expression.type !== 'Ma2NumberLiteral' ||
    grouped.type !== 'InlineIfStatement' ||
    grouped.consequent.type !== 'LetStatement' ||
    grouped.consequent.expression.type !== 'GroupExpression' ||
    grouped.consequent.expression.expression.type !== 'Ma2NumberLiteral'
  )
    throw Error('Expected two literal assignments');
  const literal = direct.consequent.expression;
  const raw = '.0123451';
  const offset = listing.indexOf(raw);
  expect(literal).toMatchObject({
    raw,
    location: {
      label: 10,
      start: {line: 1, column: offset + 1, offset},
      end: {line: 1, column: offset + raw.length + 1, offset: offset + raw.length},
    },
  });
  Reflect.set(literal, 'words', grouped.consequent.expression.expression.words);
  expect(() => new Basic({}, {dialect}).run(program)).toThrow(
    'Supplied candidate tree disagrees with its source',
  );
});

test('an open string in a continued ELSE keeps its physical span and raw spelling', () => {
  const {listing} = reference.probes.find(({name}) => name === 'OPLFEL')!;
  const raw = '"OPEN';
  const offset = listing.indexOf(raw);
  const literal = tokenize(listing, {lexicalPolicy: 'selected-ma2'}).find(
    (token) => token.raw === raw,
  );
  expect(literal).toMatchObject({
    type: 'STRING',
    value: 'OPEN',
    label: 10,
    start: {line: 2, column: 12, offset},
    end: {line: 2, column: 17, offset: offset + raw.length},
  });
});

test('steps the condition and selected branch separately on a continued row', async () => {
  const source = '10 IF 1=0 THEN PRINT "WRONG"\n\rELSE PRINT "RIGHT":PRINT "TAIL"\r\n20 END';
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  const condition = {label: 10, start: {line: 1, column: 4, offset: 3}};
  const alternate = {
    label: 10,
    start: {line: 2, column: 6, offset: source.indexOf('PRINT "RIGHT"')},
  };
  const tail = {
    label: 10,
    start: {line: 2, column: 20, offset: source.indexOf('PRINT "TAIL"')},
  };
  basic.reset(source);
  expect(basic.step()).toMatchObject({currentLocation: condition, nextLocation: alternate});
  expect(writes).toEqual([]);
  expect(basic.step()).toMatchObject({currentLocation: alternate, nextLocation: tail});
  expect(writes).toEqual(['RIGHT\n']);
  expect(basic.step()).toMatchObject({currentLocation: tail, nextLocation: {label: 20}});
  expect(basic.step().status).toBe('halted');
  expect(writes).toEqual(['RIGHT\n', 'TAIL\n']);

  writes.length = 0;
  const failure = await basic
    .runAsync(source, {instructionLimit: 1})
    .catch((error: unknown) => error);
  expect(failure).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 10, ...alternate.start},
  });
  expect(writes).toEqual([]);
});

test.each([
  ['IF 1=0 THEN 999 ELSE 20', 'MISSING_TARGET'],
  ['IF 1=1 THEN 20 ELSE 999', 'MISSING_TARGET'],
  ['IF A$<"B" THEN PRINT "BODY"', 'UNSUPPORTED_MA2_STRING'],
  ['IF 1=1 THEN PRINT "BODY" ELSE PRINT ATN(1)', 'UNSUPPORTED_FUNCTION'],
  ['IF 1=0 THEN PRINT I;FOR I=1 TO 2', 'UNSUPPORTED_BRANCH'],
  ['IF 1=1 THEN PRINT "BODY" ELSE LET A=1 FOR I=1 TO 2', 'UNSUPPORTED_BRANCH'],
])('preflights a dead inline branch before output for %s', (statement, code) => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});

  try {
    basic.run('10 PRINT "EARLY"\n20 END\n30 ' + statement);
    throw Error('Expected inline IF to fail preflight');
  } catch (error) {
    expect(error).toMatchObject({diagnostic: {code, label: 30}});
  }
  expect(writes).toEqual([]);
});

test.each(['DIM A(1)', 'DATA "X"', 'FOR I=1 TO 2', 'NEXT I', 'INPUT A'])(
  'locates the unsupported %s branch at its verb on a continued row',
  (statement) => {
    const prefix = '10 PRINT "EARLY"\r\n20 END\r\n30 IF 1=1 THEN PRINT "TRUE"\n\rELSE ';
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});

    try {
      basic.run(prefix + statement);
      throw Error('Expected an unsupported branch diagnostic');
    } catch (error) {
      expect(error).toMatchObject({
        diagnostic: {
          code: 'UNSUPPORTED_BRANCH',
          label: 30,
          line: 4,
          column: 6,
          offset: prefix.length,
        },
      });
    }
    expect(writes).toEqual([]);
  },
);

test.each([
  ['IF 1=1 THEN ', ' ELSE PRINT "BODY"', 3, 16],
  ['IF 1=0 THEN PRINT "BODY" ELSE ', '', 3, 34],
  ['IF 1=0 THEN IF 1=0 THEN PRINT "INNER"\n\rELSE ', ' ELSE PRINT "OUTER"', 4, 6],
])('rejects inline DATA after %s before scanning its fields', (branch, suffix, line, column) => {
  const prefix = '10 PRINT "EARLY"\r\n20 END\r\n30 ' + branch;
  const source = prefix + 'DATA "X"' + suffix + '\r\n';
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});

  try {
    basic.run(source);
    throw Error('Expected an unsupported branch diagnostic');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {code: 'UNSUPPORTED_BRANCH', label: 30, line, column, offset: prefix.length},
    });
  }
  expect(writes).toEqual([]);
});

test('scans ordinary DATA after an inline conditional and colon', () => {
  const source = '10 IF 1=1 THEN PRINT "BODY":DATA "ELSE"\n20 READ A$\n30 PRINT A$\n40 END';
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});

  expect(basic.run(source).status).toBe('halted');
  expect(writes).toEqual(['BODY\n', 'ELSE\n']);
});

test('evaluates only the chosen arm and preserves atomic selected PRINT on errors', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});

  expect(
    basic.run('10 A$="YES"\n20 IF A$="YES" THEN PRINT "OK" ELSE PRINT A(11)\n30 END').status,
  ).toBe('halted');
  expect(writes).toEqual(['OK\n']);
  writes.length = 0;

  try {
    basic.run('10 PRINT "EARLY"\n20 IF 1=0 THEN PRINT "WRONG" ELSE PRINT "PARTIAL";A(11)\n30 END');
    throw Error('Expected the chosen PRINT to fail');
  } catch (error) {
    expect(error).toMatchObject({diagnostic: {code: 'MA2_SUBSCRIPT_BOUNDS', label: 20}});
  }
  expect(writes).toEqual(['EARLY\n']);
});

test('rejects a supplied selected tree with a modified inline branch', () => {
  const source = '10 IF 1=0 THEN 20 ELSE 30\n20 END\n30 END';
  const program = structuredClone(parseProgram(source, {dialect}));
  const statement = program.lines[0].statement;
  if (statement.type !== 'InlineIfStatement') throw Error('Expected an inline IF');
  Reflect.set(statement, 'alternate', statement.consequent);
  expect(() => new Basic({}, {dialect}).run(program)).toThrow(
    'Supplied candidate tree disagrees with its source',
  );
});
