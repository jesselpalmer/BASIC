import {expect, test} from 'bun:test';
import reference from '../../docs/rsts-v4a-ma2-logical-reference.json';
import {
  Basic,
  BasicRuntimeError,
  BasicSyntaxError,
  Evaluator,
  parseLine,
  parseProgram,
  validateProgram,
  type Expression,
} from '../index.ts';
import {requireComparison} from './comparison.ts';
import {findForeignMa2Syntax} from './foreign_literal.ts';
import {
  parseBasicPlusMa2NumericComparison,
  parseBasicPlusMa2NumericExpression,
} from '../parser/parser.ts';
import {createBasicPlusMa2ArraySession} from './evaluator.ts';

const dialect = 'basic-plus-v4a12-ma2' as const;

test.each(reference.probes.filter(({entryResponses}) => entryResponses.length === 0))(
  'selected logical conditions match both V4A $name runs',
  ({listing, runs}) => {
    const writes: string[] = [];
    const basic = new Basic({write: (text) => writes.push(text)}, {dialect});
    const program = parseProgram(listing, {dialect});
    expect(program.source).toBe(listing);
    expect(basic.run(program).status).toBe('halted');
    expect(writes.join('')).toBe(runs[0].replaceAll('\r\n', '\n'));
    writes.length = 0;
    expect(basic.run().status).toBe('halted');
    expect(writes.join('')).toBe(runs[1].replaceAll('\r\n', '\n'));
  },
);

const rejectedRows = reference.probes.flatMap(({name, keys, entryResponses}) =>
  entryResponses.map(({afterRow}) => ({name, row: keys[afterRow - 1].trimEnd()})),
);

test.each(rejectedRows)('preflights V4A $name row $row before effects', ({name, row}) => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(() => basic.run('10 PRINT "EARLY"\n11 END\n' + row)).toThrow(BasicSyntaxError);
  expect(basic.state.diagnostic).toMatchObject({
    label: Number(row.split(' ', 1)[0]),
    line: 3,
    ...(name === 'MODOFF' ? {code: 'MA2_CONDITION_MODE'} : {}),
  });
  expect(output).toEqual([]);
  expect(basic.variables).toEqual([]);
});

test('a relation yields a word without changing the mode of following literals', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = '10 IF (1=1) AND 2 THEN PRINT "TRUE"';
  expect(() => basic.run(source)).toThrow(BasicSyntaxError);
  expect(basic.state.diagnostic).toMatchObject({
    code: 'MA2_CONDITION_MODE',
    label: 10,
    column: 13,
  });
  expect(basic.run('10 IF (1=1) AND 2% THEN PRINT "EXPLICIT"').status).toBe('halted');
  expect(basic.run('10 IF 1%=1 AND 2 THEN PRINT "PROMOTED"').status).toBe('halted');
  expect(output).toEqual(['EXPLICIT\n', 'PROMOTED\n']);
});

test('selected ordered string predicates compare padded unsigned bytes', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = [
    '10 IF "A"="A " THEN PRINT "EQUAL"',
    '20 IF "A"<"A!" THEN PRINT "LT"',
    '30 IF "A ">"A" THEN PRINT "GT" ELSE PRINT "PAD"',
    '40 IF CHR$(255)>CHR$(127) THEN PRINT "HIGH" ELSE PRINT "LOW"',
    '50 IF CHR$(0)<" " THEN PRINT "NUL"',
    '60 IF CHR$(129)<CHR$(130) THEN PRINT "BYTES"',
    '70 IF ""=" " THEN PRINT "EMPTY"',
    '80 IF CHR$(0)<" " AND CHR$(255)>CHR$(127) THEN PRINT "BOTH"',
    '90 END',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(output.join('')).toBe('EQUAL\nLT\nPAD\nHIGH\nNUL\nBYTES\nEMPTY\nBOTH\n');
});

