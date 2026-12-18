import { ConflictException, UnauthorizedException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { beforeEach, describe, expect, it } from 'vitest';
import { AuthService } from './auth.service.js';
import { verifyPassword } from './password.js';
import { createTestDb } from '../../test/support/test-database.js';
import type { DatabaseService } from '../database/database.service.js';

describe('AuthService', () => {
  let db: DatabaseService;
  let service: AuthService;

  beforeEach(() => {
    db = createTestDb();
    const config = { get: () => undefined } as unknown as ConfigService;
    service = new AuthService(db, new JwtService({ secret: 'test-secret' }), config);
  });

  it('inscrit un joueur et hache son mot de passe', () => {
    const user = service.register({
      email: 'Camille@Example.com',
      name: 'Camille',
      password: 'motdepasse123',
    });

    expect(user.email).toBe('camille@example.com');
    expect(user.isAdmin).toBe(false);

    const row = db.get<{ password_hash: string }>('SELECT password_hash FROM users WHERE id = ?', [
      user.id,
    ]);
    expect(row?.password_hash).not.toContain('motdepasse123');
    expect(verifyPassword('motdepasse123', row?.password_hash ?? '')).toBe(true);
  });

  it('refuse une seconde inscription avec le même e-mail', () => {
    service.register({ email: 'same@example.com', name: 'Un', password: 'motdepasse123' });

    expect(() =>
      service.register({ email: 'same@example.com', name: 'Deux', password: 'motdepasse456' }),
    ).toThrow(ConflictException);
  });

  it('connecte un joueur avec les bons identifiants', () => {
    service.register({ email: 'login@example.com', name: 'Login', password: 'motdepasse123' });

    const user = service.login({ email: 'login@example.com', password: 'motdepasse123' });
    expect(user.email).toBe('login@example.com');
  });

  it('refuse un mauvais mot de passe', () => {
    service.register({ email: 'wrong@example.com', name: 'Wrong', password: 'motdepasse123' });

    expect(() => service.login({ email: 'wrong@example.com', password: 'nope' })).toThrow(
      UnauthorizedException,
    );
  });

  it('refuse un compte inconnu', () => {
    expect(() => service.login({ email: 'ghost@example.com', password: 'motdepasse123' })).toThrow(
      UnauthorizedException,
    );
  });

  it('émet un jeton vérifiable contenant l’identité du joueur', () => {
    const user = service.register({ email: 'jwt@example.com', name: 'Jwt', password: 'motdepasse123' });
    const token = service.issueToken(user);
    const payload = new JwtService({ secret: 'test-secret' }).verify(token) as {
      sub: number;
      email: string;
    };

    expect(payload.sub).toBe(user.id);
    expect(payload.email).toBe('jwt@example.com');
  });

  it('crée l’administrateur déclaré dans la configuration au démarrage', () => {
    const config = {
      get: (key: string) => {
        if (key === 'ADMIN_EMAIL') return 'boss@example.com';
        if (key === 'ADMIN_PASSWORD') return 'motdepasse123';
        if (key === 'ADMIN_NAME') return 'Boss';
        return undefined;
      },
    } as unknown as ConfigService;

    const bootstrapped = new AuthService(db, new JwtService({ secret: 'test-secret' }), config);
    bootstrapped.onModuleInit();

    const admin = bootstrapped.login({ email: 'boss@example.com', password: 'motdepasse123' });
    expect(admin.isAdmin).toBe(true);
  });
});
