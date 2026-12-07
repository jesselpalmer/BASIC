import {BasicRuntimeError} from './diagnostic.ts';
import type {Location} from './types.ts';

const diagnosticCodes = {
  51: 'MA2_INTEGER_CONVERSION',
  52: 'MA2_INPUT_ERROR',
  54: 'MA2_NUMERIC_EVENT',
  55: 'MA2_SUBSCRIPT_BOUNDS',
} as const;

/** Runtime events with a verified selected MA2 error-handler number. */
export class SelectedMa2ErrorEvent extends BasicRuntimeError {
  constructor(
    readonly errorNumber: keyof typeof diagnosticCodes,
    message: string,
    location: Location,
  ) {
    super(diagnosticCodes[errorNumber], message, location.start, location.label);
  }
}

/** Preserve selected diagnostics for numeric events beyond the admitted handler mapping. */
export function ma2NumericRuntimeError(
  code: number | undefined,
  message: string,
  location: Location,
): BasicRuntimeError {
  return code === 54
    ? new SelectedMa2ErrorEvent(code, message, location)
    : new BasicRuntimeError('MA2_NUMERIC_EVENT', message, location.start, location.label);
}