test('logical conditions preserve source spans and reject supplied condition changes', () => {
  const source = '20 END\r\n10 IF 4%OR2% GOTO 20';
  const program = parseProgram(source, {dialect});
  const statement = program.lines[0].statement;
  if (statement.type !== 'IfStatement' || statement.condition.type !== 'Ma2Condition')
    throw Error('Expected a logical IF condition');
  const {condition} = statement;
  const expression = condition.expression;
  if (expression.type !== 'BinaryExpression') throw Error('Expected a binary operator');
  const operator = expression.operatorLocation;
  expect(source.slice(condition.location.start.offset, condition.location.end.offset)).toBe(
    '4%OR2%',
  );
  expect(source.slice(operator.start.offset, operator.end.offset)).toBe('OR');
  expect(operator.start).toMatchObject({line: 2, column: 9, offset: source.indexOf('OR')});
  expect(Object.isFrozen(operator)).toBe(true);

  const edited = parseLine('10 IF NOT 4% THEN 20', {dialect});
  expect(edited?.statement).toMatchObject({type: 'IfStatement', condition: {type: 'Ma2Condition'}});
  const basic = new Basic({}, {dialect});
  const supplied = structuredClone(program);
  const altered = supplied.lines[0].statement;
  if (altered.type !== 'IfStatement' || altered.condition.type !== 'Ma2Condition')
    throw Error('Expected a supplied logical IF condition');
  Reflect.set(altered.condition.expression, 'operator', 'AND');
  expect(() => basic.run(supplied)).toThrow('disagrees with its source');
});

test('selected logical grammar stays scoped to conditions', () => {
  const source = '10 IF 1=1 AND 2=2 THEN 20\n20 END';
  for (const other of ['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const)
    expect(() => parseProgram(source, {dialect: other})).toThrow(BasicSyntaxError);
  expect(() => parseBasicPlusMa2NumericComparison('1=1 AND 2=2')).toThrow(BasicSyntaxError);
  expect(() => parseBasicPlusMa2NumericExpression('NOT (1=1)')).toThrow(BasicSyntaxError);
});

test('compact PRINT items retain legacy variable and intrinsic adjacency', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(basic.run('10 PRINT ORIGHT("ABC",2)').status).toBe('halted');
  expect(output).toEqual([' 0 BC\n']);
});

test('bare postfix guards distinguish short names from overlapping keywords', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = [
    '10 F=1',
    '20 X=1',
    '25 D=1',
    '30 PRINT "F" IF 0<FOR0%',
    '40 PRINT "X" IF 0<XOR0%',
    '50 PRINT "XOR" IF 0%XOR1%',
    '60 PRINT "X" UNLESS 1<XOR0%',
    '70 A=2 IF 0<FOR0%:PRINT A',
    '80 PRINT "D" IF 0<DIMP1%',
    '90 END',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(output).toEqual(['F\n', 'X\n', 'XOR\n', 'X\n', ' 2 \n', 'D\n']);
});

test.each(['AND', 'OR', 'XOR', 'IMP', 'EQV'])(
  'bare RND can immediately precede %s in a selected condition',
  (operator) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, {dialect});
    const source = [
      `10 IF 0<RND${operator}2% THEN PRINT "TRUE" ELSE PRINT "FALSE"`,
      '20 PRINT RND*32768',
      '30 END',
    ].join('\n');
    expect(basic.run(source).status).toBe('halted');
    expect(output).toEqual(['TRUE\n', ' 25619 \n']);
  },
);

test.each([
  {
    name: 'PRINT',
    source: '10 PRINT RNDFORI=1TO2\r\n20 PRINT RND*32768\r\n30 END\r\n',
    expected: ' .771027 \n .78183 \n 24633 \n',
  },
  {
    name: 'assignment',
    source: '10 A=RNDFORI=1TO2\r\n20 PRINT A;I;RND*32768\r\n30 END\r\n',
    expected: ' .78183  2  24633 \n',
  },
])('compact RND before a lone FOR matches both V4A $name runs', ({source, expected}) => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(basic.run(source).status).toBe('halted');
  expect(basic.run().status).toBe('halted');
  expect(output.join('')).toBe(expected.repeat(2));
});

