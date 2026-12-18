import { Injectable } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { scorePrediction } from '../matches/scoring.js';

export interface StandingEntry {
  rank: number;
  userId: number;
  name: string;
  points: number;
  exactScores: number;
  correctOutcomes: number;
  predictionsCount: number;
}

interface MemberRow {
  id: number;
  name: string;
}

interface ScoredPredictionRow {
  user_id: number;
  home_score: number;
  away_score: number;
  actual_home: number;
  actual_away: number;
}

@Injectable()
export class StandingsService {
  constructor(private readonly db: DatabaseService) {}

  /**
   * Ranks the members of a league. Points come from finished matches only.
   * R8: ties are broken by exact scores, then by name.
   */
  build(leagueId: number): StandingEntry[] {
    const members = this.db.all<MemberRow>(
      `SELECT u.id, u.name
       FROM league_members lm
       JOIN users u ON u.id = lm.user_id
       WHERE lm.league_id = ?`,
      [leagueId],
    );

    const predictions = this.db.all<ScoredPredictionRow>(
      `SELECT p.user_id, p.home_score, p.away_score, m.home_score AS actual_home, m.away_score AS actual_away
       FROM predictions p
       JOIN matches m ON m.id = p.match_id
       WHERE m.home_score IS NOT NULL AND m.away_score IS NOT NULL`,
    );

    const totals = new Map<number, { points: number; exact: number; outcomes: number; count: number }>();
    for (const member of members) {
      totals.set(member.id, { points: 0, exact: 0, outcomes: 0, count: 0 });
    }

    for (const row of predictions) {
      const entry = totals.get(row.user_id);
      if (!entry) continue; // not a member of this league

      const result = scorePrediction(
        { home: row.actual_home, away: row.actual_away },
        { home: row.home_score, away: row.away_score },
      );

      entry.points += result.points;
      entry.count += 1;
      if (result.exact) entry.exact += 1;
      if (result.correctOutcome) entry.outcomes += 1;
    }

    const ranked = members
      .map((member) => {
        const entry = totals.get(member.id) ?? { points: 0, exact: 0, outcomes: 0, count: 0 };
        return {
          userId: member.id,
          name: member.name,
          points: entry.points,
          exactScores: entry.exact,
          correctOutcomes: entry.outcomes,
          predictionsCount: entry.count,
        };
      })
      .sort(
        (a, b) =>
          b.points - a.points ||
          b.exactScores - a.exactScores ||
          a.name.localeCompare(b.name, 'fr'),
      );

    let previousPoints: number | null = null;
    let previousExact: number | null = null;
    let previousRank = 0;

    return ranked.map((entry, index) => {
      const sameTier =
        previousPoints !== null && entry.points === previousPoints && entry.exactScores === previousExact;
      const rank = sameTier ? previousRank : index + 1;
      previousPoints = entry.points;
      previousExact = entry.exactScores;
      previousRank = rank;
      return { rank, ...entry };
    });
  }
}
