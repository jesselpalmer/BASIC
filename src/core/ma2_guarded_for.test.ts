import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-stacked-modifiers-reference.json';
import {parseProgram} from '../index.ts';
import Basic from './runtime.ts';
import {prepareSelectedMa2Candidate} from './prepared_program.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(
  reference.acceptedProbes.filter(({name}) => ['PRIFOR', 'PRUNFR', 'LTIFOR'].includes(name)),
)('a selected trailing FOR matches both archived $name runs', ({listing, runs}) => {
  const program = parseProgram(listing, {dialect});
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});

  expect(program.source).toBe(listing);
  expect(basic.run(program).status).toBe('halted');
  expect(output.splice(0).join('').replaceAll('\n', '\r\n')).toBe(runs[0]);
  expect(basic.run().status).toBe('halted');
  expect(output.join('').replaceAll('\n', '\r\n')).toBe(runs[1]);
});

test.each([
  {
    name: 'PRINT IF',
    compact: '10 PRINT I IF -1<RNDFORI=1TO2\r\n20 END\r\n',
    expected: ' 1 \n 2 \n',
  },
  {
    name: 'PRINT UNLESS',
    compact: '10 PRINT I UNLESS -1>RNDFORI=1TO2\r\n20 END\r\n',
    expected: ' 1 \n 2 \n',
  },
  {
    name: 'assignment IF',
    compact: '10 A=0\r\n20 A=A+I IF -1<RNDFORI=1TO2\r\n30 PRINT A;I\r\n40 END\r\n',
    expected: ' 3  2 \n',
  },
])('bare RND before FOR matches both archived $name runs', ({compact, expected}) => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  const spaced = compact.replace('RNDFORI=1TO2', 'RND FOR I=1 TO 2');
  for (const source of [compact, spaced]) {
    expect(basic.run(source).status).toBe('halted');
    expect(output.splice(0).join('')).toBe(expected);
    expect(basic.run().status).toBe('halted');
    expect(output.splice(0).join('')).toBe(expected);
  }
});

test('a compact guarded FOR consumes one draw per iteration', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  const source = '10 PRINT I IF -1<RNDFORI=1TO2\n20 PRINT RND*32768\n30 END';
  expect(basic.run(source).status).toBe('halted');
  expect(output.join('')).toBe(' 1 \n 2 \n 24633 \n');
});

