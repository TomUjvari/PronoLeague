import { BadRequestException, ForbiddenException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { MatchesService } from './matches.service.js';
import {
  createTestDb,
  insertMatch,
  insertUser,
  minutesFromNow,
} from '../../test/support/test-database.js';
import type { DatabaseService } from '../database/database.service.js';

describe('MatchesService', () => {
  let db: DatabaseService;
  let service: MatchesService;
  let userId: number;

  beforeEach(() => {
    db = createTestDb();
    service = new MatchesService(db);
    userId = insertUser(db, { name: 'Camille' });
  });

  describe('R5 — un seul pronostic par match, modifiable', () => {
    it('crée un pronostic puis le met à jour sans doublon', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(60) });

      service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 0 });
      service.upsertPrediction(userId, matchId, { homeScore: 2, awayScore: 2 });

      const rows = db.all<{ home_score: number; away_score: number }>(
        'SELECT home_score, away_score FROM predictions WHERE user_id = ? AND match_id = ?',
        [userId, matchId],
      );

      expect(rows).toHaveLength(1);
      expect(rows[0]).toMatchObject({ home_score: 2, away_score: 2 });
    });

    it('renvoie le pronostic du joueur dans la vue du match', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(60) });
      service.upsertPrediction(userId, matchId, { homeScore: 3, awayScore: 1 });

      const match = service.getForUser(matchId, userId);
      expect(match.myPrediction).toMatchObject({ homeScore: 3, awayScore: 1 });
      expect(match.predictionOpen).toBe(true);
    });
  });

  describe('R4 — pronostic accepté uniquement strictement avant le coup d’envoi', () => {
    it('refuse un pronostic sur un match déjà commencé', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(-1) });

      expect(() => service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 0 })).toThrow(
        BadRequestException,
      );
    });

    it('refuse la modification après le coup d’envoi', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(60) });
      service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 0 });

      // Simule le passage du coup d'envoi.
      db.run('UPDATE matches SET kickoff_at = ? WHERE id = ?', [minutesFromNow(-1), matchId]);

      expect(() => service.upsertPrediction(userId, matchId, { homeScore: 5, awayScore: 5 })).toThrow(
        BadRequestException,
      );
    });

    it('refuse un pronostic à l’instant exact du coup d’envoi', () => {
      const matchId = insertMatch(db, { kickoffAt: new Date().toISOString() });

      expect(service.getForUser(matchId, userId).predictionOpen).toBe(false);
      expect(() => service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 0 })).toThrow(
        BadRequestException,
      );
    });

    it('accepte le pronostic une minute avant le coup d’envoi', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(1) });
      expect(() => service.upsertPrediction(userId, matchId, { homeScore: 0, awayScore: 0 })).not.toThrow();
    });

    it('compare les dates en instants absolus (UTC), quel que soit le fuseau fourni', () => {
      // 20:00+02:00 = 18:00Z, toujours dans le futur → ouvert.
      const futureOffset = insertMatch(db, { kickoffAt: '2999-01-01T20:00:00+02:00' });
      expect(service.getForUser(futureOffset, userId).predictionOpen).toBe(true);

      // Même heure locale mais dans le passé en UTC → fermé.
      const pastOffset = insertMatch(db, { kickoffAt: '2020-01-01T20:00:00+02:00' });
      expect(service.getForUser(pastOffset, userId).predictionOpen).toBe(false);
      expect(() => service.upsertPrediction(userId, pastOffset, { homeScore: 1, awayScore: 1 })).toThrow(
        BadRequestException,
      );
    });
  });

  describe('R7 — pronostics des autres masqués jusqu’au coup d’envoi', () => {
    it('refuse la consultation des pronostics avant le coup d’envoi', () => {
      const otherId = insertUser(db, { name: 'Sacha' });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(30) });
      service.upsertPrediction(otherId, matchId, { homeScore: 1, awayScore: 1 });

      expect(() => service.predictionsForMatch(matchId)).toThrow(ForbiddenException);
    });

    it('révèle les pronostics après le coup d’envoi', () => {
      const otherId = insertUser(db, { name: 'Sacha' });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(30) });
      service.upsertPrediction(otherId, matchId, { homeScore: 1, awayScore: 1 });

      db.run('UPDATE matches SET kickoff_at = ? WHERE id = ?', [minutesFromNow(-5), matchId]);

      const predictions = service.predictionsForMatch(matchId);
      expect(predictions).toHaveLength(1);
      expect(predictions[0]).toMatchObject({ name: 'Sacha', homeScore: 1, awayScore: 1 });
    });

    it('ajoute les points obtenus quand le résultat est saisi', () => {
      const otherId = insertUser(db, { name: 'Sacha' });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(30) });
      service.upsertPrediction(otherId, matchId, { homeScore: 2, awayScore: 1 });

      db.run('UPDATE matches SET kickoff_at = ?, home_score = 2, away_score = 1 WHERE id = ?', [
        minutesFromNow(-90),
        matchId,
      ]);

      const [prediction] = service.predictionsForMatch(matchId);
      expect(prediction.points).toBe(3);
      expect(prediction.exact).toBe(true);
    });

    it('révèle les pronostics dès que le résultat est connu, même avant le coup d’envoi', () => {
      const sacha = insertUser(db, { name: 'Sacha' });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(120) });
      service.upsertPrediction(sacha, matchId, { homeScore: 2, awayScore: 1 });

      const adminId = insertUser(db, { name: 'Admin', isAdmin: true });
      service.setResult(matchId, { homeScore: 2, awayScore: 1 }, adminId);

      const predictions = service.predictionsForMatch(matchId);
      expect(predictions).toHaveLength(1);
      expect(predictions[0]).toMatchObject({ name: 'Sacha', points: 3, exact: true });
    });
  });

  describe('résultat et points', () => {
    it('calcule les points du joueur une fois le résultat saisi', () => {
      const adminId = insertUser(db, { name: 'Admin', isAdmin: true });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(120) });
      service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 1 });

      const updated = service.setResult(matchId, { homeScore: 1, awayScore: 1 }, adminId);
      expect(updated.status).toBe('finished');

      const playerView = service.getForUser(matchId, userId);
      expect(playerView.myPrediction?.points).toBe(3);
      expect(playerView.myPrediction?.exact).toBe(true);
    });

    it('marque un match commencé sans résultat comme « live »', () => {
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(-10) });
      const match = service.getForUser(matchId, userId);
      expect(match.status).toBe('live');
      expect(match.predictionOpen).toBe(false);
    });

    it('ferme les pronostics dès que le résultat est connu', () => {
      const adminId = insertUser(db, { name: 'Admin', isAdmin: true });
      const matchId = insertMatch(db, { kickoffAt: minutesFromNow(120) });
      service.setResult(matchId, { homeScore: 1, awayScore: 0 }, adminId);

      const match = service.getForUser(matchId, userId);
      expect(match.predictionOpen).toBe(false);
      expect(() => service.upsertPrediction(userId, matchId, { homeScore: 1, awayScore: 0 })).toThrow(
        BadRequestException,
      );
    });
  });

  describe('listes', () => {
    it('ne liste que les matchs à venir pour le scope upcoming', () => {
      insertMatch(db, { kickoffAt: minutesFromNow(-120), homeScore: 1, awayScore: 0 });
      const future = insertMatch(db, { kickoffAt: minutesFromNow(90) });

      const matches = service.list('upcoming', userId);
      expect(matches.map((match) => match.id)).toEqual([future]);
    });

    it('ne liste que les matchs terminés pour le scope finished', () => {
      const finished = insertMatch(db, { kickoffAt: minutesFromNow(-180), homeScore: 2, awayScore: 2 });
      insertMatch(db, { kickoffAt: minutesFromNow(90) });

      const matches = service.list('finished', userId);
      expect(matches.map((match) => match.id)).toEqual([finished]);
    });
  });
});
