import { INestApplication, ValidationPipe } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import request from 'supertest';
import type { App } from 'supertest/types.js';
import { afterAll, beforeAll, describe, expect, it } from 'vitest';
import { AppModule } from './../src/app.module.js';

// Throwaway database + bootstrap admin, set before the module reads the config.
process.env.DB_PATH = ':memory:';
process.env.ADMIN_EMAIL = 'admin@test.local';
process.env.ADMIN_PASSWORD = 'adminpassword';
process.env.ADMIN_NAME = 'Admin Test';
process.env.JWT_SECRET = 'e2e-secret';

describe('PronoLeague (e2e)', () => {
  let app: INestApplication<App>;
  let server: App;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    app.useGlobalPipes(new ValidationPipe({ whitelist: true, transform: true }));
    await app.init();
    server = app.getHttpServer();
  });

  afterAll(async () => {
    await app.close();
  });

  it('parcours complet : inscription, ligue, pronostic, résultat, classement', async () => {
    const camille = request.agent(server);
    const sacha = request.agent(server);
    const admin = request.agent(server);

    // --- inscription ---
    const register = await camille
      .post('/api/auth/register')
      .send({ email: 'camille@test.local', name: 'Camille', password: 'motdepasse123' })
      .expect(201);
    expect(register.body.user.email).toBe('camille@test.local');

    await sacha
      .post('/api/auth/register')
      .send({ email: 'sacha@test.local', name: 'Sacha', password: 'motdepasse123' })
      .expect(201);

    const me = await camille.get('/api/auth/me').expect(200);
    expect(me.body.user.name).toBe('Camille');

    // --- ligue + code d'invitation ---
    const created = await camille.post('/api/leagues').send({ name: 'Les Copains' }).expect(201);
    const leagueId: number = created.body.league.id;
    const inviteCode: string = created.body.league.inviteCode;
    expect(inviteCode).toHaveLength(8);

    await sacha.post('/api/leagues/join').send({ code: inviteCode }).expect(201);

    // --- admin : création d'un match ---
    await admin
      .post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'adminpassword' })
      .expect(200);

    const kickoff = new Date(Date.now() + 2000).toISOString();
    const matchResponse = await admin
      .post('/api/matches')
      .send({ competition: 'Ligue 1', homeTeam: 'PSG', awayTeam: 'OM', kickoffAt: kickoff })
      .expect(201);
    const matchId: number = matchResponse.body.match.id;

    // --- pronostics (R4 : accepté tant que le coup d'envoi n'a pas eu lieu) ---
    await camille
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 2, awayScore: 1 })
      .expect(200);

    // R7 : les pronostics des autres restent masqués avant le coup d'envoi.
    await sacha.get(`/api/matches/${matchId}/predictions`).expect(403);

    // Laisse passer le coup d'envoi : les pronostics deviennent consultables (R7).
    await new Promise((resolve) => setTimeout(resolve, 2500));

    const visible = await camille.get(`/api/matches/${matchId}/predictions`).expect(200);
    expect(visible.body.predictions[0]).toMatchObject({ name: 'Camille', points: null });

    // R4 : impossible de pronostiquer après le coup d'envoi.
    await sacha
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 0, awayScore: 0 })
      .expect(400);

    // --- résultat saisi par l'administrateur ---
    await admin
      .post(`/api/matches/${matchId}/result`)
      .send({ homeScore: 2, awayScore: 1 })
      .expect(201);

    // --- classement ---
    const standings = await camille.get(`/api/leagues/${leagueId}/standings`).expect(200);
    const camilleEntry = standings.body.standings.find(
      (row: { name: string }) => row.name === 'Camille',
    );
    expect(camilleEntry.points).toBe(3);
    expect(camilleEntry.exactScores).toBe(1);
    expect(camilleEntry.rank).toBe(1);

    // --- pronostic visible et noté ---
    const scored = await camille.get(`/api/matches/${matchId}/predictions`).expect(200);
    expect(scored.body.predictions[0]).toMatchObject({ name: 'Camille', points: 3 });
  });

  it('R6 — un non-membre ne peut pas consulter le classement', async () => {
    const outsider = request.agent(server);
    await outsider
      .post('/api/auth/register')
      .send({ email: 'intrus@test.local', name: 'Intrus', password: 'motdepasse123' })
      .expect(201);

    const camille = request.agent(server);
    await camille
      .post('/api/auth/login')
      .send({ email: 'camille@test.local', password: 'motdepasse123' })
      .expect(200);

    const leagues = await camille.get('/api/leagues').expect(200);
    const leagueId = leagues.body.leagues[0].id;

    await outsider.get(`/api/leagues/${leagueId}/standings`).expect(403);
    await outsider.get(`/api/leagues/${leagueId}`).expect(403);
  });

  it('S4 — GET /health répond 200 avec { status: "ok" }', async () => {
    const response = await request(server).get('/api/health').expect(200);
    expect(response.body.status).toBe('ok');
  });

  it('S5 — GET /matches liste au moins 3 matchs à venir, coup d’envoi en UTC', async () => {
    const admin = request.agent(server);
    await admin
      .post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'adminpassword' })
      .expect(200);

    const kickoffs = [
      new Date(Date.now() + 86_400_000).toISOString(),
      new Date(Date.now() + 2 * 86_400_000).toISOString(),
      new Date(Date.now() + 3 * 86_400_000).toISOString(),
    ];
    for (const kickoffAt of kickoffs) {
      await admin
        .post('/api/matches')
        .send({
          competition: 'Ligue 1',
          homeTeam: 'Lens',
          awayTeam: 'Lille',
          kickoffAt,
        })
        .expect(201);
    }

    const player = request.agent(server);
    await player
      .post('/api/auth/login')
      .send({ email: 'camille@test.local', password: 'motdepasse123' })
      .expect(200);

    const response = await player.get('/api/matches').expect(200);
    const upcoming: { homeTeam: string; awayTeam: string; kickoffAt: string }[] =
      response.body.matches;

    expect(upcoming.length).toBeGreaterThanOrEqual(3);
    for (const match of upcoming.slice(0, 3)) {
      expect(match.homeTeam).toBeTruthy();
      expect(match.awayTeam).toBeTruthy();
      // ISO 8601 en UTC : suffixe Z, relu à l'identique par Date.
      expect(match.kickoffAt).toMatch(/^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}\.\d{3}Z$/);
      expect(new Date(match.kickoffAt).toISOString()).toBe(match.kickoffAt);
    }
  });

  it('valide les scores : refus d’un score négatif ou non entier (400)', async () => {
    const admin = request.agent(server);
    await admin
      .post('/api/auth/login')
      .send({ email: 'admin@test.local', password: 'adminpassword' })
      .expect(200);

    const created = await admin
      .post('/api/matches')
      .send({
        competition: 'Ligue 1',
        homeTeam: 'Nantes',
        awayTeam: 'Rennes',
        kickoffAt: new Date(Date.now() + 86_400_000).toISOString(),
      })
      .expect(201);
    const matchId: number = created.body.match.id;

    const player = request.agent(server);
    await player
      .post('/api/auth/login')
      .send({ email: 'camille@test.local', password: 'motdepasse123' })
      .expect(200);

    await player
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: -1, awayScore: 0 })
      .expect(400);
    await player
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 1.5, awayScore: 0 })
      .expect(400);
    await player
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 'deux', awayScore: 0 })
      .expect(400);
    await player
      .put(`/api/matches/${matchId}/prediction`)
      .send({ homeScore: 2, awayScore: 1 })
      .expect(200);
  });

  it('protège les routes non publiques', async () => {
    await request(server).get('/api/leagues').expect(401);
    await request(server).get('/api/matches').expect(401);
  });

  it('refuse la saisie de résultat à un joueur non administrateur', async () => {
    const player = request.agent(server);
    await player
      .post('/api/auth/login')
      .send({ email: 'sacha@test.local', password: 'motdepasse123' })
      .expect(200);

    const matches = await player.get('/api/matches?scope=all').expect(200);
    const matchId = matches.body.matches[0].id;

    await player.post(`/api/matches/${matchId}/result`).send({ homeScore: 0, awayScore: 0 }).expect(403);
  });
});
