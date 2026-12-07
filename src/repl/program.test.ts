import {expect, it} from 'bun:test';
import Basic from '../core/runtime.ts';
import StoredProgram from './program.ts';
import {parseProgram} from '../parser/parser.ts';
import type {Program} from '../core/types.ts';

it('stores, replaces, deletes, sorts, and clears source independently of snapshots', () => {
  const source = new StoredProgram();
  expect(source.source).toBe('');
  expect(source.dirty).toBe(false);
  source.edit('20 PRINT "later"');
  source.edit('\t010\tPRINT "MiXeD"');
  const before = source.source;
  expect(before).toBe('\t010\tPRINT "MiXeD"\n20 PRINT "later"');
  source.edit('10 GOTO 30');
  source.edit('30 FOR I=1 TO 2');
  expect(before).toBe('\t010\tPRINT "MiXeD"\n20 PRINT "later"');
  expect(source.source).toBe('10 GOTO 30\n20 PRINT "later"\n30 FOR I=1 TO 2');
  source.edit('20');
  source.edit(' \t999\t ');
  source.edit('');
  expect(source.source).toBe('10 GOTO 30\n30 FOR I=1 TO 2');
  expect(source.dirty).toBe(true);
  source.clear();
  expect(source.source).toBe('');
  expect(source.dirty).toBe(false);
});

it('rejects invalid replacement syntax and labels without changing prior source or dirty state', () => {
  const source = new StoredProgram();
  for (const text of ['0', '65536', '0 PRINT 1', '10 PRINT "unfinished']) {
    expect(() => source.edit(text)).toThrow();
    expect(source.source).toBe('');
    expect(source.dirty).toBe(false);
  }
  source.edit('65535 END');
  for (const text of ['65535 PRINT 1+', '65535 END\n10 END']) {
    expect(() => source.edit(text)).toThrow();
    expect(source.source).toBe('65535 END');
    expect(source.dirty).toBe(true);
  }
  source.edit('65535');
  expect(source.dirty).toBe(false);
});

it('retains common classic spellings through stored edits and validation', () => {
  const source = new StoredProgram();
  source.edit('30 PRINT GO');
  source.edit('10 go = 2');
  source.edit('20 GO TO 30');
  const expected = '10 go = 2\n20 GO TO 30\n30 PRINT GO';
  expect(source.source).toBe(expected);
  const snapshot = parseProgram(source.source);
  source.replace(snapshot, 'classic.bas');
  expect(source.source).toBe(expected);
  expect(source.dirty).toBe(false);
  expect(() => source.edit('20 GO TO nope')).toThrow();
  expect(source.source).toBe(expected);
  expect(source.dirty).toBe(false);
});

it('tracks the current filename and saved baseline through edits, loads, and NEW', () => {
  const source = new StoredProgram();
  expect(source.filename).toBeNull();
  source.edit('10 END');
  source.saved('First File.bas');
  expect(source.filename).toBe('First File.bas');
  expect(source.dirty).toBe(false);
  source.edit('10 END');
  source.edit('20');
  expect(source.dirty).toBe(false);
  source.edit('20 PRINT "changed"');
  expect(source.dirty).toBe(true);
  source.edit('20');
  expect(source.dirty).toBe(false);
  source.edit('10');
  expect(source.dirty).toBe(true);
  source.replace(parseProgram('20 END\r\n10 PRINT "loaded"\r\n'), 'Loaded File.bas');
  expect(source.source).toBe('10 PRINT "loaded"\n20 END');
  expect(source.filename).toBe('Loaded File.bas');
  expect(source.dirty).toBe(false);
  source.clear();
  expect(source.source).toBe('');
  expect(source.filename).toBeNull();
  expect(source.dirty).toBe(false);
});

it('preserves a verbatim document through no-op edits and changes representation only after edits', () => {
  const source = new StoredProgram();
  const text = '\r\n20 END\r\n010 PRINT "MiXeD"\r\n';
  source.replace(parseProgram(text), 'source.basic.json', text);
  const snapshot = source.document;
  for (const edit of ['010 PRINT "MiXeD"', '999', '']) source.edit(edit);
  expect(source.source).toBe(text);
  expect(source.dirty).toBe(false);
  source.edit('30 PRINT 3');
  expect(source.source).toBe('010 PRINT "MiXeD"\n20 END\n30 PRINT 3');
  expect(source.dirty).toBe(true);
  expect(snapshot.source).toBe(text);
  source.clear();
  expect(source.document).toEqual({
    format: 'basic-program',
    version: 1,
    dialect: 'native',
    source: '',
  });
  expect(source.dirty).toBe(false);
  expect(source.filename).toBeNull();
});

it('rejects unsupported replacement context before changing any editor state', () => {
  const source = new StoredProgram();
  source.edit('10 END');
  source.saved('prior.bas');
  const before = source.document;
  const invalid = {...parseProgram('20 END'), dialect: 'basic-plus'} as unknown as Program;
  expect(() => source.replace(invalid, 'bad.basic.json', '20 END')).toThrow();
  expect(source.document).toEqual(before);
  expect(source.filename).toBe('prior.bas');
  expect(source.dirty).toBe(false);
});

