import assert from 'node:assert/strict';
import {readFileSync, writeFileSync} from 'node:fs';
import {join} from 'node:path';
import {runProcess} from '../subprocess.ts';
import {warSource, warTerminalTranscript, warTurns} from '../war-acceptance.ts';
import {warOptions} from '../war-example.ts';

export function checkWarCli(executable: string, directory: string): void {
  const file = join(directory, 'war.basic.json');
  const saved = join(directory, 'war-copy.basic.json');
  const reloaded = join(directory, 'war-reloaded.basic.json');
  const preload = join(directory, 'war-clock.ts');
  const document = {format: 'basic-program', version: 1, ...warOptions, source: warSource};
  writeFileSync(file, JSON.stringify(document));
  writeFileSync(preload, 'Math.random = () => 0;\n');
  const args = ['--preload', preload, executable];
  const input = warTurns.map(({answer}) => answer).join('\n') + '\n';

  const direct = runProcess({cwd: directory, args: [...args, file], input});
  assert.equal(direct.stderr, '');
  assert.equal(direct.stdout, warTerminalTranscript);

  const editorCommands = [
    `LOAD "${file}"`,
    `SAVE "${saved}"`,
    'NEW',
    `LOAD "${saved}"`,
    `SAVE "${reloaded}"`,
  ].join('\n');
  const editor = runProcess({
    cwd: directory,
    args,
    input: `${editorCommands}\nRUN\n${input}RUN\n${input}EXIT\n`,
  });
  assert.equal(editor.stderr, '');
  assert.ok(
    editor.stdout.includes(`>>> ${warTerminalTranscript}>>> ${warTerminalTranscript}>>>`),
    editor.stdout,
  );
  assert.deepEqual(JSON.parse(readFileSync(saved, 'utf8')), document);
  assert.deepEqual(JSON.parse(readFileSync(reloaded, 'utf8')), document);
}
