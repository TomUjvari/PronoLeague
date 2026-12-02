import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { AppController } from './app.controller.js';
import { AppService } from './app.service.js';

@Module({
  imports: [
    // Single source of truth: the .env at the repo root (this process runs from back/).
    ConfigModule.forRoot({
      isGlobal: true,
      envFilePath: ['../.env'],
      cache: true,
    }),
  ],
  controllers: [AppController],
  providers: [AppService],
})
export class AppModule {}