test.each([
  ['10 PRINT RNDOR2%', 10],
  ['10 IF 1% THEN PRINT RNDOR2%', 21],
  ['10 IF 0<RNDNOT2% THEN 20', 9],
  ['10 IF 0<RNDTHEN 20', 9],
  ['10 IF -1<RNDFORI=1TO2', 10],
  ['10 PRINT I IF -1<RND%FORI=1TO2', 18],
  ['10 PRINT I IF -1<RND$FORI=1TO2', 18],
  ['10 PRINT I IF -1<RND2FORI=1TO2', 18],
])('preserves the RND name boundary in %s', (source, column) => {
  expect(() => parseLine(source, {dialect})).toThrow(
    `Line 10, column ${column}: Expected a short historical name or documented word`,
  );
});

test('missing IF transfers retain the non-selected comparison diagnostic', () => {
  const source = '10 IF A=B';
  for (const other of ['native', 'altair-8k-4.0', 'edusystem-30', 'edusystem-30-mark'] as const)
    expect(() => parseLine(source, {dialect: other})).toThrow(
      'Line 10, column 10: Expected THEN or GOTO after the comparison',
    );
  expect(() => parseLine(source, {dialect})).toThrow(
    'Line 10, column 10: Expected THEN or GOTO after the condition',
  );
});

test('compact ERR OR works in each selected conditional position alongside ON ERROR', () => {
  const sources = [
    '10 ONERRORGOTO100',
    '20 IFERROR1% THEN PRINT "IF"',
    '30 IF ERROR1% THEN PRINT "SPACED"',
    '40 PRINT "PRINT IF" IF ERROR1%',
    '50 PRINT "PRINT UNLESS" UNLESS ERROR0%',
    '60 A=1 IF ERROR1%',
    '70 PRINT A',
    '80 END',
    '100 PRINT "HANDLER"',
  ];
  expect(parseLine(sources[0], {dialect})?.statement.type).toBe('OnErrorStatement');
  const line = parseLine(sources[1], {dialect});
  expect(line?.statement).toMatchObject({
    condition: {
      expression: {
        operator: 'OR',
        operatorLocation: {start: {column: 9}, end: {column: 11}},
        left: {name: 'ERR'},
        right: {raw: '1%'},
      },
    },
  });
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  expect(basic.run(sources.join('\n')).status).toBe('halted');
  expect(output.join('')).toBe('IF\nSPACED\nPRINT IF\nPRINT UNLESS\n 1 \n');
});

test.each(['NOT NOT 1%', '1% AND NOT NOT 0%'])(
  'rejects adjacent unparenthesized NOT operators in %s',
  (condition) => {
    const row = `10 IF ${condition} THEN 20`;
    const message = `Line 10, column ${row.indexOf('NOT NOT') + 5}: Expected an expression`;
    expect(() => parseLine(row, {dialect})).toThrow(message);
    expect(() => parseProgram(row + '\n20 END', {dialect})).toThrow(message);
  },
);

test.each(['SQR((2% AND 3%))>0', 'A((2% AND 3%))=1', 'SQR((2%=3%))>0', 'A((2%=3%))=1'])(
  'rejects conditions inside grouped ordinary arguments and indices in %s',
  (condition) => {
    const row = `10 IF ${condition} THEN 20`;
    expect(() => parseLine(row, {dialect})).toThrow('Expected closing )');
    expect(() => parseProgram(row + '\n20 END', {dialect})).toThrow('Expected closing )');
  },
);

test('grouped ordinary arguments and indices preserve word mode and the outer condition', () => {
  const row = '30 IF SQR((1%+3))=2 AND A((1+1))=1 AND (2+1) THEN PRINT "GROUPS"';
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = [
    '10 DIM A(3)',
    '20 A(2)=1',
    row,
    '40 IF 1% AND NOT 0% THEN PRINT "AFTER AND"',
    '50 IF NOT (NOT 1%) THEN PRINT "NESTED"',
  ].join('\n');
  expect(parseLine(row, {dialect})?.statement.type).toBe('InlineIfStatement');
  expect(basic.run(parseProgram(source, {dialect})).status).toBe('halted');
  expect(output).toEqual(['GROUPS\n', 'AFTER AND\n', 'NESTED\n']);
});

