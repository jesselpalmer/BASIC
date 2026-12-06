import {listContinuation, listContinuationEnd} from '../src/parser/list_continuation.ts';

export interface EditRange {
  readonly start: number;
  readonly end: number;
}

export interface ListSourceView {
  readonly text: string;
  readonly endings: ReadonlyMap<number, string>;
}

/** A textarea needs one display newline for each physical source row. */
export function viewListSource(source: string): ListSourceView | null {
  if (!source.includes(listContinuation)) return null;
  const endings = new Map<number, string>();
  let text = '';
  let hasContinuation = false;
  let continuationEnd = 0;
  let start = 0;
  const breaks = /\r\n?|\n/g;
  for (let match = breaks.exec(source); match; match = breaks.exec(source)) {
    const index = match.index;
    let ending = match[0];
    if (ending === '\n' && source.startsWith(listContinuation, index)) {
      if (index >= continuationEnd) continuationEnd = listContinuationEnd(source, index);
      if (index < continuationEnd) {
        ending = listContinuation;
        breaks.lastIndex++;
        hasContinuation = true;
      }
    }
    text += source.slice(start, index);
    endings.set(text.length, ending);
    text += '\n';
    start = breaks.lastIndex;
  }
  return hasContinuation ? {text: text + source.slice(start), endings} : null;
}

function changedRange(previous: string, next: string, selection?: EditRange): EditRange {
  // Selection distinguishes otherwise identical newlines at the edited boundary.
  if (selection) {
    const newEnd = selection.end + next.length - previous.length;
    if (
      newEnd >= selection.start &&
      next.startsWith(previous.slice(0, selection.start)) &&
      next.endsWith(previous.slice(selection.end))
    )
      return selection;
  }

  let start = 0;
  while (start < previous.length && previous[start] === next[start]) start++;
  let end = previous.length;
  let nextEnd = next.length;
  while (end > start && nextEnd > start && previous[end - 1] === next[nextEnd - 1]) {
    end--;
    nextEnd--;
  }
  return {start, end};
}

export function restoreListSource(
  view: ListSourceView,
  next: string,
  selection?: EditRange,
): string {
  const {start, end} = changedRange(view.text, next, selection);
  const shift = next.length - view.text.length;
  let previousEnding: string | undefined;
  let previousIndex = -2;
  let source = '';
  let cursor = 0;

  for (const {index} of next.matchAll(/\n/g)) {
    const oldIndex = index < start ? index : index >= end + shift ? index - shift : -1;
    let ending = view.endings.get(oldIndex) ?? '\n';
    // Inserting a blank ordinary row after a continuation requires a full CRLF.
    if (ending === '\n' && previousEnding === listContinuation && index === previousIndex + 1)
      ending = '\r\n';
    source += next.slice(cursor, index) + ending;
    cursor = index + 1;
    previousIndex = index;
    previousEnding = ending;
  }
  return source + next.slice(cursor);
}

const historyEntryLimit = 64;
const historyTextBudget = 1_048_576;

/** Matches native undo groups to prior visible states while retaining their raw endings. */
export class ListSourceHistory {
  readonly #entries: {text: string; source: string}[];
  #current = 0;

  constructor(text: string, source: string) {
    this.#entries = [{text, source}];
  }

  restore(text: string, inputType: string): string | undefined {
    if (inputType !== 'historyUndo' && inputType !== 'historyRedo') return undefined;
    const direction = inputType === 'historyUndo' ? -1 : 1;
    for (
      let index = this.#current + direction;
      index >= 0 && index < this.#entries.length;
      index += direction
    ) {
      const entry = this.#entries[index];
      if (entry.text === text) {
        this.#current = index;
        return entry.source;
      }
    }
    return undefined;
  }

  record(text: string, source: string): void {
    const current = this.#entries[this.#current];
    if (current.text === text && current.source === source) return;
    this.#entries.splice(this.#current + 1);
    this.#entries.push({text, source});
    let units = this.#entries.reduce(
      (sum, entry) => sum + entry.text.length + entry.source.length,
      0,
    );
    // Retain at least the previous state even for a single oversized document.
    while (
      this.#entries.length > historyEntryLimit ||
      (units > historyTextBudget && this.#entries.length > 2)
    ) {
      const entry = this.#entries.shift()!;
      units -= entry.text.length + entry.source.length;
    }
    this.#current = this.#entries.length - 1;
  }
}
