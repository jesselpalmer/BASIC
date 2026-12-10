import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-stacked-modifiers-reference.json';
import {Basic, parseProgram, validateProgram} from '../index.ts';
import {maxLineStatements, programInstructions} from './instructions.ts';
import {prepareSelectedMa2Candidate} from './prepared_program.ts';
import type {Location} from './types.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(
  reference.acceptedProbes.filter(({name}) =>
    ['PRFORI', 'PRFRUN', 'LTFORI', 'LETSTP'].includes(name),
  ),
)('a selected outer guard matches both archived $name runs', ({listing, runs}) => {
  const program = parseProgram(listing, {dialect});
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});

  expect(program.source).toBe(listing);
  expect(basic.run(program).status).toBe('halted');
  expect(output.splice(0).join('').replaceAll('\n', '\r\n')).toBe(runs[0]);
  expect(basic.run().status).toBe('halted');
  expect(output.join('').replaceAll('\n', '\r\n')).toBe(runs[1]);
});

const traceFunction = ['200 DEF FNB(X)', '210 T=T*10+X', '220 FNB=X', '230 FNEND'];

test.each([
  {
    name: 'OUTNUM',
    lines: [
      '10 T=0:I=8',
      '20 PRINT FNB(6) FOR I=FNB(1) TO FNB(2) STEP FNB(3)-2 IF FNB(5)>0',
      '30 PRINT "TRACE";INT(T/1000);T-1000*INT(T/1000);I',
      '40 END',
      ...traceFunction,
    ],
    expected: ' 6 \n 6 \nTRACE 512  366  2 \n',
  },
  {
    name: 'OUTSKP',
    lines: [
      '10 T=0:I=8',
      '20 PRINT FNB(6) FOR I=FNB(1) TO FNB(2) STEP FNB(3)-2 UNLESS FNB(5)>0',
      '25 PRINT "TAIL";T;I',
      '30 END',
      ...traceFunction,
    ],
    expected: 'TAIL 5  8 \n',
  },
  {
    name: 'OUTEMP',
    lines: [
      '10 T=0:I=8',
      '20 PRINT FNB(6) FOR I=FNB(4) TO FNB(2) STEP FNB(3)-2 IF FNB(5)>0',
      '25 PRINT "TAIL";T;I',
      '30 END',
      ...traceFunction,
    ],
    expected: 'TAIL 5423  4 \n',
  },
  {
    name: 'OUTERR',
    lines: ['10 I=8', '20 PRINT I FOR I=SQR(-1) TO 3 IF I<0:PRINT "TAIL";I', '30 END'],
    expected: 'TAIL 8 \n',
  },
  {
    name: 'OUTARR',
    lines: ['10 DIM A(1):A(1)=7:I=8', '20 A(2)=I FOR I=1 TO 3 IF 0% AND 1%:PRINT A(1);I', '30 END'],
    expected: ' 7  8 \n',
  },
  {
    name: 'OUTCMP',
    lines: ['10 I=8', '20PRINTIFORI=1TO3IFI<>2:PRINT "TAIL";I', '30 END'],
    expected: ' 1 \n 2 \n 3 \nTAIL 3 \n',
  },
  {
    name: 'OUTCUN',
    lines: ['10 I=8', '20PRINTIFORI=3TO1STEP-1UNLESSI=2:PRINT "TAIL";I', '30 END'],
    expected: ' 3 \n 2 \n 1 \nTAIL 1 \n',
  },
  {
    name: 'OUTCLT',
    lines: ['10 I=8:A=0', '20A=A+IFORI=1TO3IFI<>2:PRINT A;I', '30 END'],
    expected: ' 6  3 \n',
  },
  {
    name: 'OUTRES',
    lines: [
      '10 ON ERROR GOTO 100',
      '15 A=-1:I=8',
      '20 PRINT"B":PRINT I FOR I=1TO2 IF SQR(A)>0:PRINT"A";I',
      '30 END',
      '100 PRINT ERR;ERL;I',
      '110 A=1',
      '120 RESUME',
    ],
    expected: 'B\n 54  20  8 \nB\n 1 \n 2 \nA 2 \n',
  },
  {
    name: 'OUTCUR',
    lines: ['10 I=8', '20 PRINT "A";:PRINT I; FOR I=1 TO 2 IF I>0:PRINT "Z";I', '30 END'],
    expected: 'A 1  2 Z 2 \n',
  },
  {
    name: 'RNDPRF',
    lines: ['10 I=8', '20PRINTRNDFORI=1TO2IFI=8:PRINT I', '30 END'],
    expected: ' .771027 \n .78183 \n 2 \n',
  },
  {
    name: 'RNDLTF',
    lines: ['10 I=8', '20A=RNDFORI=1TO2IFI=8:PRINT A;I', '30 END'],
    expected: ' .78183  2 \n',
  },
  {
    name: 'PRSTRT',
    lines: ['10 PRINTIFORI=1+0*RNDTO2IF1%', '20 PRINT RND*32768', '30 END'],
    expected: ' 1 \n 2 \n 25619 \n',
  },
  {
    name: 'PRLIMT',
    lines: ['10 PRINTIFORI=1TO2+0*RNDSTEP1IF1%', '20 PRINT RND*32768', '30 END'],
    expected: ' 1 \n 2 \n 25619 \n',
  },
  {
    name: 'LART',
    lines: ['10 A=0', '20A=A+IFORI=1+0*RNDTO2+0*RNDSTEP1IF1%:PRINT A;I;RND*32768', '30 END'],
    expected: ' 3  2  24633 \n',
  },
  {
    name: 'USKIP',
    lines: ['10 I=8', '20 PRINTI FORI=RNDTO2+0*RNDSTEP1IF0%:PRINT I;RND*32768', '30 END'],
    expected: ' 8  25265 \n',
  },
  {
    name: 'UNSTEP',
    lines: ['10 PRINTIFORI=3+0*RNDTO1+0*RNDSTEP-1UNLESS0%', '20 PRINT RND*32768', '30 END'],
    expected: ' 3 \n 2 \n 1 \n 24633 \n',
  },
  {
    name: 'RNDLIM',
    lines: ['10 PRINTI FORI=1TO2+0*RNDIF1%', '20 PRINT RND*32768', '30 END'],
    expected: ' 1 \n 2 \n 25619 \n',
  },
  {
    name: 'RNDUNL',
    lines: ['10 PRINTI FORI=1TO2+0*RNDUNLESS0%', '20 PRINT RND*32768', '30 END'],
    expected: ' 1 \n 2 \n 25619 \n',
  },
  {
    name: 'STPRND',
    lines: ['10 PRINTI FORI=1TO2STEP1+0*RNDIF1%', '20 PRINT RND*32768', '30 END'],
    expected: ' 1 \n 2 \n 25619 \n',
  },
  {
    name: 'RNDSKP',
    lines: ['10 I=8', '20 A=I FOR I=1TORNDIF0%:PRINT I;RND*32768', '30 END'],
    expected: ' 8  25265 \n',
  },
])('a selected outer guard matches the V4A $name observation twice', ({name, lines, expected}) => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  const source = lines.join('\r\n') + '\r\n';
  expect(basic.run(parseProgram(source, {dialect})).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output.splice(0).join('')).toBe(expected.repeat(2));
  if (name === 'OUTRES') {
    expect(basic.run(source.replace('120 RESUME', '120 RESUME 0')).status).toBe('halted');
    expect(output.join('')).toBe(expected);
  }
});

