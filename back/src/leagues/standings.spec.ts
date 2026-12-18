import { beforeEach, describe, expect, it } from 'vitest';
import { StandingsService } from './standings.service.js';
import {
  addMember,
  createTestDb,
  insertLeague,
  insertMatch,
  insertUser,
  minutesFromNow,
} from '../../test/support/test-database.js';
import type { DatabaseService } from '../database/database.service.js';

describe('StandingsService', () => {
  let db: DatabaseService;
  let service: StandingsService;
  let leagueId: number;

  beforeEach(() => {
    db = createTestDb();
    service = new StandingsService(db);
    const ownerId = insertUser(db, { name: 'Propriétaire' });
    leagueId = insertLeague(db, { ownerId, code: 'CLASS001' });
    addMember(db, leagueId, ownerId);
  });

  function predict(userId: number, matchId: number, home: number, away: number): void {
    db.run(
      'INSERT INTO predictions (user_id, match_id, home_score, away_score, created_at, updated_at) VALUES (?, ?, ?, ?, ?, ?)',
      [userId, matchId, home, away, new Date().toISOString(), new Date().toISOString()],
    );
  }

  it('additionne les points des matchs terminés uniquement', () => {
    const alice = insertUser(db, { name: 'Alice' });
    addMember(db, leagueId, alice);

    const finished = insertMatch(db, {
      kickoffAt: minutesFromNow(-180),
      homeScore: 2,
      awayScore: 0,
    });
    const upcoming = insertMatch(db, { kickoffAt: minutesFromNow(180) });

    predict(alice, finished, 2, 0); // 3 points
    predict(alice, upcoming, 1, 1); // ignoré : pas encore de résultat

    const [entry] = service.build(leagueId).filter((row) => row.userId === alice);
    expect(entry.points).toBe(3);
    expect(entry.predictionsCount).toBe(1);
  });

  it('compte les scores exacts et les bonnes issues séparément', () => {
    const alice = insertUser(db, { name: 'Alice' });
    addMember(db, leagueId, alice);

    const matchA = insertMatch(db, { kickoffAt: minutesFromNow(-300), homeScore: 1, awayScore: 1 });
    const matchB = insertMatch(db, { kickoffAt: minutesFromNow(-240), homeScore: 3, awayScore: 2 });

    predict(alice, matchA, 1, 1); // exact → 3 pts
    predict(alice, matchB, 4, 0); // bonne issue → 1 pt

    const [entry] = service.build(leagueId).filter((row) => row.userId === alice);
    expect(entry.points).toBe(4);
    expect(entry.exactScores).toBe(1);
    expect(entry.correctOutcomes).toBe(2);
  });

  it('R8 — à points égaux, le joueur avec le plus de scores exacts passe devant', () => {
    const zoe = insertUser(db, { name: 'Zoé' });
    const ana = insertUser(db, { name: 'Ana' });
    addMember(db, leagueId, zoe);
    addMember(db, leagueId, ana);

    const exactMatch = insertMatch(db, { kickoffAt: minutesFromNow(-300), homeScore: 2, awayScore: 1 });
    const outcomeA = insertMatch(db, { kickoffAt: minutesFromNow(-240), homeScore: 1, awayScore: 0 });
    const outcomeB = insertMatch(db, { kickoffAt: minutesFromNow(-180), homeScore: 3, awayScore: 1 });
    const outcomeC = insertMatch(db, { kickoffAt: minutesFromNow(-120), homeScore: 0, awayScore: 2 });

    // Zoé : 1 score exact = 3 points.
    predict(zoe, exactMatch, 2, 1);
    // Ana : 3 bonnes issues = 3 points (aucun score exact).
    predict(ana, outcomeA, 5, 0);
    predict(ana, outcomeB, 2, 0);
    predict(ana, outcomeC, 1, 3);

    const standings = service.build(leagueId);
    const zoeEntry = standings.find((row) => row.userId === zoe);
    const anaEntry = standings.find((row) => row.userId === ana);

    expect(zoeEntry?.points).toBe(3);
    expect(anaEntry?.points).toBe(3);
    expect(zoeEntry?.exactScores).toBe(1);
    expect(anaEntry?.exactScores).toBe(0);
    expect(zoeEntry!.rank).toBeLessThan(anaEntry!.rank);
  });

  it('classe par points décroissants', () => {
    const alice = insertUser(db, { name: 'Alice' });
    const bob = insertUser(db, { name: 'Bob' });
    addMember(db, leagueId, alice);
    addMember(db, leagueId, bob);

    const match = insertMatch(db, { kickoffAt: minutesFromNow(-200), homeScore: 2, awayScore: 2 });
    predict(alice, match, 2, 2); // 3 pts
    predict(bob, match, 3, 1); // 0 pt

    const standings = service.build(leagueId);
    expect(standings[0].userId).toBe(alice);
    expect(standings[0].rank).toBe(1);
  });

  it('ignore les pronostics des joueurs qui ne sont pas membres de la ligue', () => {
    const alice = insertUser(db, { name: 'Alice' });
    const outsider = insertUser(db, { name: 'Hors ligue' });
    addMember(db, leagueId, alice);

    const match = insertMatch(db, { kickoffAt: minutesFromNow(-200), homeScore: 1, awayScore: 0 });
    predict(outsider, match, 1, 0);

    const standings = service.build(leagueId);
    expect(standings.map((row) => row.userId)).not.toContain(outsider);
    expect(standings.every((row) => row.points === 0)).toBe(true);
  });

  it('donne le même rang aux joueurs totalement à égalité', () => {
    const alice = insertUser(db, { name: 'Alice' });
    const bob = insertUser(db, { name: 'Bob' });
    addMember(db, leagueId, alice);
    addMember(db, leagueId, bob);

    const match = insertMatch(db, { kickoffAt: minutesFromNow(-200), homeScore: 3, awayScore: 0 });
    predict(alice, match, 3, 0);
    predict(bob, match, 3, 0);

    const standings = service.build(leagueId).filter((row) => row.userId === alice || row.userId === bob);
    expect(standings.map((row) => row.rank)).toEqual([1, 1]);
  });
});
