import {BasicRuntimeError} from './diagnostic.ts';
import type {Location} from './types.ts';

/** Runtime events with a verified selected MA2 error-handler number. */
export class SelectedMa2ErrorEvent extends BasicRuntimeError {
  constructor(
    readonly errorNumber: 54 | 55,
    message: string,
    location: Location,
  ) {
    super(
      errorNumber === 54 ? 'MA2_NUMERIC_EVENT' : 'MA2_SUBSCRIPT_BOUNDS',
      message,
      location.start,
      location.label,
    );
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