test('logical and grouped conditions evaluate signed-word power', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = [
    '10 IF 2%**3 AND (1%+7) THEN PRINT "POWER"',
    '20 IF (2%**3 > 0) THEN PRINT "GROUPED"',
    '30 IF (((1=1) AND 1%)**2% > 0) THEN PRINT "WORD OPERAND"',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(output).toEqual(['POWER\n', 'GROUPED\n', 'WORD OPERAND\n']);
});

test.each(['2%**3. > 0', '(2%**3. > 0)', '2%**3. > 0 AND 1%', '2%**3. OR 1%'])(
  'rejects a floating power operand before effects in %s',
  (condition) => {
    const output: string[] = [];
    const basic = new Basic({write: (text) => output.push(text)}, {dialect});
    const prefix = '10 PRINT "EARLY"\n';
    const row = `20 IF ${condition} THEN PRINT "LATE"`;
    const operator = row.indexOf('**');
    expect(() => basic.run(prefix + row)).toThrow(BasicSyntaxError);
    expect(basic.state.diagnostic).toEqual({
      code: 'UNSUPPORTED_OPERATOR',
      message: 'Selected MA2 power requires two signed-word operands',
      label: 20,
      line: 2,
      column: operator + 1,
      offset: prefix.length + operator,
    });
    expect(output).toEqual([]);
  },
);

test('mixed operand kinds in a nested relation fail before effects at the relation', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const row = '20 IF ("A"=1) AND 1% THEN PRINT "LATE"';
  expect(() => basic.run('10 PRINT "EARLY"\n' + row)).toThrow(BasicSyntaxError);
  expect(basic.state.diagnostic).toMatchObject({
    code: 'UNSUPPORTED_MA2_STRING',
    label: 20,
    column: row.indexOf('=') + 1,
  });
  expect(output).toEqual([]);
});

test('the first fault wins when both operands of a selected logical condition can fail', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect});
  const source = [
    '10 DIM A(1):ON ERROR GOTO 100',
    '20 IF SQR(-1)>0 AND A(9)=0 THEN PRINT "BODY"',
    '30 IF A(9)=0 OR SQR(-1)>0 THEN PRINT "BODY"',
    '40 END',
    '100 PRINT ERR;ERL',
    '110 IF ERL=20 THEN 130',
    '120 RESUME 40',
    '130 RESUME 30',
  ].join('\n');
  expect(basic.run(source).status).toBe('halted');
  expect(output).toEqual([' 54  20 \n', ' 55  30 \n']);
});

test('native validation rejects a supplied logical wrapper at its condition location', () => {
  const native = parseProgram('5 PRINT "EARLY"\n10 IF 1=1 THEN 20\n20 END');
  const selected = parseProgram('5 END\n10 IF A% THEN 20\n20 END', {dialect});
  const {statement} = native.lines[1];
  const {statement: imported} = selected.lines[1];
  if (statement.type !== 'IfStatement' || imported.type !== 'IfStatement')
    throw Error('Expected IF statements');
  const lines = [
    native.lines[0],
    {...native.lines[1], statement: {...statement, condition: imported.condition}},
    native.lines[2],
  ];
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)});
  const message =
    'Line 10, column 7: Signed-word conditions require the selected BASIC-PLUS profile';
  expect(() => requireComparison(imported.condition)).toThrow(message);
  expect(() => validateProgram(lines)).toThrow(message);
  expect(() => basic.run({...native, lines})).toThrow(message);
  expect(output).toEqual([]);
});

