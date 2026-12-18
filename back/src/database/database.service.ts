import { Injectable, Logger, OnModuleDestroy } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { mkdirSync } from 'node:fs';
import { dirname, resolve } from 'node:path';
import { DatabaseSync } from 'node:sqlite';

export type SqlParam = string | number | null | bigint | Uint8Array;

/** Row returned by SQLite — plain object with column names as keys. */
export type Row = Record<string, string | number | null>;

const SCHEMA = `
CREATE TABLE IF NOT EXISTS users (
  id            INTEGER PRIMARY KEY AUTOINCREMENT,
  email         TEXT NOT NULL UNIQUE,
  name          TEXT NOT NULL,
  password_hash TEXT NOT NULL,
  is_admin      INTEGER NOT NULL DEFAULT 0,
  created_at    TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS leagues (
  id          INTEGER PRIMARY KEY AUTOINCREMENT,
  name        TEXT NOT NULL,
  invite_code TEXT NOT NULL UNIQUE,
  owner_id    INTEGER NOT NULL REFERENCES users(id),
  created_at  TEXT NOT NULL
);

CREATE TABLE IF NOT EXISTS league_members (
  league_id  INTEGER NOT NULL REFERENCES leagues(id) ON DELETE CASCADE,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  joined_at  TEXT NOT NULL,
  PRIMARY KEY (league_id, user_id)
);

CREATE TABLE IF NOT EXISTS matches (
  id                 INTEGER PRIMARY KEY AUTOINCREMENT,
  competition        TEXT NOT NULL DEFAULT '',
  home_team          TEXT NOT NULL,
  away_team          TEXT NOT NULL,
  kickoff_at         TEXT NOT NULL,
  home_score         INTEGER CHECK (home_score IS NULL OR (typeof(home_score) = 'integer' AND home_score >= 0)),
  away_score         INTEGER CHECK (away_score IS NULL OR (typeof(away_score) = 'integer' AND away_score >= 0)),
  result_entered_at  TEXT,
  result_entered_by  INTEGER REFERENCES users(id)
);

CREATE TABLE IF NOT EXISTS predictions (
  id         INTEGER PRIMARY KEY AUTOINCREMENT,
  user_id    INTEGER NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  match_id   INTEGER NOT NULL REFERENCES matches(id) ON DELETE CASCADE,
  home_score INTEGER NOT NULL CHECK (typeof(home_score) = 'integer' AND home_score >= 0),
  away_score INTEGER NOT NULL CHECK (typeof(away_score) = 'integer' AND away_score >= 0),
  created_at TEXT NOT NULL,
  updated_at TEXT NOT NULL,
  UNIQUE (user_id, match_id)
);

CREATE INDEX IF NOT EXISTS idx_matches_kickoff ON matches(kickoff_at);
CREATE INDEX IF NOT EXISTS idx_predictions_match ON predictions(match_id);
CREATE INDEX IF NOT EXISTS idx_members_user ON league_members(user_id);
`;

/**
 * Thin synchronous SQLite wrapper (node:sqlite, no native build step).
 * Single connection: Nest handles one request at a time per event-loop tick,
 * and every statement here is synchronous, so there is no interleaving.
 */
@Injectable()
export class DatabaseService implements OnModuleDestroy {
  private readonly logger = new Logger(DatabaseService.name);
  private readonly db: DatabaseSync;
  readonly path: string;

  constructor(private readonly config?: ConfigService) {
    const configured = this.config?.get<string>('DB_PATH') ?? 'data/pronoleague.db';
    this.path = configured === ':memory:' ? configured : resolve(process.cwd(), configured);

    if (this.path !== ':memory:') {
      mkdirSync(dirname(this.path), { recursive: true });
    }

    this.db = new DatabaseSync(this.path);
    this.db.exec('PRAGMA foreign_keys = ON;');
    if (this.path !== ':memory:') {
      this.db.exec('PRAGMA journal_mode = WAL;');
    }
    this.db.exec(SCHEMA);
    this.logger.log(`SQLite ready (${this.path})`);
  }

  run(sql: string, params: SqlParam[] = []): { changes: number; lastInsertRowid: number } {
    const result = this.db.prepare(sql).run(...params);
    return {
      changes: Number(result.changes),
      lastInsertRowid: Number(result.lastInsertRowid),
    };
  }

  get<T = Row>(sql: string, params: SqlParam[] = []): T | undefined {
    return this.db.prepare(sql).get(...params) as T | undefined;
  }

  all<T = Row>(sql: string, params: SqlParam[] = []): T[] {
    return this.db.prepare(sql).all(...params) as T[];
  }

  transaction<T>(fn: () => T): T {
    this.db.exec('BEGIN');
    try {
      const result = fn();
      this.db.exec('COMMIT');
      return result;
    } catch (error) {
      this.db.exec('ROLLBACK');
      throw error;
    }
  }

  onModuleDestroy(): void {
    this.db.close();
  }
}
