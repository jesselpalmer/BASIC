import assert from 'node:assert/strict';
import {createHash} from 'node:crypto';
import {readFileSync} from 'node:fs';
import reference from '../docs/war-rsts-reference.json' with {type: 'json'};
import type * as PublicApi from '../src/index.ts';
import {prepareWarSource, warOptions} from './war-example.ts';

const readFixture = (file: string) =>
  readFileSync(new URL(`./package/fixtures/classic/${file}`, import.meta.url));
const reviewedSource = readFixture('war-mar75-text.bas');
export const warSource = prepareWarSource(reviewedSource.toString('utf8'));
export const warTurns = reference.turns;
export const warTerminalTranscript = reference.output;
export const warBrowserChunks = warTerminalTranscript.split('? ');
assert.equal(warBrowserChunks.length, warTurns.length + 1);

export async function runWarAcceptance(
  api: Pick<typeof PublicApi, 'Basic' | 'parseProgram'>,
): Promise<void> {
  assert.equal(
    createHash('sha256').update(readFixture('war.bas')).digest('hex'),
    reference.pinnedFixtureSha256,
  );
  assert.equal(
    createHash('sha256').update(reviewedSource).digest('hex'),
    reference.reviewedFixtureSha256,
  );
  assert.equal(
    warSource.replace(/^270 RANDOMIZE$/m, '270 RANDOM'),
    reviewedSource.toString('utf8'),
  );
  const program = api.parseProgram(warSource, warOptions);
  assert.equal(program.source, warSource);

  let output = '';
  let nextTurn = 0;
  let randomizations = 0;
  const basic = new api.Basic(
    {
      write: (text) => (output += text),
      random() {
        randomizations++;
        return 0;
      },
      readLine(prompt) {
        const turn = warTurns[nextTurn++];
        assert.ok(turn, output);
        assert.equal(prompt, turn.prompt);
        output += prompt + '? ';
        return Promise.resolve(turn.answer);
      },
    },
    warOptions,
  );
  for (const source of [program, undefined]) {
    output = '';
    nextTurn = 0;
    const result = await basic.runAsync(source, {instructionLimit: 15000});
    assert.equal(result.status, 'halted');
    assert.equal(result.currentLocation?.label, 700);
    assert.equal(nextTurn, warTurns.length);
    assert.equal(output, warTerminalTranscript);
  }
  assert.equal(randomizations, 2);
}
