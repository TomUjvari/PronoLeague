import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { beforeEach, describe, expect, it } from 'vitest';
import { LeaguesService } from './leagues.service.js';
import { createTestDb, insertLeague, insertUser } from '../../test/support/test-database.js';
import type { DatabaseService } from '../database/database.service.js';

describe('LeaguesService', () => {
  let db: DatabaseService;
  let service: LeaguesService;
  let creatorId: number;

  beforeEach(() => {
    db = createTestDb();
    service = new LeaguesService(db);
    creatorId = insertUser(db, { name: 'Créateur' });
  });

  describe('création et code d’invitation', () => {
    it('crée une ligue avec un code unique et y inscrit le créateur', () => {
      const league = service.create(creatorId, { name: 'Les Copains' });

      expect(league.inviteCode).toHaveLength(8);
      expect(league.memberCount).toBe(1);
      expect(league.ownerId).toBe(creatorId);
    });

    it('génère des codes différents pour deux ligues', () => {
      const first = service.create(creatorId, { name: 'Ligue A' });
      const second = service.create(creatorId, { name: 'Ligue B' });

      expect(first.inviteCode).not.toBe(second.inviteCode);
    });

    it('ne liste que les ligues du joueur', () => {
      const otherId = insertUser(db, { name: 'Autre' });
      service.create(creatorId, { name: 'Ma ligue' });
      service.create(otherId, { name: 'La sienne' });

      const leagues = service.listForUser(creatorId);
      expect(leagues).toHaveLength(1);
      expect(leagues[0].name).toBe('Ma ligue');
    });
  });

  describe('rejoindre une ligue', () => {
    it('refuse un code inconnu', () => {
      expect(() => service.joinByCode(creatorId, { code: 'ZZZZZZZZ' })).toThrow(NotFoundException);
    });

    it('inscrit le joueur avec un code valide, sans tenir compte de la casse', () => {
      const league = service.create(creatorId, { name: 'Entre amis' });
      const friendId = insertUser(db, { name: 'Ami' });

      const joined = service.joinByCode(friendId, { code: league.inviteCode.toLowerCase() });

      expect(joined.id).toBe(league.id);
      expect(joined.memberCount).toBe(2);
    });

    it('reste idempotent quand le joueur est déjà membre', () => {
      const league = service.create(creatorId, { name: 'Déjà là' });
      service.joinByCode(creatorId, { code: league.inviteCode });

      expect(service.getForMember(creatorId, league.id).memberCount).toBe(1);
    });
  });

  describe('R6 — seuls les membres voient le classement de la ligue', () => {
    it('autorise un membre', () => {
      const leagueId = insertLeague(db, { ownerId: creatorId, code: 'MEMBRE01' });
      db.run('INSERT INTO league_members (league_id, user_id, joined_at) VALUES (?, ?, ?)', [
        leagueId,
        creatorId,
        new Date().toISOString(),
      ]);

      expect(service.getForMember(creatorId, leagueId).id).toBe(leagueId);
    });

    it('refuse un joueur qui n’est pas membre', () => {
      const leagueId = insertLeague(db, { ownerId: creatorId, code: 'PRIVE001' });
      const outsiderId = insertUser(db, { name: 'Intrus' });

      expect(() => service.getForMember(outsiderId, leagueId)).toThrow(ForbiddenException);
    });

    it('renvoie 404 sur une ligue inexistante', () => {
      expect(() => service.getForMember(creatorId, 9999)).toThrow(NotFoundException);
    });
  });
});
