/** A week of the record: its label, how many days it rained and the highest temperature. */
export interface Week {
  readonly label: string;
  readonly rainyDays: number;
  readonly maxTemp: number;
}

/**
 * The same weeks, from the rainiest to the driest. Weeks with the same number of rainy days
 * keep the order they had in the list. It describes a new list: the list it receives stays as
 * it was.
 */
export function rankByRain(weeks: Week[]): Week[] {
  // to do
  return weeks;
}
