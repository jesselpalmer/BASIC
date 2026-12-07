import {describe, expect, test} from 'bun:test';
import {readFileSync} from 'node:fs';
import {join} from 'node:path';
import reference from '../../docs/rsts-v4a-ma2-print-using-reference.json';
import * as publicAPI from '../index.ts';
import {formatSelectedMa2Using, selectedMa2CandidateImages} from './ma2_using_image.ts';
import {formatPrintUsing} from './print_using.ts';
import Basic from './runtime.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

const fixture = readFileSync(
  join(import.meta.dir, '../../scripts/package/fixtures/classic/1check-mar75-text.bas'),
  'utf8',
);

function imageDiagnostic(source: string, output: string[]) {
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  try {
    basic.run(source);
  } catch (error) {
    if (!(error instanceof publicAPI.BasicSyntaxError)) throw error;
    return error.diagnostic;
  }
  throw new Error('Expected PRINT USING preflight to reject the source');
}

describe('source-bound selected MA2 PRINT USING image', () => {
  test('retains the reviewed fixture image and eight numbered fields', () => {
    const images = selectedMa2CandidateImages(fixture);
    expect(images).toHaveLength(1);
    expect(images[0]).toMatchObject({
      variable: 'B$',
      image: '## ##  ##  ##  ##  ##  ##  ##',
      fieldCount: 8,
      location: {label: 74, start: {line: 19}},
    });
    expect(formatPrintUsing(images[0].image, [1, 2, 3, 4, 5, 6, 7, 8], images[0].location)).toBe(
      ' 1  2   3   4   5   6   7   8',
    );
    expect(Object.isFrozen(images)).toBe(true);
    expect(Object.isFrozen(images[0])).toBe(true);
    expect('selectedMa2CandidateImages' in publicAPI).toBe(false);
  });

  test('admits bounded numeric widths and printable literals without native formatter fallback', () => {
    const source = '10 B$="ROW: ### | ##"\n20 PRINT USING B$,17,-4\n30 END';
    expect(selectedMa2CandidateImages(source)).toMatchObject([
      {image: 'ROW: ### | ##', fieldCount: 2},
    ]);
    expect(formatSelectedMa2Using('ROW: ### | ##', [17, -4])).toEqual({
      kind: 'value',
      text: 'ROW:  17 | -4',
    });
    // §10.4.1 preserves the complete value after the percent overflow marker.
    expect(formatSelectedMa2Using('# / ##', [12, -123])).toEqual({
      kind: 'value',
      text: '% 12  / %-123 ',
    });
    expect(formatSelectedMa2Using('####', [0.5])).toEqual({
      kind: 'unsupported',
      reason: 'integer-domain',
    });
    expect(formatSelectedMa2Using('##.##', [1, 2])).toEqual({
      kind: 'unsupported',
      reason: 'image',
    });
    expect(formatSelectedMa2Using('## ##', [1])).toEqual({
      kind: 'unsupported',
      reason: 'image',
    });
  });

  test.each([
    '10 PRINT USING B$,1,2\n20 B$="## ##"',
    '10 B$="## ##"\n20 B$="## ##"\n30 PRINT USING B$,1,2',
    '10 B$="## ##"\n20 INPUT B$\n30 PRINT USING B$,1,2',
    '10 B$="## ##"\n20 INPUT A$,B$\n30 PRINT USING B$,1,2',
    '10 PRINT USING "##",1',
    '10 B$="## ##"\n20 PRINT USING B$,1',
    '10 B$="##.##"\n20 PRINT USING B$,1',
    '10 B$="#######"\n20 PRINT USING B$,1',
    '10 B$="##,##"\n20 PRINT USING B$,1,2',
    '10 B$=A$\n20 PRINT USING B$,1,2',
  ])('rejects unbound, changed or unsupported images before effects', (source) => {
    expect(() => selectedMa2CandidateImages(source)).toThrow();
  });

  test.each([
    'B$="##" IF 1=0',
    'B$="##":B$="##" IF 1=0',
    'IF 1=1 THEN B$="##"',
    'IF 1=0 THEN PRINT 0 ELSE B$="##"',
    'IF 1=0 THEN PRINT 0:B$="##"',
    'B$="##":IF 1=0 THEN B$="M##"',
    'B$="##":READ B$',
  ])('only an unguarded literal assignment defines an image in %s', (definition) => {
    const source = `10 PRINT "EARLY"\n20 ${definition}\n30 PRINT USING B$,1\n40 END\n50 DATA "M##"`;
    const output: string[] = [];
    expect(imageDiagnostic(source, output)).toMatchObject({
      code: 'UNSUPPORTED_MA2_IMAGE',
      label: 30,
      column: 16,
    });
    expect(output).toEqual([]);
  });

  test('an earlier unguarded assignment can share a line with formatted output', () => {
    const source = '10 PRINT "START":B$="M##":IF 1=1 THEN PRINT USING B$,7\n20 END';
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, {dialect});
    expect(basic.run(source).status).toBe('halted');
    expect(output).toEqual(['START\n', 'M 7\n']);
  });
});

