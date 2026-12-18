import {
  BadRequestException,
  ForbiddenException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { canSubmitPrediction, scorePrediction } from './scoring.js';
import type { CreateMatchDto } from './dto/create-match.dto.js';
import type { SetResultDto } from './dto/set-result.dto.js';
import type { UpsertPredictionDto } from './dto/upsert-prediction.dto.js';

export type MatchStatus = 'upcoming' | 'live' | 'finished';
export type MatchScope = 'upcoming' | 'finished' | 'all';

interface MatchRow {
  id: number;
  competition: string;
  home_team: string;
  away_team: string;
  kickoff_at: string;
  home_score: number | null;
  away_score: number | null;
  result_entered_at: string | null;
  result_entered_by: number | null;
}

interface PredictionRow {
  id: number;
  user_id: number;
  match_id: number;
  home_score: number;
  away_score: number;
  created_at: string;
  updated_at: string;
}

export interface PredictionView {
  homeScore: number;
  awayScore: number;
  updatedAt: string;
  points: number | null;
  exact: boolean | null;
}

export interface MatchView {
  id: number;
  competition: string;
  homeTeam: string;
  awayTeam: string;
  kickoffAt: string;
  status: MatchStatus;
  homeScore: number | null;
  awayScore: number | null;
  predictionOpen: boolean;
  predictionsCount: number;
  myPrediction: PredictionView | null;
}

export interface PublicPredictionView {
  userId: number;
  name: string;
  homeScore: number;
  awayScore: number;
  updatedAt: string;
  points: number | null;
  exact: boolean | null;
}

@Injectable()
export class MatchesService {
  constructor(private readonly db: DatabaseService) {}

  create(dto: CreateMatchDto): MatchView {
    const { lastInsertRowid } = this.db.run(
      'INSERT INTO matches (competition, home_team, away_team, kickoff_at) VALUES (?, ?, ?, ?)',
      [
        dto.competition?.trim() ?? '',
        dto.homeTeam.trim(),
        dto.awayTeam.trim(),
        new Date(dto.kickoffAt).toISOString(),
      ],
    );

    const match = this.findById(lastInsertRowid);
    if (!match) throw new NotFoundException("Le match n'a pas pu être créé.");
    return match;
  }

  list(scope: MatchScope, userId: number): MatchView[] {
    const nowIso = new Date().toISOString();
    let rows: MatchRow[];

    if (scope === 'upcoming') {
      rows = this.db.all<MatchRow>(
        'SELECT * FROM matches WHERE kickoff_at > ? ORDER BY kickoff_at ASC LIMIT 200',
        [nowIso],
      );
    } else if (scope === 'finished') {
      rows = this.db.all<MatchRow>(
        'SELECT * FROM matches WHERE home_score IS NOT NULL AND away_score IS NOT NULL ORDER BY kickoff_at DESC LIMIT 200',
      );
    } else {
      rows = this.db.all<MatchRow>('SELECT * FROM matches ORDER BY kickoff_at DESC LIMIT 200');
    }

    return rows.map((row) => this.toView(row, userId));
  }

  getForUser(matchId: number, userId: number): MatchView {
    const row = this.findRow(matchId);
    if (!row) throw new NotFoundException("Ce match n'existe pas.");
    return this.toView(row, userId);
  }

  /** R4 + R5 — one prediction per match, editable only strictly before kick-off. */
  upsertPrediction(userId: number, matchId: number, dto: UpsertPredictionDto): MatchView {
    const row = this.findRow(matchId);
    if (!row) throw new NotFoundException("Ce match n'existe pas.");

    if (row.home_score !== null && row.away_score !== null) {
      throw new BadRequestException(
        'Le résultat de ce match est déjà connu : les pronostics sont fermés.',
      );
    }

    if (!this.isPredictionOpen(row)) {
      throw new BadRequestException(
        "Le coup d'envoi a déjà eu lieu : les pronostics sont fermés pour ce match.",
      );
    }

    const now = new Date().toISOString();
    this.db.run(
      `INSERT INTO predictions (user_id, match_id, home_score, away_score, created_at, updated_at)
       VALUES (?, ?, ?, ?, ?, ?)
       ON CONFLICT (user_id, match_id)
       DO UPDATE SET home_score = excluded.home_score,
                     away_score = excluded.away_score,
                     updated_at = excluded.updated_at`,
      [userId, matchId, dto.homeScore, dto.awayScore, now, now],
    );

    return this.toView(row, userId);
  }

  /** Admin only: stores the final score; points are then computed from it. */
  setResult(matchId: number, dto: SetResultDto, adminId: number): MatchView {
    const row = this.findRow(matchId);
    if (!row) throw new NotFoundException("Ce match n'existe pas.");

    this.db.run(
      'UPDATE matches SET home_score = ?, away_score = ?, result_entered_at = ?, result_entered_by = ? WHERE id = ?',
      [dto.homeScore, dto.awayScore, new Date().toISOString(), adminId, matchId],
    );

    const updated = this.findRow(matchId);
    if (!updated) throw new NotFoundException("Ce match n'existe pas.");
    return this.toView(updated, adminId);
  }

  /** R7 — other members' predictions stay hidden until kick-off. */
  predictionsForMatch(matchId: number): PublicPredictionView[] {
    const row = this.findRow(matchId);
    if (!row) throw new NotFoundException("Ce match n'existe pas.");

    const kickoffPassed = new Date(row.kickoff_at).getTime() <= Date.now();
    const finished = row.home_score !== null && row.away_score !== null;

    // R7 — hidden until the match starts, or until the result is known (nothing left to copy).
    if (!kickoffPassed && !finished) {
      throw new ForbiddenException(
        "Les pronostics des autres joueurs sont masqués jusqu'au coup d'envoi.",
      );
    }

    const predictions = this.db.all<PredictionRow & { name: string }>(
      `SELECT p.*, u.name
       FROM predictions p
       JOIN users u ON u.id = p.user_id
       WHERE p.match_id = ?
       ORDER BY u.name COLLATE NOCASE ASC`,
      [matchId],
    );

    return predictions.map((prediction) => {
      const scored = finished
        ? scorePrediction(
            { home: row.home_score as number, away: row.away_score as number },
            { home: prediction.home_score, away: prediction.away_score },
          )
        : null;

      return {
        userId: prediction.user_id,
        name: prediction.name,
        homeScore: prediction.home_score,
        awayScore: prediction.away_score,
        updatedAt: prediction.updated_at,
        points: scored?.points ?? null,
        exact: scored?.exact ?? null,
      };
    });
  }

  countPredictions(matchId: number): number {
    const row = this.db.get<{ count: number }>(
      'SELECT COUNT(*) AS count FROM predictions WHERE match_id = ?',
      [matchId],
    );
    return row?.count ?? 0;
  }

  isPredictionOpen(row: MatchRow): boolean {
    const decided = row.home_score !== null && row.away_score !== null;
    return !decided && canSubmitPrediction(row.kickoff_at, new Date());
  }

  private findRow(matchId: number): MatchRow | undefined {
    return this.db.get<MatchRow>('SELECT * FROM matches WHERE id = ?', [matchId]);
  }

  private findById(matchId: number): MatchView | null {
    const row = this.findRow(matchId);
    return row ? this.toView(row, 0) : null;
  }

  private toView(row: MatchRow, userId: number): MatchView {
    const finished = row.home_score !== null && row.away_score !== null;
    const kickoffPassed = new Date(row.kickoff_at).getTime() <= Date.now();

    const status: MatchStatus = finished ? 'finished' : kickoffPassed ? 'live' : 'upcoming';
    const prediction = this.db.get<PredictionRow>(
      'SELECT * FROM predictions WHERE user_id = ? AND match_id = ?',
      [userId, row.id],
    );

    let myPrediction: PredictionView | null = null;
    if (prediction) {
      const scored = finished
        ? scorePrediction(
            { home: row.home_score as number, away: row.away_score as number },
            { home: prediction.home_score, away: prediction.away_score },
          )
        : null;

      myPrediction = {
        homeScore: prediction.home_score,
        awayScore: prediction.away_score,
        updatedAt: prediction.updated_at,
        points: scored?.points ?? null,
        exact: scored?.exact ?? null,
      };
    }

    return {
      id: row.id,
      competition: row.competition,
      homeTeam: row.home_team,
      awayTeam: row.away_team,
      kickoffAt: row.kickoff_at,
      status,
      homeScore: row.home_score,
      awayScore: row.away_score,
      predictionOpen: this.isPredictionOpen(row),
      predictionsCount: this.countPredictions(row.id),
      myPrediction,
    };
  }
}
