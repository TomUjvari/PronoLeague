import type { ConfigService } from '@nestjs/config';
import { DatabaseService } from '../../src/database/database.service.js';

/** In-memory SQLite, one fresh database per test. */
export function createTestDb(): DatabaseService {
  const fakeConfig = {
    get: (key: string) => (key === 'DB_PATH' ? ':memory:' : undefined),
  } as unknown as ConfigService;

  return new DatabaseService(fakeConfig);
}

let emailCounter = 0;

export function insertUser(
  db: DatabaseService,
  options: { name?: string; isAdmin?: boolean } = {},
): number {
  emailCounter += 1;
  const { lastInsertRowid } = db.run(
    'INSERT INTO users (email, name, password_hash, is_admin, created_at) VALUES (?, ?, ?, ?, ?)',
    [
      `joueur${emailCounter}@example.com`,
      options.name ?? `Joueur ${emailCounter}`,
      'scrypt$salt$hash',
      options.isAdmin ? 1 : 0,
      new Date().toISOString(),
    ],
  );
  return lastInsertRowid;
}

export function insertLeague(
  db: DatabaseService,
  options: { name?: string; ownerId: number; code: string },
): number {
  const { lastInsertRowid } = db.run(
    'INSERT INTO leagues (name, invite_code, owner_id, created_at) VALUES (?, ?, ?, ?)',
    [options.name ?? 'Ligue test', options.code, options.ownerId, new Date().toISOString()],
  );
  return lastInsertRowid;
}

export function addMember(db: DatabaseService, leagueId: number, userId: number): void {
  db.run('INSERT INTO league_members (league_id, user_id, joined_at) VALUES (?, ?, ?)', [
    leagueId,
    userId,
    new Date().toISOString(),
  ]);
}

export function insertMatch(
  db: DatabaseService,
  options: {
    homeTeam?: string;
    awayTeam?: string;
    kickoffAt: string;
    homeScore?: number | null;
    awayScore?: number | null;
  },
): number {
  const { lastInsertRowid } = db.run(
    'INSERT INTO matches (competition, home_team, away_team, kickoff_at, home_score, away_score) VALUES (?, ?, ?, ?, ?, ?)',
    [
      'Ligue 1',
      options.homeTeam ?? 'PSG',
      options.awayTeam ?? 'OM',
      new Date(options.kickoffAt).toISOString(),
      options.homeScore ?? null,
      options.awayScore ?? null,
    ],
  );
  return lastInsertRowid;
}

export function minutesFromNow(minutes: number): string {
  return new Date(Date.now() + minutes * 60_000).toISOString();
}
