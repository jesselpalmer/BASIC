import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-continuation-reference.json';
import {decodeSourceDocument, encodeSourceDocument} from '../browser/index.ts';
import {parseLine, parseProgram} from '../parser/parser.ts';
import {tokenize} from '../parser/tokenizer.ts';
import {BasicSyntaxError} from './diagnostic.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;
const accepted = reference.probes.filter(
  ({entryResponses, name}) => entryResponses.length === 0 && name !== 'DATASP',
);

test.each(accepted)('imports the exact $name LIST body and reproduces both runs', (probe) => {
  const source = probe.listing;
  const decoded = decodeSourceDocument(encodeSourceDocument(source, {dialect}));
  expect(decoded).toMatchObject({source, dialect});
  const program = parseProgram(decoded.source, {dialect: decoded.dialect});
  expect(program.source).toBe(source);
  expect(program.lines.map((line) => line.source + '\r\n').join('')).toBe(source);

  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  for (const [run, input] of [decoded.source, structuredClone(program)].entries()) {
    expect(basic.run(input).status).toBe('halted');
    expect(basic.activeSource).toBe(source);
    expect(writes.join('')).toBe(probe.runs[run].replaceAll('\r\n', '\n'));
    writes.length = 0;
  }
});

test('one stored PRINT preserves independent physical spans for adjacent items', () => {
  const source = '20 PRINT "LEFT-\n\r  A$ "-RIGHT"';
  const line = parseLine(source, {dialect, line: 8, offset: 100});
  expect(line).toMatchObject({
    source,
    label: 20,
    location: {
      label: 20,
      start: {line: 8, column: 1, offset: 100},
      end: {line: 9, column: 14, offset: 130},
    },
    statement: {
      type: 'PrintStatement',
      items: [
        {
          type: 'StringLiteral',
          value: 'LEFT-',
          raw: '"LEFT-',
          location: {
            label: 20,
            start: {line: 8, column: 10, offset: 109},
            end: {line: 8, column: 16, offset: 115},
          },
        },
        {
          type: 'Variable',
          name: 'A$',
          location: {
            label: 20,
            start: {line: 9, column: 3, offset: 119},
            end: {line: 9, column: 5, offset: 121},
          },
        },
        {
          type: 'StringLiteral',
          value: '-RIGHT',
          raw: '"-RIGHT"',
          location: {
            label: 20,
            start: {line: 9, column: 6, offset: 122},
            end: {line: 9, column: 14, offset: 130},
          },
        },
      ],
    },
  });
});

test('Step and instruction limits treat each statement on a continued label as one instruction', async () => {
  const source = reference.probes.find(({name}) => name === 'OPENON')!.listing;
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  const program = parseProgram(source, {dialect});
  const dispatch = {
    label: 10,
    start: {line: 2, column: 2, offset: source.indexOf('ON')},
  };
  expect(program.lines[0].statement).toMatchObject({
    type: 'StatementSequence',
    statements: [{type: 'PrintStatement'}, {type: 'OnStatement', location: dispatch}],
    separators: [{label: 10, start: {line: 2, column: 1, offset: source.indexOf(':')}}],
  });

  basic.reset(program);
  expect(basic.step()).toMatchObject({
    currentLocation: {label: 10, start: {line: 1, column: 4}},
    nextLocation: dispatch,
  });
  expect(basic.step()).toMatchObject({
    currentLocation: dispatch,
    nextLocation: {label: 40, start: {line: 5, column: 4}},
  });
  expect(writes).toEqual(['HEAD\n']);
  expect(basic.step().nextLocation?.label).toBe(50);
  expect(basic.step().status).toBe('halted');
  expect(writes).toEqual(['HEAD\n', 'SECOND\n']);

  writes.length = 0;
  const failure = await basic
    .runAsync(program, {instructionLimit: 1})
    .catch((error: unknown) => error);
  expect(failure).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 10, ...dispatch.start},
  });
  expect(writes).toEqual(['HEAD\n']);
});

test('continued numeric items belong to the current label and ordinary line endings form new labels', () => {
  const source = '10 PRINT "HEAD"\n\r20\r\n30 PRINT "NEXT"\n\r\n40 END';
  expect(parseProgram(source, {dialect}).lines.map((line) => [line.label, line.source])).toEqual([
    [10, '10 PRINT "HEAD"\n\r20'],
    [30, '30 PRINT "NEXT"'],
    [40, '40 END'],
  ]);
  const writes: string[] = [];
  expect(new Basic({write: (text) => writes.push(text)}, {dialect}).run(source).status).toBe(
    'halted',
  );
  expect(writes).toEqual(['HEAD 20 \n', 'NEXT\n']);
});

test('blank continued rows preserve physical positions and ordinary mixed blank rows', () => {
  const listing = reference.probes.find(({name}) => name === 'BLANK')!.listing;
  const archived = tokenize(listing, {lexicalPolicy: 'selected-ma2'});
  const colon = archived.find(({raw}) => raw === ':');
  expect(colon).toMatchObject({
    label: 10,
    start: {line: 3, column: 1, offset: listing.indexOf(':')},
  });
  expect(archived.filter(({type}) => type === 'NEWLINE').map(({raw}) => raw)).toEqual([
    '\r\n',
    '\r\n',
  ]);

  const ordinary = '10 PRINT "ONE"\n\r\n\r\n20 END';
  const lines = parseProgram(ordinary, {dialect}).lines;
  expect(lines.map(({source, location}) => [source, location.start.line])).toEqual([
    ['10 PRINT "ONE"', 1],
    ['20 END', 4],
  ]);
  const mixed = tokenize(ordinary, {lexicalPolicy: 'selected-ma2'});
  expect(mixed.filter(({type}) => type === 'NEWLINE').map(({raw}) => raw)).toEqual([
    '\n',
    '\r\n',
    '\r\n',
  ]);
});

