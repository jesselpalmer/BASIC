import {describe, expect, it} from 'bun:test';
import {cpSync, mkdtempSync, readFileSync, rmSync, symlinkSync, writeFileSync} from 'node:fs';
import {tmpdir} from 'node:os';
import {join} from 'node:path';
import {validateClassicLedger} from './classic-ledger.ts';

type ObjectValue = Record<string, unknown>;
type Ledger = ObjectValue & {entries: ObjectValue[]};

const sourceRoot = join(import.meta.dirname, '..');

function object(value: unknown): ObjectValue {
  if (value === null || typeof value !== 'object' || Array.isArray(value))
    throw new Error('bad fixture');
  return value as ObjectValue;
}

function ledgerFixture(check: (root: string) => void): void {
  const root = mkdtempSync(join(tmpdir(), 'basic-ledger-'));
  const files = new Set([
    'docs/classic-games-ledger.json',
    'docs/classic-games-inventory.md',
    'docs/classic-source-review.md',
    'scripts/package/fixtures/arrays/board.bas',
    'scripts/package/fixtures/classic/1check-corrected.bas',
    'scripts/package/fixtures/classic/1check-raw.bas',
  ]);
  try {
    for (const {reviewRecord} of readLedger(sourceRoot).entries) {
      if (typeof reviewRecord !== 'string') continue;
      const path = reviewRecord.split('#', 1)[0];
      files.add(path.includes('/') ? path : `docs/${path}`);
    }
    for (const path of files) cpSync(join(sourceRoot, path), join(root, path), {recursive: true});
    validateClassicLedger(root);
    check(root);
  } finally {
    rmSync(root, {recursive: true, force: true});
  }
}

function readLedger(root: string): Ledger {
  return JSON.parse(readFileSync(join(root, 'docs/classic-games-ledger.json'), 'utf8')) as Ledger;
}

function writeLedger(root: string, ledger: Ledger): void {
  writeFileSync(
    join(root, 'docs/classic-games-ledger.json'),
    JSON.stringify(ledger, null, 2) + '\n',
  );
}

function rejectsMutation(
  name: string,
  mutate: (root: string, ledger: Ledger) => void,
  message?: string,
): void {
  it(name, () => {
    ledgerFixture((root) => {
      const ledger = readLedger(root);
      mutate(root, ledger);
      writeLedger(root, ledger);
      expect(() => validateClassicLedger(root)).toThrow(message);
    });
  });
}

function firstEntry(ledger: Ledger): ObjectValue {
  const entry = ledger.entries[0];
  if (!entry) throw new Error('missing fixture entry');
  return entry;
}

function evidence(
  entry: ObjectValue,
  key: 'behaviorEvidence' | 'nativeFeatureEvidence',
): ObjectValue {
  return object(entry[key]);
}

