import { Body, Controller, Get, Param, ParseIntPipe, Post, UseGuards } from '@nestjs/common';
import { LeaguesService } from './leagues.service.js';
import { StandingsService } from './standings.service.js';
import { CreateLeagueDto } from './dto/create-league.dto.js';
import { JoinLeagueDto } from './dto/join-league.dto.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import type { AuthUser } from '../common/auth-user.js';

@Controller('leagues')
@UseGuards(JwtAuthGuard)
export class LeaguesController {
  constructor(
    private readonly leagues: LeaguesService,
    private readonly standings: StandingsService,
  ) {}

  @Get()
  list(@CurrentUser() user: AuthUser) {
    return { leagues: this.leagues.listForUser(user.id) };
  }

  @Post()
  create(@CurrentUser() user: AuthUser, @Body() dto: CreateLeagueDto) {
    return { league: this.leagues.create(user.id, dto) };
  }

  @Post('join')
  join(@CurrentUser() user: AuthUser, @Body() dto: JoinLeagueDto) {
    return { league: this.leagues.joinByCode(user.id, dto) };
  }

  @Get(':id')
  detail(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return { league: this.leagues.getForMember(user.id, id) };
  }

  /** R6 — only members can see the standings. */
  @Get(':id/standings')
  leaderboard(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    const league = this.leagues.getForMember(user.id, id);
    return { league, standings: this.standings.build(id) };
  }
}