it('keeps the numbered break after empty continued rows through edits and deletion', () => {
  const stored = new StoredProgram();
  const dialect = 'basic-plus-v4a12-ma2';
  const first = '10 REM FIRST\n\r\n\r';
  const last = '30 REM LAST\n\r';
  const source = first + '\r\n20 END\r\n' + last + '\r\n';
  stored.replace(parseProgram(source, {dialect}), 'listing.basic.json');
  expect(stored.source).toBe(source);
  stored.edit('20 REM MIDDLE');
  expect(stored.source).toBe(first + '\r\n20 REM MIDDLE\n' + last + '\r\n');
  expect(parseProgram(stored.source, {dialect}).lines.map((line) => line.source)).toEqual([
    first,
    '20 REM MIDDLE',
    last,
  ]);
  stored.edit('20');
  expect(stored.source).toBe(first + '\r\n' + last + '\r\n');
});

it('stores MA2 floating block assignments with word literals in their numbered context', () => {
  const stored = new StoredProgram();
  const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
  stored.replace(parseProgram('10 PRINT 0\n90 END', options), 'block.basic.json');
  for (const row of ['20 DEF FNA(X)', '30 B=3%/2*2', '40 FNA=X+B', '50 FNEND', '10 PRINT FNA(1)'])
    stored.edit(row);
  const {source} = stored.document;
  stored.edit('70 B=3%');
  expect(stored.source).toContain('70 B=3%');
  const rejected = new Basic(
    {
      write() {
        throw new Error('Expected validation before output');
      },
    },
    options,
  );
  expect(() => rejected.run(stored.source)).toThrow('Unsupported MA2 literal: integer-kind');
  for (const row of ['30 B=3%+', '30 B=32768%', '30 C$=3%', '30 B(1)=3%'])
    expect(() => stored.edit(row)).toThrow();
  stored.edit('70');
  expect(stored.document.source).toBe(source);

  const reopened = new StoredProgram();
  reopened.replace(parseProgram(source, options), 'block.basic.json');
  reopened.edit('30 LET B=5%/2*2');
  const writes: string[] = [];
  expect(new Basic({write: (text) => writes.push(text)}, options).run(reopened.source).status).toBe(
    'halted',
  );
  expect(writes).toEqual([' 5 \n']);
});

it.each([
  '10 IF 1=1 THEN B=3%',
  '10 B=3% IF X=1',
  '10 B=3% FOR I=1 TO 2',
  '10 PRINT 1:B=3%',
  '10 B=3%:B$="TEXT"',
  '10 B=A(1)+3%',
  '10 B=SQR(4)+3%',
  '10 FNA=1:B=3%',
])('rejects impossible MA2 block drafts atomically: %s', (row) => {
  const stored = new StoredProgram();
  const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
  stored.replace(parseProgram('10 PRINT 0\n20 END', options), 'before.basic.json');
  const before = stored.document;

  expect(() => stored.edit(row)).toThrow(
    `Line 10, column ${row.indexOf('3%') + 1}: Unsupported MA2 literal: integer-kind`,
  );
  expect(stored.document).toEqual(before);
  expect(stored.filename).toBe('before.basic.json');
  expect(stored.dirty).toBe(false);
});

it.each([
  ['10 FNA=3%:B=1', 11, 'The function-result assignment must be the last assignment in block DEF'],
  ['10 FNA=3%+SQR(1)', 11, 'Selected MA2 block DEF requires numeric scalar expressions'],
  [
    '10 PRINT 1:FNA=2',
    4,
    'Selected MA2 block DEF permits only unmodified numeric scalar assignments',
  ],
  [
    '10 IF 1=1 THEN FNA=3%',
    4,
    'Selected MA2 block DEF permits only unmodified numeric scalar assignments',
  ],
  [
    '10 IF 1=1 THEN PRINT 0 ELSE IF 2=2 THEN LET FNA=3%',
    4,
    'Selected MA2 block DEF permits only unmodified numeric scalar assignments',
  ],
  [
    '10 FNA=3%:FNB=4%',
    11,
    'The function-result assignment must be the last assignment in block DEF',
  ],
])('rejects impossible MA2 result drafts atomically: %s', (row, column, message) => {
  const stored = new StoredProgram();
  const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
  stored.replace(parseProgram('10 PRINT 0\n20 END', options), 'before.basic.json');
  const before = stored.document;

  expect(() => stored.edit(row)).toThrow(`Line 10, column ${column}: ${message}`);
  expect(stored.document).toEqual(before);
  expect(stored.filename).toBe('before.basic.json');
  expect(stored.dirty).toBe(false);
});

it('keeps ordinary MA2 editor rows and accepts a possible block row before its header', () => {
  const stored = new StoredProgram();
  const options = {dialect: 'basic-plus-v4a12-ma2'} as const;
  stored.replace(parseProgram('10 PRINT 0\n90 END', options), 'block.basic.json');
  stored.edit('10 IF 1=1 THEN B%=3%');
  stored.edit('40 B=3%/2*2:LET X=X+B');
  expect(stored.source).toBe('10 IF 1=1 THEN B%=3%\n40 B=3%/2*2:LET X=X+B\n90 END');
  expect(() => parseProgram(stored.source, options)).toThrow(
    'Unsupported MA2 literal: integer-kind',
  );
  stored.edit('50 LET FNA=X+1%');
  stored.edit('30 DEF FNA(X)');
  stored.edit('60 FNEND');
  expect(parseProgram(stored.source, options).lines.map(({label}) => label)).toEqual([
    10, 30, 40, 50, 60, 90,
  ]);
});