test.each([
  ['(RND < A) AND B < C', 'AND'],
  ['NOT RND < A', 'NOT'],
  ['(RND < A)', '<'],
])(
  'foreign operand %s fails before native program and evaluator effects',
  async (predicate, operator) => {
    const source = `5 END\n10 IF ${predicate} THEN 20\n20 END`;
    const selected = parseProgram(source, {dialect});
    const {statement: imported} = selected.lines[1];
    if (imported.type !== 'IfStatement' || imported.condition.type !== 'Ma2Condition')
      throw Error('Expected a selected condition');
    const {expression} = imported.condition;
    const offset = source.indexOf(operator, source.indexOf(' IF '));
    const column = offset - source.indexOf('\n');
    const message = 'Signed-word conditions require the selected BASIC-PLUS profile';
    const expected = {code: 'UNSUPPORTED_EXPRESSION', message, label: 10, line: 2, column, offset};
    const displayed = `Line 10, column ${column}: ${message}`;

    const native = parseProgram('5 PRINT "EARLY"\n10 IF RND()=1 THEN 20\n20 END');
    const {statement} = native.lines[1];
    if (statement.type !== 'IfStatement' || statement.condition.type !== 'Comparison')
      throw Error('Expected a native comparison');
    const {condition} = statement;
    const lines = [
      native.lines[0],
      {...native.lines[1], statement: {...statement, condition: {...condition, left: expression}}},
      native.lines[2],
    ];
    const output: string[] = [];
    let randomCalls = 0;
    const random = () => {
      randomCalls++;
      return 0.5;
    };
    const basic = new Basic({write: (value) => output.push(value), random});
    const supplied = {...native, lines};
    expect(() => validateProgram(lines)).toThrow(
      new BasicSyntaxError(expected.code, message, expected, 10),
    );
    expect(() => basic.run(supplied)).toThrow(BasicSyntaxError);
    expect(basic.state.diagnostic).toEqual(expected);
    const failure = await basic.runAsync(supplied).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(BasicSyntaxError);
    expect(failure).toMatchObject({message: displayed, diagnostic: expected});
    expect(basic.state.diagnostic).toEqual(expected);
    expect(output).toEqual([]);

    const evaluator = new Evaluator({random});
    expect(() => evaluator.evaluate(expression)).toThrow(
      new BasicRuntimeError(expected.code, message, expected, 10),
    );
    expect(() => evaluator.compare({...condition, right: expression})).toThrow(displayed);
    const {statement: dimension} = parseLine('10 DIM Z(2,2)')!;
    if (dimension.type !== 'DimStatement') throw Error('Expected an array declaration');
    evaluator.reset(dimension.declarations);
    expect(() =>
      evaluator.assign(
        {
          type: 'ArrayReference',
          name: 'Z',
          nameLocation: condition.location,
          location: condition.location,
          indices: [condition.left, expression],
        },
        1,
      ),
    ).toThrow(displayed);
    expect(randomCalls).toBe(0);
  },
);

