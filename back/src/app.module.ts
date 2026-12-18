import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';
import { DatabaseModule } from './database/database.module.js';
import { AuthModule } from './auth/auth.module.js';
import { LeaguesModule } from './leagues/leagues.module.js';
import { MatchesModule } from './matches/matches.module.js';

@Module({
  imports: [
    // Single source of truth: the .env at the repo root (this process runs from back/).
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../.env'],
      cache: true,
    }),
    DatabaseModule,
    AuthModule,
    LeaguesModule,
    MatchesModule,
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
