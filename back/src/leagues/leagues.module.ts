import { Module } from '@nestjs/common';
import { LeaguesController } from './leagues.controller.js';
import { LeaguesService } from './leagues.service.js';
import { StandingsService } from './standings.service.js';

@Module({
  controllers: [LeaguesController],
  providers: [LeaguesService, StandingsService],
  exports: [LeaguesService, StandingsService],
})
export class LeaguesModule {}
