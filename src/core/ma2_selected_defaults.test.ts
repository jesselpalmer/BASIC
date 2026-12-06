import {expect, test} from 'bun:test';
import Basic from './runtime.ts';
import {createBasicPlusMa2ArraySession} from './evaluator.ts';
import {createSelectedMa2Session, runSelectedMa2StateProgram} from './ma2_state_program.ts';

test('selected SGN matches archived output for numeric array cells', () => {
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect: 'basic-plus-v4a12-ma2'});
  expect(
    basic.run('10 DIM A(2)\n20 A(1)=-2.5:A(2)=4\n30 PRINT SGN(A(1));SGN(A(0));SGN(A(2))\n40 END')
      .status,
  ).toBe('halted');
  expect(output).toEqual(['-1  0  1 \n']);
});

test('selected SGN can follow or precede a string in adjacent PRINT items', () => {
  const source = '10 PRINT "X" SGN(-1)\n20 PRINT SGN(-1) "X"\n30 END';
  const output: string[] = [];
  const basic = new Basic({write: (text) => output.push(text)}, {dialect: 'basic-plus-v4a12-ma2'});

  expect(basic.run(source).status).toBe('halted');
  expect(output.join('')).toBe('X-1 \n-1 X\n');
});

test('selected source reads initially zero numeric scalars in expressions, branches and indexes', () => {
  // BASIC-PLUS Oct 1972 §§2.5.2 and 3.6.2 give numeric scalars zero defaults.
  const result = runSelectedMa2StateProgram(
    '10 DIM A(2)\n20 A(I)=B+1\n30 IF C=0 THEN 50\n40 A(0)=9\n50 END',
  );
  expect(result.arrays[0].values).toEqual([1, 0, 0]);
  expect(result.variables).toEqual([]);
  expect(result.status).toBe('halted');
  const printed = createSelectedMa2Session('10 PRINT B\n20 END').advance();
  expect(printed.output).toBe(' 0 \n');
});

test('selected zero defaults do not leak across assignments or fresh sessions', () => {
  const source = '10 A=B+1\n20 B=3\n30 A=A+B\n40 END';
  const first = runSelectedMa2StateProgram(source);
  const second = runSelectedMa2StateProgram(source);
  expect(first.variables).toEqual([
    {name: 'A', value: 4},
    {name: 'B', value: 3},
  ]);
  expect(second.variables).toEqual(first.variables);
  expect(runSelectedMa2StateProgram('10 END\n20 A=B+1').variables).toEqual([]);
});

test('native and MA2 conformance retain their existing unbound scalar policies', () => {
  expect(() => new Basic().run('10 PRINT B')).toThrow('Undefined variable B');
  const conformance = createBasicPlusMa2ArraySession();
  expect(() => conformance.evaluate('B')).toThrow('Unbound MA2 conformance scalar B');
  expect(() =>
    createBasicPlusMa2ArraySession([], {defaultNumericScalars: 'zero' as unknown as boolean}),
  ).toThrow('Expected a numeric scalar default policy');
});