test.each([
  '10 PRINT RNDIF1%',
  '10 FOR I=1 TO RNDIF0%:NEXT I',
  '10 FOR I=RNDTO 2:NEXT I',
  '10 FOR I=1 TO RNDSTEP 1:NEXT I',
  '10 IF RNDIF0% THEN END',
  '10 IF 1% THEN PRINT RNDFOR I=1 TO 2',
  '10 IF 1% THEN PRINT I FOR I=RNDTO2',
  '10 IF 1% THEN END ELSE A=RNDFOR I=1 TO 2',
  '10 PRINT USING "##",RNDFOR I=1 TO 2',
  '10 PRINT USING "##",I FOR I=1 TO RNDSTEP1',
  '10 A=I FOR I=1 TO RNDUNLESS0%',
  '10 PRINT I FOR I=RND%TO2 IF 1%',
])('compact RND keeps its existing lexical boundary in %s', (source) => {
  expect(() => parseProgram(source, {dialect})).toThrow(
    'Expected a short historical name or documented word',
  );
});

test('an outer guard counts toward the prepared instruction limit of its physical line', () => {
  const statements = Array(maxLineStatements / 4).fill('PRINT I FOR I=1 TO 1 IF 0%');
  const source = '10 ' + statements.join(':');

  expect(prepareSelectedMa2Candidate(source).instructions).toHaveLength(maxLineStatements);
  expect(() => prepareSelectedMa2Candidate(source + ':END')).toThrow(
    `A line permits at most ${maxLineStatements} statements`,
  );
});

