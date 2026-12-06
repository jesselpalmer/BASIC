import {expect, test} from 'bun:test';
import {ListSourceHistory, restoreListSource, viewListSource} from './list_source.ts';

test('shows each physical LIST row once while keeping its exact ending', () => {
  const source = '10 REM café\r\n20 PRINT "ONE"\n\r: PRINT "TWO"\r\n30 END\n\r\n';
  const view = viewListSource(source)!;
  expect(view.text).toBe('10 REM café\n20 PRINT "ONE"\n: PRINT "TWO"\n30 END\n\n');
  expect(restoreListSource(view, view.text)).toBe(source);
  expect(restoreListSource(view, view.text + '40 REM MORE')).toBe(source + '40 REM MORE');
});

test('keeps normalized-only editing for source without a LIST continuation', () => {
  expect(viewListSource('10 END\n')).toBeNull();
  expect(viewListSource('10 END\n\r\n\r\n')).toBeNull();
  expect(viewListSource('10 END\r\n\r\n')).toBeNull();
});

test('preserves an ordinary and a marked break on opposite sides of an edit', () => {
  const view = viewListSource('10 REM A\r\n20 PRINT "B"\n\r: PRINT "C"\r\n30 END')!;
  const next = view.text.replace('"B"', '"D"');
  expect(restoreListSource(view, next)).toBe('10 REM A\r\n20 PRINT "D"\n\r: PRINT "C"\r\n30 END');
  expect(restoreListSource(view, '40 END', {start: 0, end: view.text.length})).toBe('40 END');
});

test('selection distinguishes removal of either of two visually identical line breaks', () => {
  const view = viewListSource('10 REM EMPTY\n\r\r\n20 END')!;
  const start = view.text.indexOf('\n');
  const next = '10 REM EMPTY\n20 END';
  expect(restoreListSource(view, next, {start, end: start + 1})).toBe('10 REM EMPTY\r\n20 END');
  expect(restoreListSource(view, next, {start: start + 1, end: start + 2})).toBe(
    '10 REM EMPTY\n\r20 END',
  );
});

test('inserting an ordinary break next to a continuation preserves the marked row', () => {
  const view = viewListSource('10 REM EMPTY\n\r\n\rNEXT\r\n20 END')!;
  const start = view.text.indexOf('NEXT');
  const next = view.text.slice(0, start) + '\n' + view.text.slice(start);
  expect(restoreListSource(view, next, {start, end: start})).toBe(
    '10 REM EMPTY\n\r\n\r\r\nNEXT\r\n20 END',
  );
});

test('fallback comparison handles selections that do not explain a browser edit', () => {
  const source = '10 REM OLD\r\n20 PRINT "B"\n\r: PRINT "C"\r\n30 END';
  const view = viewListSource(source)!;
  const next = view.text.replace('OLD', 'NEW');
  expect(restoreListSource(view, next, {start: view.text.length, end: view.text.length})).toBe(
    source.replace('OLD', 'NEW'),
  );
});

test('native history restores exact source across grouped edits and duplicate display text', () => {
  const source = '10 PRINT "ONE"\n\r: PRINT "TWO"\r\n20 END\r\n';
  const visible = viewListSource(source)!.text;
  const history = new ListSourceHistory(visible, source);
  const merged = visible.replace('\n:', ':');
  history.record(merged, source.replace('\n\r:', ':'));
  history.record(merged + '30 END', source.replace('\n\r:', ':') + '30 END');
  expect(history.restore(visible, 'historyUndo')).toBe(source);
  expect(history.restore(merged + '30 END', 'historyRedo')).toBe(
    source.replace('\n\r:', ':') + '30 END',
  );

  history.restore(visible, 'historyUndo');
  history.record(visible, visible);
  history.record(visible, visible);
  expect(history.restore(merged, 'historyRedo')).toBeUndefined();
  expect(history.restore(visible, 'historyUndo')).toBe(source);
  expect(history.restore(visible, 'historyRedo')).toBe(visible);
  expect(history.restore(visible, 'insertText')).toBeUndefined();
});

test('bounds the retained states by count and aggregate text size', () => {
  const short = new ListSourceHistory('0', '0\r\n');
  for (let i = 1; i <= 64; i++) short.record(String(i), `${i}\r\n`);
  expect(short.restore('0', 'historyUndo')).toBeUndefined();
  expect(short.restore('1', 'historyUndo')).toBe('1\r\n');

  const initial = 'A'.repeat(350_000);
  const previous = 'B'.repeat(350_000);
  const current = 'C'.repeat(350_000);
  const large = new ListSourceHistory(initial, initial + '\r\n');
  large.record(previous, previous + '\r\n');
  large.record(current, current + '\r\n');
  expect(large.restore(initial, 'historyUndo')).toBeUndefined();
  expect(large.restore(previous, 'historyUndo')).toBe(previous + '\r\n');
});
