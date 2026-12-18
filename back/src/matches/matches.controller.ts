import {
  Body,
  Controller,
  Get,
  Param,
  ParseIntPipe,
  Post,
  Put,
  Query,
  UseGuards,
} from '@nestjs/common';
import { MatchesService } from './matches.service.js';
import type { MatchScope } from './matches.service.js';
import { CreateMatchDto } from './dto/create-match.dto.js';
import { SetResultDto } from './dto/set-result.dto.js';
import { UpsertPredictionDto } from './dto/upsert-prediction.dto.js';
import { JwtAuthGuard } from '../common/jwt-auth.guard.js';
import { AdminGuard } from '../common/admin.guard.js';
import { CurrentUser } from '../common/current-user.decorator.js';
import type { AuthUser } from '../common/auth-user.js';

@Controller('matches')
@UseGuards(JwtAuthGuard)
export class MatchesController {
  constructor(private readonly matches: MatchesService) {}

  @Get()
  list(@CurrentUser() user: AuthUser, @Query('scope') scope?: string) {
    const normalized: MatchScope =
      scope === 'finished' || scope === 'all' ? scope : 'upcoming';
    return { matches: this.matches.list(normalized, user.id) };
  }

  @Get(':id')
  detail(@CurrentUser() user: AuthUser, @Param('id', ParseIntPipe) id: number) {
    return { match: this.matches.getForUser(id, user.id) };
  }

  /** R7 — 403 until kick-off. */
  @Get(':id/predictions')
  predictions(@Param('id', ParseIntPipe) id: number) {
    return { predictions: this.matches.predictionsForMatch(id) };
  }

  /** R4 + R5 — create or update the caller's prediction. */
  @Put(':id/prediction')
  predict(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpsertPredictionDto,
  ) {
    return { match: this.matches.upsertPrediction(user.id, id, dto) };
  }

  @Post()
  @UseGuards(AdminGuard)
  create(@Body() dto: CreateMatchDto) {
    return { match: this.matches.create(dto) };
  }

  @Post(':id/result')
  @UseGuards(AdminGuard)
  setResult(
    @CurrentUser() user: AuthUser,
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: SetResultDto,
  ) {
    return { match: this.matches.setResult(id, dto, user.id) };
  }
}