test('an outer guard preserves an enclosing FOR when it skips an inner loop', () => {
  const source = [
    '10 I=8',
    '20 FOR J=1 TO 3',
    '30 PRINT I FOR I=J TO J IF J<>2:PRINT "TAIL";I;J',
    '40 NEXT J',
    '50 END',
  ].join('\n');
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  expect(basic.run(source).status).toBe('halted');
  expect(output.join('')).toBe(' 1 \nTAIL 1  1 \nTAIL 1  2 \n 3 \nTAIL 3  3 \n');
});

test('entry and Step visit the physical outer guard, header, PRINT and implicit NEXT', () => {
  const source =
    '30 END\r\n10 I=8:GO TO 20\r\n20 &I; FOR I=1 TO 2\n\r UNLESS (I=2):PRINT "AFTER";I';
  const span = (location: Location | null) =>
    location && source.slice(location.start.offset, location.end.offset);
  const program = parseProgram(source, {dialect});
  const {statement} = program.lines[1];
  if (statement.type !== 'StatementSequence') throw new TypeError('Expected a statement sequence');
  const [physical] = statement.statements;
  if (physical.type !== 'PrintStatement' || !physical.forModifier?.guard)
    throw new TypeError('Expected an outer guard on the PRINT loop');
  const {bodyLocation, header, guard} = physical.forModifier;
  expect(span(physical.location)).toBe('&I; FOR I=1 TO 2\n\r UNLESS (I=2)');
  expect(span(bodyLocation)).toBe('&I;');
  expect(span(header.location)).toBe('FOR I=1 TO 2');
  expect(span(guard.keywordLocation)).toBe('UNLESS');
  expect(span(guard.condition.location)).toBe('(I=2)');
  expect(Object.isFrozen(guard)).toBe(true);
  expect(Object.isFrozen(guard.condition.location.end)).toBe(true);

  const prepared = prepareSelectedMa2Candidate(source);
  expect(prepared.labelIndices.get(20)).toBe(2);
  expect(prepared.loopPairs).toMatchObject([{forIndex: 3, nextIndex: 5}]);

  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  basic.reset(program);
  basic.step();
  const entry = basic.step();
  expect(span(entry.nextLocation)).toBe('UNLESS (I=2)');
  expect(entry.nextLocation).toMatchObject({label: 20, start: {line: 4, column: 2}});
  const guardStep = basic.step();
  expect(span(guardStep.currentLocation)).toBe('UNLESS (I=2)');
  expect(span(guardStep.nextLocation)).toBe('FOR I=1 TO 2');
  expect(basic.variables).toContainEqual({name: 'I', value: 8});
  expect(span(basic.step().nextLocation)).toBe('&I;');
  expect(span(basic.step().nextLocation)).toBe('I');
  expect(span(basic.step().nextLocation)).toBe('&I;');
  expect(output.splice(0).join('')).toBe(' 1 ');
  expect(basic.cancel().status).toBe('halted');
  expect(basic.step().status).toBe('halted');
  expect(output).toEqual([]);

  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(' 1  2 AFTER 2 \n');
});

test.each([
  {condition: 'IF 0%', successor: 'PRINT I', result: ' 8 \n'},
  {condition: 'UNLESS 1%', successor: 'PRINT I', result: ' 8 \n'},
  {
    condition: 'UNLESS ("X"="Y") AND 1%',
    successor: 'FOR I=1 TO 2',
    result: ' 1 \n 2 \n 2 \n',
  },
])('one guard step for $condition reaches $successor', async ({condition, successor, result}) => {
  const row = `20 PRINT I FOR I=1 TO 2 ${condition}:PRINT I`;
  const basicOutput: string[] = [];
  const basic = new Basic({write: (chunk) => basicOutput.push(chunk)}, {dialect});
  const source = `10 I=8\n${row}\n30 END`;
  basic.reset(source);
  basic.step();
  const {currentLocation, nextLocation} = basic.step();
  expect(source.slice(currentLocation?.start.offset, currentLocation?.end.offset)).toBe(condition);
  expect(source.slice(nextLocation?.start.offset, nextLocation?.end.offset)).toBe(successor);
  expect(basic.variables).toContainEqual({name: 'I', value: 8});
  expect(basicOutput).toEqual([]);

  const bounded = await basic
    .runAsync(source, {instructionLimit: 2})
    .catch((error: unknown) => error);
  expect(bounded).toMatchObject({
    diagnostic: {code: 'INSTRUCTION_LIMIT', label: 20, column: row.lastIndexOf(successor) + 1},
  });
  expect(basic.variables).toContainEqual({name: 'I', value: 8});
  expect(basicOutput).toEqual([]);

  expect((await basic.runAsync(source)).status).toBe('halted');
  expect(basicOutput.join('')).toBe(result);
});

