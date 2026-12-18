export interface Score {
  home: number;
  away: number;
}

export type Outcome = 'home' | 'draw' | 'away';

export interface PredictionOutcome {
  /** R1: exact score = 3 points, R2: right outcome = 1 point, R3: wrong outcome = 0. */
  points: number;
  exact: boolean;
  correctOutcome: boolean;
}

/**
 * R4 — a prediction is accepted only strictly before kick-off.
 * Dates are compared as absolute instants, whatever the timezone or format provided.
 */
export function canSubmitPrediction(kickoff: string | Date, now: string | Date): boolean {
  return new Date(kickoff).getTime() > new Date(now).getTime();
}

export function outcomeOf(score: Score): Outcome {
  if (score.home > score.away) return 'home';
  if (score.home < score.away) return 'away';
  return 'draw';
}

/** R1 / R2 / R3 — the whole scoring model of the league. */
export function scorePrediction(actual: Score, predicted: Score): PredictionOutcome {
  const exact = actual.home === predicted.home && actual.away === predicted.away;
  const correctOutcome = outcomeOf(actual) === outcomeOf(predicted);

  return {
    points: exact ? 3 : correctOutcome ? 1 : 0,
    exact,
    correctOutcome,
  };
}
