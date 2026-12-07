import {describe, expect, test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import archivedPrint from '../../docs/rsts-v4a-ma2-float-print-reference.json';
import {validateBasicPlusMa2Candidate} from '../parser/ma2_candidate_validation.ts';
import {parseBasicPlusMa2Candidate} from '../parser/parser.ts';
import {BasicSyntaxError} from './diagnostic.ts';
import Basic, {createInternalSelectedBasic} from './runtime.ts';
import {createSelectedMa2Session} from './ma2_state_program.ts';
import {bindMa2Words, injectMa2Value} from './ma2_value.ts';
import {Ma2StatementOutput} from './ma2_statement_output.ts';
import type {Expression, NodeOf} from './types.ts';
import type {Ma2Value} from './ma2_value.ts';

const fixture = readFileSync(
  join(import.meta.dir, '../../scripts/package/fixtures/classic/1check-mar75-text.bas'),
  'utf8',
);
const instructions = validateBasicPlusMa2Candidate(fixture).instructions;
function statement(label: number): NodeOf<'PrintStatement'> | NodeOf<'PrintUsingStatement'> {
  const found = instructions.find((instruction) => instruction.label === label)?.statement;
  if (found?.type !== 'PrintStatement' && found?.type !== 'PrintUsingStatement')
    throw Error(`Missing PRINT ${label}`);
  return found;
}
function number(value: number) {
  const bound = injectMa2Value(value);
  if (bound.kind !== 'value') throw Error('Expected exact MA2 value');
  return bound.value;
}

describe('selected MA2 statement output', () => {
  test('binds source PRINT TAB as a selected forward cursor control', () => {
    const source = '10 PRINT "X";TAB(2+2);"Y"\n20 PRINT "A";TAB(1);"B"\n30 END';
    const parsed = parseBasicPlusMa2Candidate(source)[0].statement;
    if (parsed.type !== 'PrintStatement') throw Error('Expected PRINT');
    expect(parsed.items[1]).toMatchObject({type: 'CallExpression', name: 'TAB'});
    expect(createSelectedMa2Session(source).advance().output).toBe('X   Y\nAB\n');
    const supplied = structuredClone(parseBasicPlusMa2Candidate(source));
    const first = supplied[0].statement;
    if (first.type !== 'PrintStatement') throw Error('Expected PRINT');
    Reflect.set(first.items[1], 'name', 'ABS');
    expect(() => createSelectedMa2Session(source, 100, supplied)).toThrow(
      'disagrees with its source',
    );
    expect(() => new Basic().run(source)).toThrow();
  });

  test('rejects bad TAB source before effects and dynamic bad positions atomically', () => {
    for (const position of ['72', '-1', '1.5', '"X"']) {
      const source = `10 PRINT "EARLY"\n20 PRINT TAB(${position})\n30 END`;
      expect(() => createSelectedMa2Session(source)).toThrow();
      const writes: string[] = [];
      expect(() =>
        createInternalSelectedBasic(source, {write: (text) => writes.push(text)}),
      ).toThrow();
      expect(writes).toEqual([]);
    }
    for (const source of [
      '10 PRINT TAB(1,2)',
      '10 PRINT 1+TAB(4)',
      '10 PRINT TAB(4)+1',
      '10 PRINT "EARLY"\n20 A=TAB(4)',
    ])
      expect(() => createSelectedMa2Session(source)).toThrow();
    const dynamic = '10 T=72\n20 PRINT "A";TAB(T)\n30 END';
    const writes: string[] = [];
    const basic = createInternalSelectedBasic(dynamic, {write: (text) => writes.push(text)});
    expect(() => basic.run()).toThrow();
    expect(writes).toEqual([]);
    expect(() => new Basic().run('10 DIM TAB(5)\n20 TAB(4)=3\n30 PRINT TAB(4)')).not.toThrow();
  });

  test('runs source PRINT commas through the manual five 14-column zones', () => {
    // BASIC-PLUS Oct 1972 §3.3.2 shows five zones and a sixth item on a new line.
    const source = '10 PRINT 3,2,5,6,1,-1\n20 END';
    const result = createSelectedMa2Session(source).advance();
    expect(result.status).toBe('halted');
    expect(result.output).toBe(
      ' 3             2             5             6             1 \n-1 \n',
    );
    const line = parseBasicPlusMa2Candidate(source)[0].statement;
    expect(line.type).toBe('PrintStatement');
    if (line.type !== 'PrintStatement') throw Error('Expected PRINT');
    expect(line.candidateSeparators).toEqual(['comma', 'comma', 'comma', 'comma', 'comma', null]);
    expect(Object.isFrozen(line.candidateSeparators)).toBe(true);
    expect(() => new Basic().run(source)).toThrow();
  });

  test('skips zones for source consecutive commas, carrying a final comma into the next PRINT', () => {
    // BASIC-PLUS Oct 1972 §3.3.2 gives 1,2,,3 as the skipped-zone example.
    const source = '10 PRINT 1,2,,3,\n20 PRINT 4\n30 END';
    const first = parseBasicPlusMa2Candidate(source)[0].statement;
    if (first.type !== 'PrintStatement') throw Error('Expected PRINT');
    expect(first.items).toHaveLength(3);
    expect(first.candidateSeparators).toEqual(['comma', 'comma', 'comma']);
    expect(first.candidateCommaSkips).toEqual([0, 1, 0]);
    expect(first.separators.map((location) => location.start.column)).toEqual([11, 13, 14, 16]);
    expect(Object.isFrozen(first.candidateCommaSkips)).toBe(true);
    expect(createSelectedMa2Session(source).advance().output).toBe(
      ' 1 ' + ' '.repeat(11) + ' 2 ' + ' '.repeat(25) + ' 3 ' + ' '.repeat(11) + ' 4 \n',
    );
    const supplied = structuredClone(parseBasicPlusMa2Candidate(source));
    const altered = supplied[0].statement;
    if (altered.type !== 'PrintStatement') throw Error('Expected PRINT');
    (altered.candidateCommaSkips as number[])[1] = 2;
    expect(() => createSelectedMa2Session(source, 100, supplied)).toThrow(
      'disagrees with its source',
    );
    expect(() => new Basic().run(source)).toThrow(BasicSyntaxError);
  });

  test('keeps unsupported leading or final comma runs malformed', () => {
    for (const source of ['10 PRINT ,1', '10 PRINT 1,,', '10 PRINT 1;,2'])
      expect(() => parseBasicPlusMa2Candidate(source)).toThrow(BasicSyntaxError);
  });

  test('preserves mixed selected separators and source-bound supplied punctuation', () => {
    const source = '10 PRINT 1;2,3;4\n20 PRINT 5,\n30 PRINT 6\n40 END';
    expect(createSelectedMa2Session(source).advance().output).toBe(
      ' 1  2          3  4 \n 5             6 \n',
    );
    const supplied = structuredClone(parseBasicPlusMa2Candidate(source));
    const first = supplied[0].statement;
    if (first.type !== 'PrintStatement') throw Error('Expected PRINT');
    Reflect.set(first.candidateSeparators!, 0, 'comma');
    expect(() => createSelectedMa2Session(source, 100, supplied)).toThrow(
      'disagrees with its source',
    );
  });

  test('continues public selected PRINT across the margin and through a fresh run', () => {
    const writes: string[] = [];
    const basic = new Basic(
      {write: (text) => writes.push(text)},
      {dialect: 'basic-plus-v4a12-ma2'},
    );
    const source = '10 PRINT TAB(70);"A";\n20 PRINT "BC";\n30 PRINT TAB(3);1\n40 END';
    const expected = [' '.repeat(70) + 'A', 'B\nC', '   1 \n'];
    expect(basic.run(source).status).toBe('halted');
    expect(writes).toEqual(expected);
    expect(basic.run().status).toBe('halted');
    expect(writes).toEqual([...expected, ...expected]);

    writes.length = 0;
    const long = 'A'.repeat(73);
    expect(new Basic({write: (text) => writes.push(text)}).run(`10 PRINT "${long}"`).status).toBe(
      'halted',
    );
    expect(writes).toEqual([long + '\n']);
  });

  for (const probe of archivedPrint.probes.filter(({name}) => name !== 'TIES')) {
    test(`matches archived ordinary numeric PRINT probe ${probe.name}`, () => {
      const writes: string[] = [];
      const basic = new Basic(
        {write: (text) => writes.push(text)},
        {dialect: 'basic-plus-v4a12-ma2'},
      );
      expect(basic.run(probe.listing).status).toBe('halted');
      expect(writes.join('')).toBe(probe.runs[0].replaceAll('\r\n', '\n'));
      writes.length = 0;
      expect(basic.run().status).toBe('halted');
      expect(writes.join('')).toBe(probe.runs[1].replaceAll('\r\n', '\n'));
    });
  }

  test('formats halfway values from the exact conversion bytes in the archive', () => {
    const ties = archivedPrint.probes.find(({name}) => name === 'TIES')!;
    const output = new Ma2StatementOutput(() => {});
    const line = parseBasicPlusMa2Candidate('10 PRINT A')[0].statement;
    if (line.type !== 'PrintStatement') throw Error('Expected PRINT');
    for (const row of ties.runs[0].trimEnd().split('\r\n')) {
      const [printed, lowHigh, lowLow, highHigh, highLow] = row.trimStart().split(/ +/);
      const stored = bindMa2Words([
        Number(highHigh) * 256 + Number(highLow),
        Number(lowHigh) * 256 + Number(lowLow),
      ]);
      if (stored.kind !== 'value') throw Error('Expected archived MA2 words');
      const field = (printed.startsWith('-') ? '' : ' ') + printed + ' ';
      expect(output.execute(line, () => stored.value)).toEqual({
        kind: 'value',
        text: field + '\n',
        column: 0,
      });
    }
  });

  test('wraps rounded fields and discards a partial statement on a later numeric event', () => {
    const writes: string[] = [];
    const basic = new Basic(
      {write: (text) => writes.push(text)},
      {dialect: 'basic-plus-v4a12-ma2'},
    );
    const source = '10 PRINT TAB(71);.5;\n20 PRINT "X",1E7\n30 PRINT .125;SQR(-1)\n40 END';
    expect(() => basic.run(source)).toThrow('numeric-event: 54');
    expect(writes).toEqual([' '.repeat(72) + '\n.5 ', 'X' + ' '.repeat(10) + ' .1E 8 \n']);
  });

  test.each([
    {image: '##', column: 71, value: 1},
    {image: '#', column: 68, value: 12},
  ])(
    'keeps selected PRINT USING margin rejection atomic for $image at column $column',
    ({image, column, value}) => {
      const writes: string[] = [];
      const basic = new Basic(
        {write: (text) => writes.push(text)},
        {dialect: 'basic-plus-v4a12-ma2'},
      );
      const source = `10 B$="${image}"\n20 PRINT TAB(${column});\n30 PRINT USING B$,${value}\n40 END`;
      expect(() => basic.run(source)).toThrow('line-width');
      expect(writes).toEqual([' '.repeat(column)]);
    },
  );

  test('keeps PRINT USING terminal semicolon separate from ordinary comma metadata', () => {
    const parsed = parseBasicPlusMa2Candidate('10 PRINT USING B$,1;')[0].statement;
    if (parsed.type !== 'PrintUsingStatement') throw Error('Expected PRINT USING');
    const output = new Ma2StatementOutput(() => {});
    expect(
      output.execute(parsed, (expression) => (expression.type === 'Variable' ? '##' : number(1))),
    ).toEqual({kind: 'value', text: ' 1', column: 2});
  });

  test('executes a source program with general selected integer images and cursor carry', () => {
    const source =
      '10 B$="ROW: ### | ##"\n20 A=17\n30 PRINT USING B$,A,-4;\n40 PRINT "!"\n50 B$="##"\n60 END';
    // A second image write is rejected for the whole program before effects.
    expect(() => createSelectedMa2Session(source)).toThrow();
    const admissible = source.replace('50 B$="##"\n', '');
    const writes: string[] = [];
    const basic = createInternalSelectedBasic(admissible, {write: (text) => writes.push(text)});
    basic.run();
    expect(writes.join('')).toBe('ROW:  17 | -4!\n');
    expect(createSelectedMa2Session(admissible).advance()).toMatchObject({
      status: 'halted',
      output: 'ROW:  17 | -4!\n',
    });

    const overflow = '10 B$="#"\n20 PRINT USING B$,12;\n30 PRINT "X"\n40 END';
    expect(createSelectedMa2Session(overflow).advance().output).toBe('% 12 X\n');
    expect(() => new Basic().run(overflow)).toThrow();
  });

  test('rejects unsupported source images before writes and dynamic fractional values atomically', () => {
    const writes: string[] = [];
    expect(() =>
      createInternalSelectedBasic('10 PRINT "EARLY"\n20 B$="##.##"\n30 PRINT USING B$,1', {
        write: (text) => writes.push(text),
      }),
    ).toThrow('Unsupported selected MA2 image field');
    expect(writes).toEqual([]);

    const source = '10 B$="VALUE: ##"\n20 PRINT "READY";\n30 A=.5\n40 PRINT USING B$,A\n50 END';
    const basic = createInternalSelectedBasic(source, {write: (text) => writes.push(text)});
    expect(() => basic.run()).toThrow('integer-domain');
    expect(writes.join('')).toBe('READY');
    const parsed = parseBasicPlusMa2Candidate('10 PRINT USING B$,A')[0].statement;
    if (parsed.type !== 'PrintUsingStatement') throw Error('Expected PRINT USING');
    const output = new Ma2StatementOutput((text) => writes.push(text));
    expect(
      output.execute(parsed, (node) =>
        node.type === 'Variable' && node.name === 'B$' ? '##' : number(1),
      ),
    ).toEqual({kind: 'value', text: ' 1\n', column: 0});
    expect(
      output.execute(parsed, (node) =>
        node.type === 'Variable' && node.name === 'B$' ? '##' : number(0.5),
      ),
    ).toEqual({kind: 'unsupported', reason: 'integer-domain'});
    expect(output.column).toBe(0);
    expect(writes).toEqual(['READY', ' 1\n']);
  });

  test('renders the reviewed numbered board and initial 48-piece position through parsed statements', () => {
    const writes: string[] = [];
    const output = new Ma2StatementOutput((text) => writes.push(text));
    const image = '## ##  ##  ##  ##  ##  ##  ##';
    const resolveNumbers = (offset: number) => (expression: Expression) => {
      if (expression.type === 'Variable') return expression.name === 'B$' ? image : number(offset);
      if (expression.type === 'BinaryExpression' && expression.right.type === 'Ma2NumberLiteral')
        return number(offset + Number(expression.right.raw));
      throw Error('Unexpected fixture expression');
    };
    for (const row of [1, 9, 17, 25, 33, 41, 49, 57])
      expect(output.execute(statement(74), resolveNumbers(row)).kind).toBe('value');
    const expectedNumbers = [
      ' 1  2   3   4   5   6   7   8',
      ' 9 10  11  12  13  14  15  16',
      '17 18  19  20  21  22  23  24',
      '25 26  27  28  29  30  31  32',
      '33 34  35  36  37  38  39  40',
      '41 42  43  44  45  46  47  48',
      '49 50  51  52  53  54  55  56',
      '57 58  59  60  61  62  63  64',
    ];
    expect(writes.join('')).toBe(expectedNumbers.join('\n') + '\n');

    writes.length = 0;
    const squares = Array.from({length: 64}, (_, index) =>
      [19, 20, 21, 22, 27, 28, 29, 30, 35, 36, 37, 38, 43, 44, 45, 46].includes(index + 1) ? 0 : 1,
    );
    expect(squares.reduce<number>((sum, cell) => sum + cell, 0)).toBe(48);
    for (let row = 0; row < 8; row++) {
      for (let cell = 0; cell < 8; cell++) {
        const index = row * 8 + cell;
        expect(output.execute(statement(360), () => number(squares[index])).kind).toBe('value');
      }
      output.execute(statement(380), () => {
        throw Error('Bare PRINT must not evaluate');
      });
    }
    const expectedRows = Array.from(
      {length: 8},
      (_, row) =>
        Array.from({length: 8}, (_, cell) => ` ${squares[row * 8 + cell]} `).join('') + '\n',
    );
    expect(writes.join('')).toBe(expectedRows.join(''));
    expect(output.column).toBe(0);
    squares[0] = 0;
    squares[9] = 0;
    squares[18] = 1;
    expect(squares.reduce<number>((sum, cell) => sum + cell, 0)).toBe(47);
    writes.length = 0;
    for (let row = 0; row < 8; row++) {
      for (let cell = 0; cell < 8; cell++)
        output.execute(statement(360), () => number(squares[row * 8 + cell]));
      output.execute(statement(380), () => {
        throw Error('Unexpected read');
      });
    }
    expect(writes.join('')).toBe(
      Array.from(
        {length: 8},
        (_, row) =>
          Array.from({length: 8}, (_, cell) => ` ${squares[row * 8 + cell]} `).join('') + '\n',
      ).join(''),
    );
    expect(
      output.execute(statement(540), (expression) =>
        expression.type === 'StringLiteral'
          ? expression.value
          : expression.type === 'Variable'
            ? number(expression.name === 'M' ? 1 : 47)
            : (() => {
                throw Error('Unexpected summary expression');
              })(),
      ),
    ).toEqual({kind: 'value', text: 'YOU MADE 1 JUMPS AND HAD 47 PIECES\n', column: 0});
  });

  test('carries semicolon output into a following statement and resets for a fresh run', () => {
    const writes: string[] = [];
    const output = new Ma2StatementOutput((text) => writes.push(text));
    expect(output.execute(statement(360), () => number(1))).toEqual({
      kind: 'value',
      text: ' 1 ',
      column: 3,
    });
    expect(
      output.execute(statement(380), () => {
        throw Error('Unexpected read');
      }),
    ).toEqual({kind: 'value', text: '\n', column: 0});
    output.execute(statement(360), () => number(0));
    output.reset();
    expect(output.column).toBe(0);
    expect(writes).toEqual([' 1 ', '\n', ' 0 ']);
  });

  test('does not write or advance cursor on unsupported value, image, or failed host write', () => {
    const writes: string[] = [];
    const output = new Ma2StatementOutput((text) => writes.push(text));
    expect(output.execute(statement(74), () => 'bad')).toEqual({
      kind: 'unsupported',
      reason: 'image',
    });
    const image = '## ##  ##  ##  ##  ##  ##  ##';
    expect(
      output.execute(statement(74), (expression) =>
        expression.type === 'Variable' && expression.name === 'B$' ? image : 'text',
      ),
    ).toEqual({kind: 'unsupported', reason: 'integer-domain'});
    const fourWords = {kind: 'ma2', words: [0, 0, 0, 0]} as unknown as Ma2Value;
    expect(
      output.execute(statement(74), (expression) =>
        expression.type === 'Variable' && expression.name === 'B$' ? image : fourWords,
      ),
    ).toEqual({kind: 'unsupported', reason: 'numeric-observation'});
    expect(output.execute(statement(360), () => fourWords)).toEqual({
      kind: 'unsupported',
      reason: 'numeric-observation',
    });
    const tab = parseBasicPlusMa2Candidate('10 PRINT TAB(4)')[0].statement;
    if (tab.type !== 'PrintStatement') throw Error('Expected PRINT TAB');
    expect(output.execute(tab, () => 'X')).toEqual({kind: 'unsupported', reason: 'tab-domain'});
    expect(output.execute(tab, () => fourWords)).toEqual({
      kind: 'unsupported',
      reason: 'numeric-observation',
    });
    expect(writes).toEqual([]);
    expect(output.column).toBe(0);
    const failed = new Ma2StatementOutput(() => {
      throw Error('host');
    });
    expect(() => failed.execute(statement(360), () => number(1))).toThrow('host');
    expect(failed.column).toBe(0);
  });
});
