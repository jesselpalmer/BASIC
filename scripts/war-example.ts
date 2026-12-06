export const warOptions = {dialect: 'basic-plus-v4a12-ma2'} as const;

export function prepareWarSource(reviewedSource: string): string {
  // Only the reviewed listing's historical command spelling needs adaptation.
  const adapted = reviewedSource.replace(/^270 RANDOM$/m, '270 RANDOMIZE');
  if (adapted === reviewedSource) throw new Error('Expected the reviewed WAR RANDOM at line 270');
  return adapted;
}
