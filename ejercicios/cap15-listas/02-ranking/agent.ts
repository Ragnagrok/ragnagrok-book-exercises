// What an agent answered. It has a deliberate mistake: find it with the judge (see enunciado.md).

/** A week of the record: its label, how many days it rained and the highest temperature. */
export interface Week {
  readonly label: string;
  readonly rainyDays: number;
  readonly maxTemp: number;
}

/**
 * Ranks the weeks from the rainiest to the driest. `sort` is stable, so ties keep their
 * original order. Tested with the four weeks of the chapter: W2, W3, W1, W4.
 */
export function rankByRain(weeks: Week[]): Week[] {
  return weeks.sort((a, b) => b.rainyDays - a.rainyDays);
}