describe('classic-game ledger validation', () => {
  it('validates the pinned ledger and returns deterministic status counts', () => {
    expect(validateClassicLedger(sourceRoot)).toEqual({
      entries: 108,
      sourceStatuses: {'reviewed-difference': 97, unresolved: 11},
      dialectStatuses: {unverified: 66, 'printed-system-identified': 42},
      behaviorStatuses: {'partial-native-path': 2, 'not-run': 106},
      fixtureFiles: 3,
    });
  });

  describe('rejects schema and inventory drift', () => {
    rejectsMutation(
      'unsupported schema version',
      (_root, ledger) => void (ledger.schemaVersion = 2),
    );
    rejectsMutation(
      'unexpected top-level property',
      (_root, ledger) => void (ledger.unexpected = true),
    );
    rejectsMutation(
      'different upstream repository',
      (_root, ledger) => void (object(ledger.upstream).repository = 'other/repo'),
    );
    rejectsMutation(
      'different upstream revision',
      (_root, ledger) => void (object(ledger.upstream).commit = '0'.repeat(40)),
    );
    rejectsMutation(
      'unexpected upstream property',
      (_root, ledger) => void (object(ledger.upstream).extra = true),
    );
    rejectsMutation(
      'different native baseline revision',
      (_root, ledger) => void (ledger.nativeBaselineCommit = '1'.repeat(40)),
    );
    rejectsMutation(
      'incorrect inventory count',
      (_root, ledger) => void (ledger.inventoryCount = 107),
    );
    rejectsMutation(
      'changed search-index notice',
      (_root, ledger) => void (ledger.searchIndexNotice = 'looks complete'),
    );
    rejectsMutation(
      'omitted missing-book listing',
      (_root, ledger) => void (ledger.missingBookListings = ['BUNNY']),
    );
    rejectsMutation(
      'duplicate missing-book listing',
      (_root, ledger) => void (ledger.missingBookListings = ['BUNNY', 'BUNNY']),
    );
    rejectsMutation('omitted inventory entry', (_root, ledger) => void ledger.entries.pop());
    rejectsMutation(
      'changed parsed-source count',
      (root) =>
        void writeFileSync(
          join(root, 'docs/classic-games-inventory.md'),
          readFileSync(join(root, 'docs/classic-games-inventory.md'), 'utf8').replace(
            '**zero parsed**',
            '**one parsed**',
          ),
        ),
    );
    rejectsMutation(
      'changed inventory revision',
      (root) =>
        void writeFileSync(
          join(root, 'docs/classic-games-inventory.md'),
          readFileSync(join(root, 'docs/classic-games-inventory.md'), 'utf8').replace(
            '87b6ea841f5e',
            '07b6ea841f5e',
          ),
        ),
    );
  });

  describe('rejects duplicate, unsorted and unsafe source identities', () => {
    rejectsMutation(
      'duplicate inventory entry',
      (_root, ledger) => void (ledger.entries[1] = {...firstEntry(ledger)}),
    );
    rejectsMutation(
      'unsorted inventory entries',
      (_root, ledger) => void ledger.entries.splice(0, 2, ledger.entries[1], firstEntry(ledger)),
    );
    rejectsMutation(
      'source path outside the inventory',
      (_root, ledger) => void (firstEntry(ledger).file = '../1check.bas'),
    );
    rejectsMutation(
      'uppercase source filename',
      (_root, ledger) => void (firstEntry(ledger).file = '1CHECK.bas'),
    );
    rejectsMutation(
      'malformed source digest',
      (_root, ledger) => void (firstEntry(ledger).sha256 = 'ABC'),
    );
    rejectsMutation(
      'duplicate source digest',
      (_root, ledger) => void (ledger.entries[1].sha256 = firstEntry(ledger).sha256),
    );
    rejectsMutation('zero source bytes', (_root, ledger) => void (firstEntry(ledger).bytes = 0));
    rejectsMutation(
      'zero physical lines',
      (_root, ledger) => void (firstEntry(ledger).physicalLines = 0),
    );
    rejectsMutation(
      'unsupported source role',
      (_root, ledger) => void (firstEntry(ledger).role = 'ignored'),
    );
    rejectsMutation(
      'unexpected entry property',
      (_root, ledger) => void (firstEntry(ledger).extra = true),
    );
  });

  describe('rejects unsupported statuses and pass claims without evidence', () => {
    rejectsMutation(
      'unsupported source status',
      (_root, ledger) => void (firstEntry(ledger).sourceStatus = 'valid'),
    );
    rejectsMutation(
      'unsupported dialect status',
      (_root, ledger) => void (firstEntry(ledger).dialectStatus = 'certified'),
    );
    rejectsMutation(
      'unsupported behavior pass',
      (_root, ledger) => void (firstEntry(ledger).behaviorStatus = 'pass'),
    );
    rejectsMutation(
      'unsupported verified-dialect property',
      (_root, ledger) => void (firstEntry(ledger).verifiedDialect = 'basic-plus'),
    );
    rejectsMutation(
      'missing source review',
      (_root, ledger) => void delete firstEntry(ledger).reviewRecord,
    );
    rejectsMutation(
      'missing behavior evidence',
      (_root, ledger) => void delete firstEntry(ledger).behaviorEvidence,
    );
    rejectsMutation(
      'behavior evidence with a not-run status',
      (_root, ledger) =>
        void (ledger.entries[2].behaviorEvidence = evidence(
          firstEntry(ledger),
          'behaviorEvidence',
        )),
    );
    rejectsMutation(
      'incomplete blockers',
      (_root, ledger) => void (firstEntry(ledger).blockers = ['source-certification']),
    );
    rejectsMutation(
      'duplicate blockers',
      (_root, ledger) =>
        void (firstEntry(ledger).blockers = [
          'source-certification',
          'source-certification',
          'dialect-certification',
          'required-features',
          'behavioral-acceptance',
        ]),
    );
    rejectsMutation(
      'missing printed system',
      (_root, ledger) => void delete ledger.entries[1].printedSystem,
    );
    rejectsMutation(
      'printed system with an unverified dialect',
      (_root, ledger) => void (ledger.entries[2].printedSystem = 'imaginary'),
    );
  });

  describe('rejects missing, escaping and inconsistent evidence', () => {
    rejectsMutation(
      'missing source review anchor',
      (_root, ledger) =>
        void (firstEntry(ledger).reviewRecord = 'classic-source-review.md#missing'),
    );
    rejectsMutation(
      'source review outside the repository',
      (_root, ledger) => void (firstEntry(ledger).reviewRecord = '../outside.md#x'),
    );
    rejectsMutation(
      'missing oracle anchor',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').oracle =
          'classic-source-review.md#missing'),
    );
    rejectsMutation(
      'raw fixture outside the repository',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').rawFixture = '../raw.bas'),
    );
    rejectsMutation(
      'missing corrected fixture',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').correctedFixture = 'missing.bas'),
    );
    rejectsMutation(
      'incorrect corrected fixture digest',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').correctedSha256 = '0'.repeat(64)),
    );
    rejectsMutation(
      'missing raw result',
      (_root, ledger) => void delete evidence(firstEntry(ledger), 'behaviorEvidence').rawResult,
    );
    rejectsMutation(
      'native feature evidence using the raw behavior fixture',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').fixture = evidence(
          firstEntry(ledger),
          'behaviorEvidence',
        ).rawFixture),
    );
    rejectsMutation(
      'missing native feature surfaces',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').surfaces = ['direct-library']),
    );
    rejectsMutation(
      'unknown native feature surface',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').surfaces = [
          'direct-library',
          'installed-esm',
          'installed-commonjs',
          'installed-cli',
          'not-real',
        ]),
    );
    rejectsMutation(
      'duplicate native feature surface',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').surfaces = [
          'direct-library',
          'direct-library',
          'installed-commonjs',
          'installed-cli',
          'browser-static',
        ]),
    );
    rejectsMutation(
      'missing native feature blockers',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').remainingBlockers = []),
    );
    rejectsMutation(
      'changed native feature fixture',
      (root) =>
        void writeFileSync(
          join(root, 'scripts/package/fixtures/arrays/board.bas'),
          readFileSync(join(root, 'scripts/package/fixtures/arrays/board.bas'), 'utf8') +
            '10 END\n',
        ),
    );
    rejectsMutation(
      'native feature fixture is a symbolic link',
      (root) => {
        const directory = join(root, 'scripts/package/fixtures/arrays');
        const path = join(directory, 'board.bas');
        cpSync(path, join(directory, 'board-target.bas'));
        rmSync(path);
        symlinkSync('board-target.bas', path);
      },
      'traverses a symbolic link',
    );
    rejectsMutation(
      'correction leaves the original bytes intact',
      (root, ledger) => {
        const directory = join(root, 'scripts/package/fixtures/classic');
        cpSync(join(directory, '1check-raw.bas'), join(directory, '1check-corrected.bas'));
        const entry = firstEntry(ledger);
        evidence(entry, 'behaviorEvidence').correctedSha256 = entry.sha256;
      },
      'correction must change exactly one byte',
    );
  });

  describe('rejects malformed diagnostics, features and printed evidence', () => {
    const diagnostic = (ledger: Ledger) => object(firstEntry(ledger).firstNativeDiagnostic);
    const features = (ledger: Ledger) => object(firstEntry(ledger).observedFeatureLabels);
    const book = (ledger: Ledger) => object(firstEntry(ledger).bookReference);
    rejectsMutation(
      'unsupported diagnostic code',
      (_root, ledger) => void (diagnostic(ledger).code = 'bad-code'),
    );
    rejectsMutation(
      'diagnostic line outside the source',
      (_root, ledger) => void (diagnostic(ledger).line = 999),
    );
    rejectsMutation(
      'zero diagnostic column',
      (_root, ledger) => void (diagnostic(ledger).column = 0),
    );
    rejectsMutation(
      'negative diagnostic offset',
      (_root, ledger) => void (diagnostic(ledger).offset = -1),
    );
    rejectsMutation(
      'unexpected diagnostic property',
      (_root, ledger) => void (diagnostic(ledger).extra = true),
    );
    rejectsMutation(
      'malformed feature name',
      (_root, ledger) => void (features(ledger)['Bad Label'] = [1]),
    );
    rejectsMutation(
      'duplicate feature lines',
      (_root, ledger) => void (features(ledger).arrays = [68, 68]),
    );
    rejectsMutation('empty feature lines', (_root, ledger) => void (features(ledger).arrays = []));
    rejectsMutation(
      'feature line outside the source',
      (_root, ledger) => void (features(ledger).arrays = [100_000]),
    );
    rejectsMutation(
      'zero book reference page',
      (_root, ledger) => void (book(ledger).referencePage = 0),
    );
    rejectsMutation(
      'non-string dialect hint',
      (_root, ledger) => void (book(ledger).dialectHint = 1),
    );
    rejectsMutation(
      'unsupported book evidence',
      (_root, ledger) => void (book(ledger).evidence = 'certified'),
    );
    rejectsMutation(
      'unexpected book reference property',
      (_root, ledger) => void (book(ledger).extra = true),
    );
    rejectsMutation(
      'changed review disclaimer',
      (root) =>
        void writeFileSync(
          join(root, 'docs/classic-source-review.md'),
          readFileSync(join(root, 'docs/classic-source-review.md'), 'utf8').replace(
            'No file has a complete historical compatibility pass.',
            'Everything passes.',
          ),
        ),
    );
  });

  describe('requires a reviewed companion and verified page for printed companion evidence', () => {
    const mutations: Array<[string, (entry: ObjectValue) => void]> = [
      ['companion is a listing', (entry) => void (entry.role = 'listing')],
      ['companion is unresolved', (entry) => void (entry.sourceStatus = 'unresolved')],
      [
        'companion page is unverified',
        (entry) => void delete object(entry.bookReference).listingPageVerified,
      ],
    ];
    for (const [name, mutate] of mutations) {
      rejectsMutation(
        name,
        (_root, ledger) => {
          const companion = object(ledger.entries.find(({file}) => file === 'mnopfl.bas'));
          mutate(companion);
        },
        'evidence must preserve the provisional attribution disclaimer',
      );
    }
  });

  describe('rejects unsupported or inconsistent native feature evidence', () => {
    rejectsMutation(
      'unsupported native feature evidence kind',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').kind = 'historical-pass'),
    );
    rejectsMutation(
      'empty native feature scope',
      (_root, ledger) => void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').scope = ''),
    );
    rejectsMutation(
      'missing native feature fixture',
      (_root, ledger) => void delete evidence(firstEntry(ledger), 'nativeFeatureEvidence').fixture,
    );
    rejectsMutation(
      'unexpected native feature property',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'nativeFeatureEvidence').unexpected = true),
    );
    rejectsMutation(
      'empty behavior scope',
      (_root, ledger) => void (evidence(firstEntry(ledger), 'behaviorEvidence').scope = ''),
    );
    rejectsMutation(
      'missing behavior blockers',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').remainingBlockers = []),
    );
    rejectsMutation(
      'malformed behavior oracle reference',
      (_root, ledger) =>
        void (evidence(firstEntry(ledger), 'behaviorEvidence').oracle = 'not-a-reference'),
    );
  });
});
