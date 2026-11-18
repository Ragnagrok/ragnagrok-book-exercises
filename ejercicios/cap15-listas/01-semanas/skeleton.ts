/** A week of the record: its label, how many days it rained and the highest temperature. */
export interface Week {
  readonly label: string;
  readonly rainyDays: number;
  readonly maxTemp: number;
}

/**
 * How many days without rain there were in all the weeks together. Every week has 7 days.
 * For an empty list, 0.
 */
export function daysWithoutRain(weeks: readonly Week[]): number {
  // to do
  return 0;
}

/**
 * The labels of the weeks whose `maxTemp` is greater than `temp`, in the order of the list.
 */
export function labelsAbove(weeks: readonly Week[], temp: number): string[] {
  // to do
  return [];
}

/**
 * The week with the lowest `maxTemp`. If several tie, the first of them in the list.
 * For an empty list there is no coldest week: `undefined`.
 */
export function coldest(weeks: readonly Week[]): Week | undefined {
  // to do
  return undefined;
}
