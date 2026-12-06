import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-string-concat-reference.json';
import {BASIC_PLUS_STRING_LIMIT} from './basic_plus_strings.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2';

function run(source: string): string {
  const chunks: string[] = [];
  const basic = new Basic({write: (text) => chunks.push(text)}, {dialect});
  expect(basic.run(source).status).toBe('halted');
  return chunks.join('');
}

for (const probe of reference.probes) {
  const source = probe.keys.map((key) => key.slice(0, -1)).join('\n');
  if (probe.entryResponses.length === 0) {
    test(`selected string concatenation matches ${probe.name}`, () => {
      expect(run(source)).toBe(probe.runs[0].replaceAll('\r\n', '\n'));
    });
  } else {
    test(`selected string concatenation rejects archived mixed types in ${probe.name}`, () => {
      const basic = new Basic(
        {
          write: () => {
            throw Error('Invalid source wrote output');
          },
        },
        {dialect},
      );
      try {
        basic.run(source);
        throw Error('Expected a source diagnostic');
      } catch (error) {
        expect(error).toMatchObject({diagnostic: {label: 10, line: 1}});
      }
    });
  }
}

test('joins a long chain in source order, retaining every byte', () => {
  const source = Array.from({length: 5_000}, (_, i) => `"${i % 2 ? '\0' : 'ÿ'}"`).join('+');
  const expected = 'ÿ\0'.repeat(2_500);
  expect(
    run(`10 A$=${source}\n20 IF A$="${expected}" THEN 40\n30 END\n40 PRINT "MATCH"\n50 END`),
  ).toBe('MATCH\n');
});

test('rejects a concatenated value above the selected byte limit before committing PRINT', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const chunk = 'X'.repeat(BASIC_PLUS_STRING_LIMIT - 1);
  const line = '30 PRINT "PARTIAL";A$+"YZ"';
  const source = `10 LET A$="${chunk}"\n20 PRINT "PREVIOUS"\n${line}\n40 END`;
  try {
    basic.run(source);
    throw Error('Expected the concatenation limit diagnostic');
  } catch (error) {
    expect(error).toMatchObject({
      diagnostic: {code: 'MA2_STRING_LIMIT', label: 30, column: 20},
    });
  }
  expect(output).toEqual(['PREVIOUS\n']);
  expect(
    run(`10 LET A$="${chunk}"\n20 IF A$+"Y"="${chunk}Y" THEN 40\n30 END\n40 PRINT "MATCH"\n50 END`),
  ).toBe('MATCH\n');
});

test('assigns a joined value to a selected string array element', () => {
  expect(run('10 A$(0)="LEFT"+" RIGHT"\n20 PRINT A$(0)\n30 END')).toBe('LEFT RIGHT\n');
});

test.each([
  ['A$+("Y"+LEFT("X",32768))', 'MA2_INTEGER_CONVERSION', '32768'],
  ['A$+("Y"+B$(11))', 'MA2_SUBSCRIPT_BOUNDS', '11'],
  ['"X"+(A$+"Y")', 'MA2_STRING_LIMIT', 'A$'],
])('resolves grouped operands before their enclosing + in %s', (expression, code, marker) => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const full = 'X'.repeat(BASIC_PLUS_STRING_LIMIT);
  const line = `20 PRINT "PARTIAL";${expression}`;
  const source = `10 LET A$="${full}"\n${line}\n30 END`;
  try {
    basic.run(source);
    throw Error('Expected the grouped concatenation diagnostic');
  } catch (error) {
    expect(error).toMatchObject({diagnostic: {code, label: 20, column: line.indexOf(marker) + 1}});
  }
  expect(output).toEqual([]);
});

test('leaves the native Unicode path in place', () => {
  const printed: string[] = [];
  const basic = new Basic({write: (text) => printed.push(text)});
  expect(basic.run('10 PRINT "Ω"+"字"\n20 END').status).toBe('halted');
  expect(printed).toEqual(['Ω字\n']);
});