test('the outer guard and skipped code are validated before any effects', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  for (const [statement, code] of [
    ['PRINT I FOR I=1 TO 3 IF 1', 'MA2_CONDITION_MODE'],
    ['PRINT I FOR I=1 TO 3 IF FNZ(1)>0', 'UNDEFINED_FUNCTION'],
    ['PRINT I FOR I=1 TO 3 IF A$>1', 'UNSUPPORTED_MA2_STRING'],
    ['PRINT FNZ(1) FOR I=1 TO 3 IF 0%', 'UNDEFINED_FUNCTION'],
    ['PRINT I FOR I=1 TO FNZ(3) IF 0%', 'UNDEFINED_FUNCTION'],
    ['A(1,2)=I FOR I=1 TO 3 IF 0%', 'ARRAY_RANK_MISMATCH'],
  ]) {
    try {
      basic.run('10 DIM A(2):PRINT "EARLY"\n20 END\n30 ' + statement);
      throw new Error('Expected the guarded loop to fail preflight');
    } catch (error) {
      expect(error).toMatchObject({diagnostic: {code, label: 30}});
    }
    expect(output).toEqual([]);
  }
});

test('outer guards remain limited to one guard on a top-level ordinary PRINT or assignment loop', () => {
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  for (const statement of [
    'PRINT I FOR I=1 TO 2 IF I=1 IF I=2',
    'PRINT I FOR I=1 TO 2 UNLESS I=1 IF I=2',
    'PRINT I FOR I=1 TO 2 IF I=1 FOR J=1 TO 2',
    'PRINT I FOR I=1 TO 2 FOR J=1 TO 2 IF I=1',
    'A=A+I FOR I=1 TO 2 UNLESS I=1',
    'IF 1=1 THEN PRINT I FOR I=1 TO 2 IF I=1',
    'IF 1=1 THEN A=A+I FOR I=1 TO 2 IF I=1',
    'PRINT USING B$,I FOR I=1 TO 2 IF I=1',
    'READ A FOR I=1 TO 2 IF I=1',
    'FOR I=1 TO 2 IF I=1',
    'PRINT I FOR I=1 TO 2 WHILE I=1',
  ]) {
    expect(() => basic.run('10 PRINT "EARLY"\n20 END\n30 ' + statement)).toThrow();
    expect(output).toEqual([]);
  }
});

test('an outer guard is accepted only in the selected profile with its original source tree', () => {
  const source = '10 PRINT "EARLY"\n20 A=A+I FOR I=1 TO 2 IF I=1\n30 END';
  for (const other of ['native', 'edusystem-30', 'edusystem-30-mark', 'altair-8k-4.0'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow();

  const program = structuredClone(parseProgram(source, {dialect}));
  const {statement} = program.lines[1];
  if (statement.type !== 'LetStatement' || !statement.forModifier?.guard)
    throw new TypeError('Expected an outer guard on the assignment loop');
  Reflect.set(statement.forModifier.guard, 'kind', 'unless');
  expect(() => programInstructions(program.lines, {ma2StatementModifiers: true})).toThrow(
    'Expected one condition after the FOR modifier',
  );
  const output: string[] = [];
  const basic = new Basic({write: (chunk) => output.push(chunk)}, {dialect});
  expect(() => basic.run(program)).toThrow('Supplied candidate tree disagrees with its source');
  expect(output).toEqual([]);

  const nativeLines = structuredClone(parseProgram('10 A=1\n20 END').lines);
  Object.assign(nativeLines[0].statement, {forModifier: statement.forModifier});
  expect(() => validateProgram(nativeLines)).toThrow();
});
