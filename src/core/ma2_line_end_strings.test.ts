import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-quote-reference.json';
import {BasicSyntaxError} from './diagnostic.ts';
import type {Diagnostic} from './types.ts';
import {parseLine, parseProgram} from '../parser/parser.ts';
import {tokenize} from '../parser/tokenizer.ts';
import Basic from './runtime.ts';
import {decodeSourceDocument, encodeSourceDocument} from '../browser/index.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

const expectedQuote: Record<string, {value: string; target?: string}> = {
  BALANC: {value: 'INNER'},
  OMITIN: {value: 'INNER:RETURN'},
  OMITEQ: {value: 'INNER'},
  AMPBAL: {value: 'INNER'},
  AMPOM: {value: 'INNER:RETURN'},
  LETOM: {value: 'INNER:PRINT', target: 'A$'},
  COLON: {value: 'X:Y'},
  LATER: {value: 'X:Y'},
  CLLET: {value: 'B:END', target: 'B$'},
  IMPL: {value: 'Y:END', target: 'B$'},
  APOST: {value: 'A:END'},
  ARRAY: {value: 'HI', target: 'A$'},
};

test.each(reference.probes)(
  'selected MA2 quote probe $name preserves its line and span',
  (probe) => {
    const {value, target} = expectedQuote[probe.name];
    const delimiter = probe.name === 'APOST' ? "'" : '"';
    const source = probe.source.find((line) => line.includes(delimiter + value))!;
    const line = parseLine(source, {dialect, line: 5, offset: 80})!;
    const start = source.indexOf(delimiter);
    const closing = source.indexOf(delimiter, start + 1);
    const end = closing === -1 ? source.length : closing + 1;
    const literal = {
      type: 'StringLiteral' as const,
      value,
      raw: source.slice(start, end),
      location: {
        label: line.label,
        start: {line: 5, column: start + 1, offset: 80 + start},
        end: {line: 5, column: end + 1, offset: 80 + end},
      },
    };

    expect(line.source).toBe(source);
    expect(line.dialect).toBe(dialect);
    if (closing >= 0) {
      expect(line.statement).toMatchObject({
        type: 'StatementSequence',
        statements: [{type: 'PrintStatement', items: [literal]}, {type: 'ReturnStatement'}],
        separators: [
          {
            label: 100,
            start: {line: 5, column: end + 1, offset: 80 + end},
            end: {line: 5, column: end + 2, offset: 80 + end + 1},
          },
        ],
      });
      return;
    }

    const statement =
      line.statement.type === 'StatementSequence'
        ? line.statement.statements.at(-1)!
        : line.statement;
    if (target) {
      expect(statement).toMatchObject({
        type: 'LetStatement',
        target: {type: probe.name === 'ARRAY' ? 'ArrayReference' : 'Variable', name: target},
        expression: literal,
      });
    } else {
      if (statement.type !== 'PrintStatement') throw new Error('Expected PRINT');
      expect(statement.items).toHaveLength(probe.name === 'LATER' ? 2 : 1);
      expect(statement.items.at(-1)).toEqual(literal);
    }
  },
);

test.each(reference.probes)('selected MA2 quote probe $name matches archived RUN', (probe) => {
  for (const newline of ['\n', '\r\n']) {
    const source = probe.source.join(newline);
    const decoded = decodeSourceDocument(encodeSourceDocument(source, {dialect}));
    expect(decoded).toEqual({format: 'basic-program', version: 1, dialect, source});
    const program = parseProgram(decoded.source, {dialect: decoded.dialect});
    expect(program.source).toBe(source);
    expect(program.lines.map((line) => line.source)).toEqual(probe.source);

    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    for (const input of [decoded.source, program, undefined]) {
      expect(basic.run(input).status).toBe('halted');
      expect(basic.activeSource).toBe(source);
      expect(writes.join('')).toBe(probe.output);
      writes.length = 0;
    }
  }
});

