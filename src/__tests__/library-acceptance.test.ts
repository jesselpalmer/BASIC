import {describe, it} from 'bun:test';
import {resolve} from 'node:path';
import * as api from '../index.ts';
import {defineLibraryAcceptanceCases} from '../../scripts/library-acceptance.ts';

const examples = resolve(import.meta.dirname, '../../examples');

describe('public library acceptance', () => {
  for (const [name, run] of defineLibraryAcceptanceCases(api, examples)) it(name, run);
});
