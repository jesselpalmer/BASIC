import type {ParsedLine, Program} from '../core/types.ts';
import {parseEditableLine} from '../parser/parser.ts';
import {tokenize} from '../parser/tokenizer.ts';
import {listContinuation} from '../parser/list_continuation.ts';
import {createSourceDocument} from '../core/source_document.ts';
import type {SourceDocument} from '../core/source_document.ts';
import {validateDialect} from '../core/dialect.ts';
import type {Dialect} from '../core/types.ts';

type StoredLine = {source: string; opensBlock?: boolean};

function storedLine({source, statement}: ParsedLine): StoredLine {
  const type = statement.type;
  return type === 'DefBlockStatement' || type === 'FnEndStatement'
    ? {source, opensBlock: type === 'DefBlockStatement'}
    : {source};
}

/** Editable source is independent of a running interpreter snapshot. */
export default class StoredProgram {
  #lines = new Map<number, StoredLine>();
  #baseline = '';
  #filename: string | null = null;
  #dialect: Dialect = 'native';
  #baselineDialect: Dialect = 'native';
  #verbatim: string | null = null;

  get source(): string {
    if (this.#verbatim !== null) return this.#verbatim;
    return [...this.#lines.entries()]
      .sort(([a], [b]) => a - b)
      .map(([, {source}], index, lines) => {
        // A final empty continued row still needs its separate numbered-line break.
        if (this.#dialect === 'basic-plus-v4a12-ma2' && source.endsWith(listContinuation))
          return source + '\r\n';
        return index + 1 < lines.length ? source + '\n' : source;
      })
      .join('');
  }

  get dirty(): boolean {
    return this.source !== this.#baseline || this.#dialect !== this.#baselineDialect;
  }

  get document(): SourceDocument {
    return createSourceDocument(this.source, {dialect: this.#dialect});
  }

  get filename(): string | null {
    return this.#filename;
  }

  /** Persistence supplies exact source only after validating the same candidate. */
  replace(program: Program, filename: string, verbatim?: string): void {
    const dialect = validateDialect(program.dialect);
    this.#lines = new Map(program.lines.map((line) => [line.label, storedLine(line)]));
    this.#dialect = dialect;
    this.#verbatim = verbatim ?? program.source ?? null;
    this.saved(filename);
  }

  saved(filename: string): void {
    this.#baseline = this.source;
    this.#baselineDialect = this.#dialect;
    this.#filename = filename;
  }

  edit(source: string): void {
    if (/^[ \t]*\d+[ \t]*$/.test(source)) {
      tokenize(source); // Reuse the scanner's range validation for bare labels.
      if (this.#lines.delete(Number(source))) this.#verbatim = null;
      return;
    }
    const line = parseEditableLine(source, {dialect: this.#dialect}, this.#blockBoundaries());
    if (line && this.#lines.get(line.label)?.source !== line.source) {
      this.#lines.set(line.label, storedLine(line));
      this.#verbatim = null;
    }
  }

  *#blockBoundaries() {
    for (const [label, {opensBlock}] of this.#lines) {
      if (opensBlock !== undefined) yield {label, opens: opensBlock};
    }
  }

  clear(): void {
    this.#lines.clear();
    this.#baseline = '';
    this.#filename = null;
    this.#dialect = 'native';
    this.#baselineDialect = 'native';
    this.#verbatim = null;
  }
}
