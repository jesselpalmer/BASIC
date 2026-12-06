export const listContinuation = '\n\r';

/** A trailing LF makes the run ordinary LF followed by one or more blank CRLF rows. */
export function listContinuationEnd(source: string, start: number): number {
  let end = start;
  while (source.startsWith(listContinuation, end)) end += listContinuation.length;
  return source[end] === '\n' ? start : end;
}