test.each(['\n', '\r\n', ''])('closes a numbered PRINT literal at %j', (newline) => {
  const text = 'TAIL:RETURN!ELSE; ';
  const first = `10 PRINT "${text}`;
  const program = parseProgram(first + newline, {dialect});
  expect(program.lines[0].source).toBe(first);
  const writes: string[] = [];
  const basic = new Basic({write: (value) => writes.push(value)}, {dialect});
  expect(basic.run(program).status).toBe('halted');
  expect(writes).toEqual([`${text}\n`]);
});

test('closes a later PRINT literal after balanced parentheses', () => {
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(basic.run('10 PRINT (1+(2));"OPEN').status).toBe('halted');
  expect(writes).toEqual([' 3 OPEN\n']);
});

test.each([
  "10 A$='OPEN",
  '10 INPUT "OPEN',
  '10 DATA "OPEN',
  '10 PRINT USING "OPEN',
  '10 IF A$="OPEN',
  '10 IF 1=1 THEN PRINT "OPEN',
  '10 PRINT ("OPEN',
  '10 PRINT (1;"OPEN',
  '10 PRINT TAB(1;"OPEN',
  '10 PRINT )(1;"OPEN',
  '10 PRINT 1 + "OPEN',
  '10 PRINT USING A$,1;"OPEN',
  '10 LET A="OPEN',
  '10 LET A$(1="OPEN',
  '10 LET A$(1)=(A$(2))="OPEN',
  '10 LET A$="FIRST"+"OPEN',
  '10 PRINT "OPEN\r20 END',
])('still requires a closing quote in %j', (source) => {
  const opener = Math.max(source.lastIndexOf('"'), source.lastIndexOf("'"));
  expectUnterminated(() => parseLine(source, {dialect}), {
    label: 10,
    line: 1,
    column: opener + 1,
    offset: opener,
  });
});

function expectUnterminated(parse: () => unknown, location: Partial<Diagnostic>) {
  try {
    parse();
  } catch (error) {
    if (!(error instanceof BasicSyntaxError)) throw error;
    expect(error.diagnostic).toMatchObject({code: 'UNTERMINATED_STRING', ...location});
    return;
  }
  throw new Error('Expected an unterminated string diagnostic');
}

test('keeps other language profiles and internal lexical evidence strict', () => {
  const source = '10 PRINT "OPEN';
  const location = {label: 10, column: 10};
  for (const other of ['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const) {
    expectUnterminated(() => parseLine(source, {dialect: other}), location);
    expectUnterminated(() => parseProgram(source, {dialect: other}), location);
  }
  expectUnterminated(() => tokenize(source, {lexicalPolicy: 'basic-plus-1972-10'}), location);
  expectUnterminated(
    () => tokenize('PRINT "OPEN', {numbered: false, lexicalPolicy: 'selected-ma2'}),
    {label: null, column: 7},
  );
});

test('preflights later physical lines before output or input', async () => {
  const earlier = '10 PRINT "EARLY\r\n20 INPUT A\r\n30 END\r\n';
  const write = () => {
    throw new Error('Unexpected output');
  };
  const readLine = () => {
    throw new Error('Unexpected input');
  };
  const basic = new Basic({write, readLine}, {dialect});

  const unsupported = await basic
    .runAsync(`${earlier}40 INPUT "OPEN`)
    .catch((error: unknown) => error);
  expect(unsupported).toMatchObject({
    diagnostic: {
      code: 'UNTERMINATED_STRING',
      label: 40,
      line: 4,
      column: 10,
      offset: earlier.length + 9,
    },
  });
  const next = `${earlier}40 PRINT "LINE\r\n`;
  const continuation = await basic.runAsync(`${next}STILL"`).catch((error: unknown) => error);
  expect(continuation).toMatchObject({
    diagnostic: {code: 'INVALID_LABEL', label: null, line: 5, column: 1, offset: next.length},
  });
});

test('rejects a supplied Program that changes the source quote spelling', () => {
  const source = '10 PRINT "OPEN';
  const program = parseProgram(source, {dialect});
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(() => basic.run({...program, source: `${source}"`})).toThrow(
    'Supplied candidate tree disagrees with its source',
  );
  expect(writes).toEqual([]);
});
