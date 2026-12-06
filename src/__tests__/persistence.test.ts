import {it} from 'bun:test';
import {resolve} from 'node:path';
import {
  checkClassicCliSession,
  checkPersistenceSessions,
  classicCliChecks,
} from '../../scripts/package/check-persistence.ts';

const executable = resolve(import.meta.dirname, '../../bin/basic');

for (const [example, check] of classicCliChecks) {
  it(
    `runs ${example} through the real CLI`,
    () => checkClassicCliSession(executable, check),
    20000,
  );
}

it('preserves programs and files across real editor sessions and failures', async () => {
  await checkPersistenceSessions(executable);
}, 20000);