test.each([
  {
    name: 'the ORDNUM evaluation-order probe',
    lines: [
      '10 T=0',
      '20 PRINT FNB(6) IF FNB(5)>0 FOR I=FNB(1) TO FNB(2) STEP FNB(3)-2',
      '30 PRINT "TRACE";INT(T/1000);T-1000*INT(T/1000)',
      '40 END',
      '200 DEF FNB(X)',
      '210 T=T*10+X',
      '220 FNB=X',
      '230 FNEND',
    ],
    expected: ' 6 \n 6 \nTRACE 1235  656 \n',
  },
  {
    name: 'the EMPNUM empty-range evaluation-order probe',
    lines: [
      '10 T=0',
      '20 PRINT FNB(6) IF FNB(5)>0 FOR I=FNB(4) TO FNB(2) STEP FNB(3)-2',
      '30 PRINT "TRACE";T;I',
      '40 END',
      '200 DEF FNB(X)',
      '210 T=T*10+X',
      '220 FNB=X',
      '230 FNEND',
    ],
    expected: 'TRACE 423  4 \n',
  },
  {
    name: 'compact PRINT and assignment spellings',
    lines: [
      '10 I=9:A=0',
      '20PRINTIIFI<>2FORI=1TO3:PRINT "TAIL";I',
      '30A=A+IIFI>1FORI=1TO3',
      '40PRINTA;I',
      '50 END',
    ],
    expected: ' 1 \n 3 \nTAIL 3 \n 5  3 \n',
  },
  {
    name: 'PRINT IF with an adjacent I and FOR',
    lines: ['10 PRINT I IF 0<IFORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'PRINT UNLESS with an adjacent I and FOR',
    lines: ['10 PRINT I UNLESS 4<IFORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'assignment IF with an adjacent I and FOR',
    lines: ['10 A=A+I IF 0<IFORI=1TO3:PRINT A;I', '90 END'],
    expected: ' 6  3 \n',
  },
  {
    name: 'an unspaced PRINT guard with a scientific literal',
    lines: ['10PRINTIIF1E-2<IFORI=1TO3:PRINT "TAIL";I', '90 END'],
    expected: ' 1 \n 2 \n 3 \nTAIL 3 \n',
  },
  {
    name: 'F before a compact OR in a guard',
    lines: ['10 F=1', '20 PRINT I IF 0<FOR0%FORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'X before a compact OR in a guard',
    lines: ['10 X=1', '20 PRINT I IF 0<XOR0%FORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'D before a compact IMP in a guard',
    lines: ['10 D=1', '20 PRINT I IF 0<DIMP1%FORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'a compact XOR between operands in a guard',
    lines: ['10 PRINT I IF 0%XOR1%FORI=1TO3', '90 END'],
    expected: ' 1 \n 2 \n 3 \n',
  },
  {
    name: 'a false guard with invalid assignment indices',
    lines: ['10 DIM A(2)', '20 A(1)=7:A(9)=A(10) IF 0% FOR I=1 TO 3:PRINT A(1);I', '30 END'],
    expected: ' 7  3 \n',
  },
  {
    name: 'an empty range with a failing guard and PRINT item',
    lines: ['10 I=8', '20 PRINT SQR(-1) IF SQR(-1)>0 FOR I=4 TO 2:PRINT "TAIL";I', '30 END'],
    expected: 'TAIL 4 \n',
  },
  {
    name: 'a limit that moves the loop scalar above the bound',
    lines: [
      '10 PRINT I IF I>0 FOR I=1 TO FNA(3):PRINT "TAIL";I',
      '20 END',
      '100 DEF FNA(X)',
      '110 I=4',
      '120 FNA=X',
      '130 FNEND',
    ],
    expected: 'TAIL 4 \n',
  },
  {
    name: 'a limit that moves the loop scalar inside the bound',
    lines: [
      '10 PRINT I IF I<10 FOR I=4 TO FNA(3):PRINT "TAIL";I',
      '20 END',
      '100 DEF FNA(X)',
      '110 I=1',
      '120 FNA=X',
      '130 FNEND',
    ],
    expected: ' 1 \n 2 \n 3 \nTAIL 3 \n',
  },
  {
    name: 'a STEP that moves the loop scalar above the bound',
    lines: [
      '10 PRINT I IF I<10 FOR I=1 TO 3 STEP FNA(1):PRINT "TAIL";I',
      '20 END',
      '100 DEF FNA(X)',
      '110 I=4',
      '120 FNA=X',
      '130 FNEND',
    ],
    expected: 'TAIL 4 \n',
  },
  {
    name: 'a STEP that moves the loop scalar inside a descending range',
    lines: [
      '10 PRINT I UNLESS I=3 FOR I=1 TO 2 STEP FNA(-1):PRINT "TAIL";I',
      '20 END',
      '100 DEF FNA(X)',
      '110 I=4',
      '120 FNA=X',
      '130 FNEND',
    ],
    expected: ' 4 \n 2 \nTAIL 2 \n',
  },
  {
    name: 'a fractional scalar that skips a failing guard and PRINT item',
    lines: [
      '10 PRINT SQR(-1) IF SQR(-1)>0 FOR I=1 TO FNA(3):PRINT "TAIL";I',
      '20 END',
      '100 DEF FNA(X)',
      '110 I=3.25',
      '120 FNA=X',
      '130 FNEND',
    ],
    expected: 'TAIL 3.25 \n',
  },
  {
    name: 'a guard error trapped before its colon successor',
    lines: [
      '10 ON ERROR GOTO 100',
      '20 PRINT I IF SQR(-1)>0 FOR I=1 TO 2:PRINT "TAIL"',
      '30 PRINT "DONE";I',
      '40 END',
      '100 PRINT ERR;ERL;I',
      '110 RESUME 30',
    ],
    expected: ' 54  20  1 \nDONE 1 \n',
  },
])('a selected trailing FOR matches the archived observation for $name', ({lines, expected}) => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  expect(basic.run(lines.join('\r\n')).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(expected.repeat(2));
});

test('a guarded loop retains physical spans and steps from its label through the implicit NEXT', () => {
  const source = '30 END\r\n10 GOTO 20\r\n20 &I; UNLESS (I=2) FOR I=1 TO 3:PRINT "AFTER";I';
  const span = (location: {start: {offset: number}; end: {offset: number}} | null) =>
    location && source.slice(location.start.offset, location.end.offset);
  const prepared = prepareSelectedMa2Candidate(source);
  const originalLine = prepared.lines.find(({label}) => label === 20)!;
  if (originalLine.statement.type !== 'StatementSequence')
    throw new TypeError('Expected a statement sequence');
  const physical = originalLine.statement.statements[0];
  if (physical.type !== 'PrintStatement' || !physical.forModifier || !physical.conditionModifier)
    throw new TypeError('Expected a guarded PRINT loop');
  expect(span(physical.location)).toBe('&I; UNLESS (I=2) FOR I=1 TO 3');
  expect(span(physical.forModifier.bodyLocation)).toBe('&I; UNLESS (I=2)');
  expect(span(physical.conditionModifier.bodyLocation)).toBe('&I;');
  expect(span(physical.conditionModifier.keywordLocation)).toBe('UNLESS');
  expect(span(physical.conditionModifier.condition.location)).toBe('(I=2)');
  expect(prepared.labelIndices.get(20)).toBe(1);
  expect(prepared.loopPairs).toMatchObject([{forIndex: 1, nextIndex: 3}]);

  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  basic.reset(source);
  expect(span(basic.step().nextLocation)).toBe('FOR I=1 TO 3');
  expect(span(basic.step().nextLocation)).toBe('&I; UNLESS (I=2)');
  expect(span(basic.step().nextLocation)).toBe('I');
  expect(output.join('')).toBe(' 1 ');
  expect(span(basic.step().nextLocation)).toBe('&I; UNLESS (I=2)');
  expect(span(basic.step().nextLocation)).toBe('I');
  expect(output.join('')).toBe(' 1 ');
  expect(span(basic.step().nextLocation)).toBe('&I; UNLESS (I=2)');
  expect(basic.variables).toContainEqual({name: 'I', value: 3});
  expect(basic.cancel().status).toBe('halted');
  expect(basic.step().status).toBe('halted');
  expect(output.splice(0).join('')).toBe(' 1 ');

  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(' 1  3 AFTER 3 \n');
});

test('guarded FOR accepts a descending header on a LIST continuation row', () => {
  const source = '10 PRINT I IF I<>2\n\r FOR I=3 TO 1 STEP -1:PRINT "TAIL";I\r\n20 END';
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  expect(basic.reset(source).nextLocation).toMatchObject({label: 10, start: {line: 2, column: 2}});
  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(' 3 \n 1 \nTAIL 1 \n');
});

test('a skipped guarded body consumes one instruction before its implicit NEXT', async () => {
  const source = '10 PRINT "SKIP" IF 0% FOR I=1 TO 2:PRINT I\n20 END';
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  const result = await basic
    .runAsync(source, {instructionLimit: 2})
    .catch((error: unknown) => error);
  expect(result).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 10, column: 27},
  });
  expect(basic.variables).toContainEqual({name: 'I', value: 1});
  expect(output).toEqual([]);
});

test('guarded FOR preflights every operand and rejects unsupported forms before effects', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  for (const [statement, code] of [
    ['PRINT I IF 1 FOR I=1 TO 3', 'MA2_CONDITION_MODE'],
    ['PRINT FNZ(1) IF 0% FOR I=1 TO 3', 'UNDEFINED_FUNCTION'],
    ['PRINT I IF FNZ(1)>0 FOR I=1 TO 3', 'UNDEFINED_FUNCTION'],
    ['A(1,2)=I IF 0% FOR I=1 TO 3', 'ARRAY_RANK_MISMATCH'],
    ['PRINT I IF 0% FOR I=1 TO FNZ(3)', 'UNDEFINED_FUNCTION'],
    ['PRINT I IF 0% FOR I=1 TO 3 AND 2%', 'UNSUPPORTED_LEXICAL_FORM'],
    ['PRINT I IF 0% FOR I=1 TO 3%', 'UNSUPPORTED_NUMERIC_LITERAL'],
    ['PRINT I IF 0<TOR0%FORI=1TO3', 'UNSUPPORTED_LEXICAL_FORM'],
  ]) {
    try {
      basic.run('10 DIM A(2):PRINT "EARLY"\n20 END\n30 ' + statement);
      throw new Error('Expected the guarded loop to fail preflight');
    } catch (error) {
      expect(error).toMatchObject({diagnostic: {code, label: 30}});
    }
    expect(output).toEqual([]);
  }

  for (const statement of [
    'PRINT I FOR I=1 TO 2 IF I=1',
    'PRINT I FOR I=1 TO 2 IF -1<RND',
    'PRINT I FOR I=1 TO 2 UNLESS I=1',
    'A=A+I FOR I=1 TO 2 IF I=1',
    'A=A+I UNLESS I=1 FOR I=1 TO 2',
    'PRINT I IF I=1 UNLESS I=2 FOR I=1 TO 2',
    'A=A+I IF I=1 IF I=2 FOR I=1 TO 2',
    'PRINT I IF I=1 FOR I=1 TO 2 FOR J=1 TO 2',
    'PRINT I IF -1<RNDFOR',
    'PRINT I IF 0<IFOR',
    'PRINT I IF (0<IFORI=1TO3)',
    'PRINT I IF 0<IFORI(1)=1TO3',
    'PRINT I IF 0<IFORI=1TO3 IF I=2',
    'IF 1=1 THEN PRINT I IF I=1 FOR I=1 TO 2',
    'IF 1=1 THEN A=A+I IF I=1 FOR I=1 TO 2',
    'PRINT USING "#",I IF I=1 FOR I=1 TO 2',
    'READ A IF I=1 FOR I=1 TO 2',
  ]) {
    expect(() => basic.run('10 PRINT "EARLY"\n20 END\n30 ' + statement)).toThrow();
    expect(output).toEqual([]);
  }
});

test('guarded FOR stays source-bound and selected-MA2 only', () => {
  const source = '10 PRINT "EARLY"\n20 A=A+I IF I=1 FOR I=1 TO 2\n30 END';
  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow();

  const program = structuredClone(parseProgram(source, {dialect}));
  const statement = program.lines[1].statement;
  if (statement.type !== 'LetStatement' || !statement.forModifier || !statement.ifModifier)
    throw new TypeError('Expected a guarded assignment loop');
  Reflect.set(
    statement.forModifier.bodyLocation.end,
    'offset',
    statement.expression.location.end.offset,
  );
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  expect(() => basic.run(program)).toThrow('Supplied candidate tree disagrees with its source');
  expect(output).toEqual([]);
});