test.each([
  {name: 'missing operator location', withNodeLocation: true},
  {
    name: 'incomplete operator location',
    withNodeLocation: true,
    metadata: {operatorLocation: {start: {line: 2}}},
  },
  {name: 'missing operator and node locations', withNodeLocation: false},
])(
  'native preflight rejects a supplied AND with $name before effects',
  async ({withNodeLocation, metadata}) => {
    const native = parseProgram('5 PRINT RND()\n10 IF RND()=1 THEN 20\n20 END');
    const {statement} = native.lines[1];
    if (statement.type !== 'IfStatement' || statement.condition.type !== 'Comparison')
      throw Error('Expected a native comparison');
    const {condition} = statement;
    const expression = {
      type: 'BinaryExpression',
      operator: 'AND',
      left: condition.left,
      right: condition.right,
      ...metadata,
      ...(withNodeLocation ? {location: condition.location} : {}),
    } as Expression;
    const lines = [
      native.lines[0],
      {...native.lines[1], statement: {...statement, condition: {...condition, right: expression}}},
      native.lines[2],
    ];
    const {label, start} = condition.location;
    const code = 'UNSUPPORTED_EXPRESSION';
    const message = 'Signed-word conditions require the selected BASIC-PLUS profile';
    const missingLocation = new TypeError(message + ' (missing source location)');
    const syntaxError = withNodeLocation
      ? new BasicSyntaxError(code, message, start, label)
      : missingLocation;
    const runtimeError = withNodeLocation
      ? new BasicRuntimeError(code, message, start, label)
      : missingLocation;
    const output: string[] = [];
    let randomCalls = 0;
    const random = () => {
      randomCalls++;
      return 0.5;
    };
    const basic = new Basic({write: (value) => output.push(value), random});
    const supplied = {...native, lines};
    expect(() => validateProgram(lines)).toThrow(syntaxError);
    expect(() => basic.run(supplied)).toThrow(syntaxError);
    const failure = await basic.runAsync(supplied).catch((error: unknown) => error);
    expect(failure).toBeInstanceOf(withNodeLocation ? BasicSyntaxError : TypeError);
    expect(failure).toMatchObject({message: syntaxError.message});
    expect(basic.state.diagnostic).toEqual(
      syntaxError instanceof BasicSyntaxError ? syntaxError.diagnostic : null,
    );

    const evaluator = new Evaluator({random});
    expect(() => evaluator.evaluate(expression)).toThrow(runtimeError);
    expect(() => evaluator.compare({...condition, right: expression})).toThrow(runtimeError);
    expect(output).toEqual([]);
    expect(randomCalls).toBe(0);
  },
);

test('foreign conditions share the iterative, cycle-safe literal preflight', () => {
  const source = '10 IF RND < A AND 1% THEN 20\n20 END';
  const {statement} = parseProgram(source, {dialect}).lines[0];
  if (
    statement.type !== 'IfStatement' ||
    statement.condition.type !== 'Ma2Condition' ||
    statement.condition.expression.type !== 'BinaryExpression'
  )
    throw Error('Expected a selected logical operator');
  const {expression} = statement.condition;
  const loop: {child?: unknown} = {};
  let deep: unknown = [loop, expression.left, expression.left];
  loop.child = deep;
  for (let i = 0; i < 10000; i++) deep = {child: deep};
  expect(findForeignMa2Syntax(deep)).toMatchObject({
    code: 'UNSUPPORTED_EXPRESSION',
    location: {start: {column: source.indexOf('<') + 1}},
  });
  expect(findForeignMa2Syntax([deep, statement.condition])).toMatchObject({
    code: 'UNSUPPORTED_NUMERIC_LITERAL',
    location: {start: {column: source.indexOf('1%') + 1}},
  });
});

test('the internal conditional evaluator locates unsupported comparison values', () => {
  const numeric = parseLine('10 IF (RND=1) THEN 10', {dialect})!.statement;
  if (numeric.type !== 'IfStatement' || numeric.condition.type !== 'Ma2Condition')
    throw Error('Expected a grouped MA2 comparison');
  const numericState = createBasicPlusMa2ArraySession([], {
    wordScalars: true,
    nextRandom: () => ({kind: 'ma2', words: [32768, 0]}),
  });
  numericState.validateCondition(numeric.condition);
  expect(numericState.evaluateCondition(numeric.condition)).toMatchObject({
    kind: 'unsupported',
    operand: 'left',
    reason: 'signed-zero',
    location: {label: 10, start: {column: 11}},
  });

  const string = parseLine('20 IF (A$="A") THEN 20', {dialect})!.statement;
  if (string.type !== 'IfStatement' || string.condition.type !== 'Ma2Condition')
    throw Error('Expected a grouped MA2 comparison');
  const stringState = createBasicPlusMa2ArraySession([], {
    wordScalars: true,
    strings: {validateOperand: () => {}, readScalar: () => '\u0100'},
  });
  const {condition} = string;
  stringState.validateCondition(condition);
  expect(() => stringState.evaluateCondition(condition)).toThrow(
    'Line 20, column 10: character-domain',
  );
});