describe('selected MA2 inline integer PRINT USING', () => {
  test.each(['UTHEN', 'UARMS', 'USEMEL', 'UCONT', 'UOVFL', 'UOVEND'])(
    'matches the exact archive listing for %s',
    (name) => {
      const {listing, runs} = reference.probes.find((probe) => probe.name === name)!;
      const program = publicAPI.parseProgram(listing, {dialect});
      const output: string[] = [];
      const basic = new Basic({write: (text) => output.push(text)}, {dialect});

      expect(program.source).toBe(listing);
      expect(program.lines.map(({source}) => source + '\r\n').join('')).toBe(listing);
      expect(basic.run(program).status).toBe('halted');
      expect(output.join('')).toBe(runs[0].replaceAll('\r\n', '\n'));
      output.length = 0;
      expect(basic.run().status).toBe('halted');
      expect(output.join('')).toBe(runs[1].replaceAll('\r\n', '\n'));
    },
  );

  test('steps a continued ELSE at its physical location and preserves the cursor', async () => {
    const {listing} = reference.probes.find(({name}) => name === 'UCONT')!;
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, {dialect});
    const condition = {label: 20, start: {line: 2, column: 4, offset: listing.indexOf('IF')}};
    const formatted = {
      label: 20,
      start: {line: 3, column: 6, offset: listing.lastIndexOf('PRINT USING')},
    };
    const successor = {
      label: 20,
      start: {line: 3, column: 24, offset: listing.indexOf('PRINT "TAIL"')},
    };
    basic.reset(listing);
    expect(basic.step().nextLocation).toMatchObject(condition);
    expect(basic.step()).toMatchObject({currentLocation: condition, nextLocation: formatted});
    expect(output).toEqual([]);
    expect(basic.step()).toMatchObject({currentLocation: formatted, nextLocation: successor});
    expect(output).toEqual(['M 4']);
    expect(basic.step().currentLocation).toMatchObject(successor);
    expect(basic.step().status).toBe('halted');
    expect(output.join('')).toBe('M 4TAIL\n');

    output.length = 0;
    const failure = await basic
      .runAsync(listing, {instructionLimit: 2})
      .catch((error: unknown) => error);
    expect(failure).toMatchObject({
      diagnostic: {code: 'INSTRUCTION_LIMIT', label: 20, ...formatted.start},
    });
    expect(output).toEqual([]);
  });

  test.each(['UBADTH', 'UBADET'])(
    'rejects the archive image delimiter before effects for %s',
    (name) => {
      const {keys} = reference.probes.find((probe) => probe.name === name)!;
      const source = keys.map((key) => key.slice(0, -1) + '\r\n').join('');
      const output: string[] = [];
      expect(imageDiagnostic(source, output)).toMatchObject({
        code: 'EXPECTED_TOKEN',
        label: 30,
        offset: source.indexOf(';'),
      });
      expect(output).toEqual([]);
    },
  );

  test.each([
    '1=0 THEN PRINT USING B$,2,3 ELSE PRINT USING B$,1',
    '1=1 THEN PRINT USING B$,1 ELSE PRINT USING B$,2,3',
  ])('checks the unchosen arm image/value count for %s', (branch) => {
    const source = `10 PRINT "EARLY"\n20 B$="M##"\n30 IF ${branch}\n40 END`;
    const output: string[] = [];
    expect(imageDiagnostic(source, output)).toMatchObject({
      code: 'UNSUPPORTED_MA2_IMAGE',
      label: 30,
      offset: source.indexOf('B$,2,3'),
    });
    expect(output).toEqual([]);
  });
});