test.each([
  '10 PRINT (A$ "OPEN\n\r)\r\n20 END',
  '10 PRINT USING "#",1 "OPEN\n\r;\r\n20 END',
  '10 IF 1=1 THEN PRINT MID("OPEN\n\r,1,2)\r\n20 END',
  '10 IF 1=0 THEN PRINT "WRONG" ELSE PRINT USING "#",1 "OPEN\n\r;\r\n20 END',
  '10 PRINT "HEAD" IF A$="OPEN\n\r: END\r\n20 END',
])('limits open adjacent PRINT items to supported statement positions in %j', (source) => {
  expect(() => parseProgram(source, {dialect})).toThrow('Unterminated string');
});

test.each(['IMPLPA', 'LETARY', 'ARYEX', 'READPA'])(
  'requires the opening subscript on the array name row for %s',
  (name) => {
    const listing = reference.probes.find((probe) => probe.name === name)!.listing.replace('?', '');
    const offset = listing.indexOf('\n\r(') + 2;
    try {
      parseProgram(listing, {dialect});
    } catch (error) {
      if (!(error instanceof BasicSyntaxError)) throw error;
      expect(error.diagnostic).toMatchObject({
        code: 'UNEXPECTED_TOKEN',
        label: name === 'ARYEX' || name === 'READPA' ? 20 : 10,
        line: listing.slice(0, offset).split('\n').length,
        column: 1,
        offset,
      });
      return;
    }
    throw new Error('Expected the continued subscript to be rejected');
  },
);

test('DIM requires the opening parenthesis on the array name row', () => {
  const probe = reference.probes.find(({name}) => name === 'DIMPA')!;
  const source = probe.listing.replace('?10 DIM A$\n\r', '10 DIM A$\n\r(2)\r\n');
  expect(() => parseProgram(probe.listing, {dialect})).toThrow(BasicSyntaxError);
  expect(() => parseProgram(source, {dialect})).toThrow(
    'Line 10, column 1: Expected ( on the array name row',
  );
});

test.each(['SPLITN', 'SPLITK', 'SPLITO'])('does not join split token spelling in %s', (name) => {
  const listing = reference.probes.find((probe) => probe.name === name)!.listing.slice(1);
  expect(() => parseProgram(listing, {dialect})).toThrow(BasicSyntaxError);
});

test('REM owns apparent instructions on its continued physical rows', () => {
  const source = reference.probes.find(({name}) => name === 'REMON')!.listing;
  expect(parseProgram(source, {dialect}).lines[0].statement).toMatchObject({
    type: 'RemStatement',
    text: ' COMMENT\n\r: PRINT "TAIL"',
    location: {label: 10, start: {line: 1, column: 4}, end: {line: 2, column: 15}},
  });
});

test.each(['SPANN', 'NUMROW'])(
  'rejects the marked %s listing and locates the bad row under its existing label',
  (name) => {
    const listing = reference.probes.find((probe) => probe.name === name)!.listing;
    expect(() => parseProgram(listing, {dialect})).toThrow(BasicSyntaxError);
    try {
      parseProgram(listing.slice(1), {dialect});
    } catch (error) {
      if (!(error instanceof BasicSyntaxError)) throw error;
      expect(error.diagnostic).toMatchObject({line: 2, label: 10});
      return;
    }
    throw new Error('Expected an invalid continued row');
  },
);

test('strict profiles and normalized text never acquire LIST continuation semantics', () => {
  const source = reference.probes.find(({name}) => name === 'BALCOL')!.listing;
  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow(BasicSyntaxError);
  expect(() => tokenize(source, {lexicalPolicy: 'basic-plus-1972-10'})).toThrow(BasicSyntaxError);
  for (const newline of ['\n', '\r\n'])
    expect(() => parseProgram(source.replaceAll('\n\r', newline), {dialect})).toThrow(
      BasicSyntaxError,
    );
});

test('unsupported continued DATA, orphan rows and dangling markers fail whole-source preflight', () => {
  const data = reference.probes.find(({name}) => name === 'DATASP')!.listing;
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(() => basic.run('5 PRINT "EARLY"\r\n' + data)).toThrow(
    'Continued historical DATA is unsupported',
  );
  expect(() => basic.run('\n\r10 END')).toThrow('Expected a continued LIST row');
  expect(() => basic.run('10 PRINT "EARLY"\n\r')).toThrow('Expected a continued LIST row');
  expect(writes).toEqual([]);
});

test('supplied historical Program trees must agree with the unnormalized LIST source', () => {
  const source = reference.probes.find(({name}) => name === 'BALCOL')!.listing;
  const program = parseProgram(source, {dialect});
  const supplied = structuredClone(program);
  const line = supplied.lines[0];
  Reflect.set(line, 'source', line.source.replaceAll('\n\r', ' '));
  const writes: string[] = [];
  const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
  expect(() => basic.run(supplied)).toThrow('Supplied candidate tree disagrees with its source');
  expect(writes).toEqual([]);
});
