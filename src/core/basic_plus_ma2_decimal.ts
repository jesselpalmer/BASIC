/** Internal conversion between canonical MA2 words and decimal text. */
import {basicPlusMa2Arithmetic} from './basic_plus_ma2.ts';
import {observeBasicPlusMa2} from './basic_plus_ma2_values.ts';

type Words = readonly [number, number];
export type BasicPlusMa2DecimalResult =
  | Readonly<{kind: 'value'; words: Words}>
  | Readonly<{
      kind: 'unsupported';
      reason: 'input-limit' | 'conversion-status' | 'numeric-event';
    }>;

const spelling = /^(?:\d+(?:\.\d*)?|\.\d+)(?:E[+-]?\d+)?$/;
/** Complete spelling only; callers own signs, spaces and diagnostic policy. */
export function isBasicPlusMa2DecimalSpelling(raw: string): boolean {
  return spelling.test(raw);
}

const digits: readonly Words[] = [
  [0, 0],
  [0x4080, 0],
  [0x4100, 0],
  [0x4140, 0],
  [0x4180, 0],
  [0x41a0, 0],
  [0x41c0, 0],
  [0x41e0, 0],
  [0x4200, 0],
  [0x4210, 0],
];
// Stored words at 077316..077374 in the pinned loader, not host-computed powers.
const positivePowers: readonly Words[] = [
  [0o41040, 0],
  [0o41710, 0],
  [0o43434, 0o40000],
  [0o46676, 0o136040],
  [0o55416, 0o15712],
  [0o72635, 0o142656],
];
const negativePowers: readonly Words[] = [
  [0o37314, 0o146315],
  [0o36443, 0o153412],
  [0o34721, 0o133427],
  [0o31453, 0o146167],
  [0o22746, 0o112625],
  [0o5517, 0o130437],
];

function unsupported(
  reason: Extract<BasicPlusMa2DecimalResult, {kind: 'unsupported'}>['reason'],
): BasicPlusMa2DecimalResult {
  return Object.freeze({kind: 'unsupported', reason});
}

function value(words: Words): BasicPlusMa2DecimalResult {
  return Object.freeze({kind: 'value', words: Object.freeze([words[0], words[1]] as const)});
}

export function basicPlusMa2DecimalLiteral(
  raw: string,
  omitFractionalScale = false,
): BasicPlusMa2DecimalResult {
  if (typeof raw !== 'string') throw new TypeError('Expected a decimal literal spelling');
  if (raw.length > 255) return unsupported('input-limit');
  if (!isBasicPlusMa2DecimalSpelling(raw))
    throw new SyntaxError('Expected a complete unsigned MA2 literal');
  const [mantissa, exponent] = raw.split('E');
  let words: Words = [0, 0];
  let count = 0;
  let fractional = false;
  let started = false;
  let scale = 0;
  for (let index = 0; index < mantissa.length; index++) {
    const character = mantissa[index];
    if (character === '.') {
      fractional = true;
      continue;
    }
    const digit = mantissa.charCodeAt(index) - 48;
    if (!started && digit === 0) {
      if (fractional) scale--;
      continue;
    }
    if (fractional && count >= 7) continue;
    if (fractional) scale--;
    count++;
    const multiplied = basicPlusMa2Arithmetic(words, 'multiply', positivePowers[0]);
    if (multiplied.kind !== 'value') return unsupported('numeric-event');
    const added = basicPlusMa2Arithmetic(multiplied.words, 'add', digits[digit]);
    if (added.kind !== 'value') return unsupported('numeric-event');
    words = added.words;
    started = true;
  }
  // Only the bounded signed exponent passes through Number, never the mantissa.
  // ATOF validates this word and its addition before the all-zero shortcut.
  const explicit = exponent === undefined ? 0 : Number(exponent);
  if (explicit < -32768 || explicit > 32767) return unsupported('conversion-status');
  scale = explicit + (omitFractionalScale ? 0 : scale);
  if (scale < -32768 || scale > 32767) return unsupported('conversion-status');
  if (!started) return value(words);
  if (Math.abs(scale) > 38) return unsupported('conversion-status');
  const powers = scale < 0 ? negativePowers : positivePowers;
  let remaining = Math.abs(scale);
  let bit = 0;
  while (remaining !== 0) {
    if (remaining % 2 !== 0) {
      const multiplied = basicPlusMa2Arithmetic(words, 'multiply', powers[bit]);
      if (multiplied.kind !== 'value') return unsupported('numeric-event');
      words = multiplied.words;
    }
    remaining = Math.floor(remaining / 2);
    bit++;
  }
  return value(words);
}

/** Prepare one signed and padded numeric field for selected ordinary PRINT. */
export function formatBasicPlusMa2PrintNumber(words: readonly number[]): string | null {
  const observed = observeBasicPlusMa2(words);
  if (observed.kind !== 'value') return null;
  if (observed.value === 0) return ' 0 ';

  const belowOne = Math.abs(observed.value) < 1;
  const sign = observed.value < 0 ? '-' : ' ';
  let magnitude: Words = [words[0] & 0x7fff, words[1]];
  let point = belowOne ? 0 : 1;
  const boundaries = belowOne ? negativePowers : positivePowers;
  const scales = belowOne ? positivePowers : negativePowers;

  // The archived PRINT conversion normalizes in descending powers of ten.
  // Positive normalized words compare in high-word, then low-word order.
  for (let bit = boundaries.length - 1; bit >= 0; bit--) {
    const [high, low] = boundaries[bit];
    const order = magnitude[0] - high || magnitude[1] - low;
    if (belowOne ? order > 0 : order < 0) continue;
    const scaled = basicPlusMa2Arithmetic(magnitude, 'multiply', scales[bit]);
    if (scaled.kind !== 'value') return null;
    magnitude = scaled.words;
    point += (belowOne ? -1 : 1) * 2 ** bit;
  }

  // The loader selects 10^7 below one and 10^6 otherwise (077432..077440).
  // Rounding uses the seventh digit of this MA2 product, after truncation.
  const factor: Words = belowOne ? [0o46030, 0o113200] : [0o45164, 0o22000];
  const scaled = basicPlusMa2Arithmetic(magnitude, 'multiply', factor);
  if (scaled.kind !== 'value') return null;
  const decimal = observeBasicPlusMa2(scaled.words);
  if (decimal.kind !== 'value') return null;

  let leadingDigits = Math.trunc(decimal.value);
  if (leadingDigits >= 10_000_000) {
    leadingDigits = Math.trunc(leadingDigits / 10);
    point++;
  }
  let rounded = Math.trunc((leadingDigits + 5) / 10);
  if (rounded === 1_000_000) {
    rounded = 100_000;
    point++;
  }
  const digits = String(rounded).replace(/0+$/, '');

  const positions = point < 0 ? digits.length - point : Math.max(digits.length, point);
  if (positions > 6) return `${sign}.${digits}E${point < 0 ? '' : ' '}${point} `;
  if (point <= 0) return `${sign}.${'0'.repeat(-point)}${digits} `;
  if (point >= digits.length) return `${sign}${digits.padEnd(point, '0')} `;
  return `${sign}${digits.slice(0, point)}.${digits.slice(point)} `;
}
