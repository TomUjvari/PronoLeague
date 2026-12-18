import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { DatabaseService } from '../database/database.service.js';
import { generateInviteCode } from './invite-code.js';
import type { CreateLeagueDto } from './dto/create-league.dto.js';
import type { JoinLeagueDto } from './dto/join-league.dto.js';

export interface LeagueSummary {
  id: number;
  name: string;
  inviteCode: string;
  ownerId: number;
  memberCount: number;
  createdAt: string;
}

interface LeagueRow {
  id: number;
  name: string;
  invite_code: string;
  owner_id: number;
  created_at: string;
}

interface LeagueWithCount extends LeagueRow {
  member_count: number;
}

function toSummary(row: LeagueWithCount): LeagueSummary {
  return {
    id: row.id,
    name: row.name,
    inviteCode: row.invite_code,
    ownerId: row.owner_id,
    memberCount: row.member_count,
    createdAt: row.created_at,
  };
}

@Injectable()
export class LeaguesService {
  constructor(private readonly db: DatabaseService) {}

  create(userId: number, dto: CreateLeagueDto): LeagueSummary {
    return this.db.transaction(() => {
      const code = this.uniqueCode();
      const now = new Date().toISOString();

      const { lastInsertRowid } = this.db.run(
        'INSERT INTO leagues (name, invite_code, owner_id, created_at) VALUES (?, ?, ?, ?)',
        [dto.name.trim(), code, userId, now],
      );

      this.db.run('INSERT INTO league_members (league_id, user_id, joined_at) VALUES (?, ?, ?)', [
        lastInsertRowid,
        userId,
        now,
      ]);

      const league = this.db.get<LeagueWithCount>(
        `SELECT l.*, (SELECT COUNT(*) FROM league_members lm WHERE lm.league_id = l.id) AS member_count
         FROM leagues l WHERE l.id = ?`,
        [lastInsertRowid],
      );
      if (!league) throw new NotFoundException("La ligue n'a pas pu être créée.");
      return toSummary(league);
    });
  }

  listForUser(userId: number): LeagueSummary[] {
    const rows = this.db.all<LeagueWithCount>(
      `SELECT l.*, (SELECT COUNT(*) FROM league_members lm2 WHERE lm2.league_id = l.id) AS member_count
       FROM leagues l
       JOIN league_members lm ON lm.league_id = l.id
       WHERE lm.user_id = ?
       ORDER BY l.created_at DESC`,
      [userId],
    );
    return rows.map(toSummary);
  }

  joinByCode(userId: number, dto: JoinLeagueDto): LeagueSummary {
    const code = dto.code.trim().toUpperCase();
    const league = this.db.get<LeagueRow>('SELECT * FROM leagues WHERE invite_code = ?', [code]);

    if (!league) {
      throw new NotFoundException("Code d'invitation invalide.");
    }

    const alreadyMember = this.db.get<{ user_id: number }>(
      'SELECT user_id FROM league_members WHERE league_id = ? AND user_id = ?',
      [league.id, userId],
    );

    if (!alreadyMember) {
      this.db.run('INSERT INTO league_members (league_id, user_id, joined_at) VALUES (?, ?, ?)', [
        league.id,
        userId,
        new Date().toISOString(),
      ]);
    }

    return this.getForMember(userId, league.id);
  }

  /** League details, members only (R6). */
  getForMember(userId: number, leagueId: number): LeagueSummary {
    const row = this.db.get<LeagueWithCount>(
      `SELECT l.*, (SELECT COUNT(*) FROM league_members lm WHERE lm.league_id = l.id) AS member_count
       FROM leagues l WHERE l.id = ?`,
      [leagueId],
    );

    if (!row) {
      throw new NotFoundException("Cette ligue n'existe pas.");
    }

    const membership = this.db.get<{ user_id: number }>(
      'SELECT user_id FROM league_members WHERE league_id = ? AND user_id = ?',
      [leagueId, userId],
    );

    if (!membership) {
      throw new ForbiddenException(
        "Vous devez être membre de cette ligue pour accéder à son classement.",
      );
    }

    return toSummary(row);
  }

  memberIds(leagueId: number): number[] {
    return this.db
      .all<{ user_id: number }>('SELECT user_id FROM league_members WHERE league_id = ?', [leagueId])
      .map((row) => row.user_id);
  }

  private uniqueCode(): string {
    for (let attempt = 0; attempt < 20; attempt += 1) {
      const code = generateInviteCode();
      const clash = this.db.get<{ id: number }>('SELECT id FROM leagues WHERE invite_code = ?', [code]);
      if (!clash) return code;
    }
    throw new Error("Impossible de générer un code d'invitation unique.");
  }
}
