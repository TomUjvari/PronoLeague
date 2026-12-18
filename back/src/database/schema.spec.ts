import { describe, expect, it } from 'vitest';
import { createTestDb, insertLeague, insertMatch, insertUser } from '../../test/support/test-database.js';

/**
 * Contraintes garanties par le schéma (modèle de données), pas par le code applicatif.
 * Voir docs/modele-donnees.md.
 */
describe('Schéma SQLite — contraintes du modèle', () => {
  it('R5 — un seul pronostic par joueur et par match (UNIQUE)', () => {
    const db = createTestDb();
    const userId = insertUser(db);
    const matchId = insertMatch(db, { kickoffAt: '2999-01-01T00:00:00.000Z' });
    const insert = () =>
      db.run(
        'INSERT INTO predictions (user_id, match_id, home_score, away_score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, matchId, 1, 0, '2026-12-05T10:00:00.000Z', '2026-12-05T10:00:00.000Z'],
      );

    insert();
    expect(insert).toThrow(/UNIQUE/);
  });

  it('le code d’invitation est unique (UNIQUE)', () => {
    const db = createTestDb();
    const owner = insertUser(db);
    insertLeague(db, { ownerId: owner, code: 'ABCD2345' });

    expect(() => insertLeague(db, { ownerId: owner, code: 'ABCD2345' })).toThrow(/UNIQUE/);
  });

  it('refuse un score négatif ou non entier', () => {
    const db = createTestDb();
    const userId = insertUser(db);
    const matchId = insertMatch(db, { kickoffAt: '2999-01-01T00:00:00.000Z' });
    const insert = (home: number) =>
      db.run(
        'INSERT INTO predictions (user_id, match_id, home_score, away_score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
        [userId, matchId, home, 0, '2026-12-05T10:00:00.000Z', '2026-12-05T10:00:00.000Z'],
      );

    expect(() => insert(-1)).toThrow(/CHECK/);
    expect(() => insert(1.5)).toThrow(/CHECK/);
    expect(() => insert(2)).not.toThrow();
  });

  it('refuse un résultat négatif ou non entier sur un match', () => {
    const db = createTestDb();
    const matchId = insertMatch(db, { kickoffAt: '2999-01-01T00:00:00.000Z' });

    expect(() => db.run('UPDATE matches SET home_score = -1 WHERE id = ?', [matchId])).toThrow(
      /CHECK/,
    );
    expect(() => db.run('UPDATE matches SET away_score = 2.5 WHERE id = ?', [matchId])).toThrow(
      /CHECK/,
    );
  });

  it('une ligue ne peut pas perdre son propriétaire ni un membre avoir un compte inexistant (FK)', () => {
    const db = createTestDb();

    expect(() =>
      db.run('INSERT INTO leagues (name, invite_code, owner_id, created_at) VALUES (?, ?, ?, ?)', [
        'Orpheline',
        'ZZZZ9999',
        999,
        '2026-12-05T10:00:00.000Z',
      ]),
    ).toThrow(/FOREIGN KEY/);

    expect(() =>
      db.run('INSERT INTO league_members (league_id, user_id, joined_at) VALUES (?, ?, ?)', [
        999,
        999,
        '2026-12-05T10:00:00.000Z',
      ]),
    ).toThrow(/FOREIGN KEY/);
  });
});
