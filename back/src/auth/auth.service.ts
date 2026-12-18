import {
  ConflictException,
  Injectable,
  Logger,
  OnModuleInit,
  UnauthorizedException,
} from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { JwtService } from '@nestjs/jwt';
import { DatabaseService } from '../database/database.service.js';
import { hashPassword, verifyPassword } from './password.js';
import type { LoginDto } from './dto/login.dto.js';
import type { RegisterDto } from './dto/register.dto.js';
import type { JwtPayload } from '../common/auth-user.js';

export interface PublicUser {
  id: number;
  email: string;
  name: string;
  isAdmin: boolean;
  createdAt: string;
}

interface UserRow {
  id: number;
  email: string;
  name: string;
  password_hash: string;
  is_admin: number;
  created_at: string;
}

function toPublicUser(row: UserRow): PublicUser {
  return {
    id: row.id,
    email: row.email,
    name: row.name,
    isAdmin: row.is_admin === 1,
    createdAt: row.created_at,
  };
}

@Injectable()
export class AuthService implements OnModuleInit {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly jwt: JwtService,
    private readonly config: ConfigService,
  ) {}

  onModuleInit(): void {
    this.ensureBootstrapAdmin();
  }

  /**
   * Creates the admin account declared in the root .env if it does not exist yet.
   * Without an admin nobody can create matches or enter results.
   */
  private ensureBootstrapAdmin(): void {
    const email = (this.config.get<string>('ADMIN_EMAIL') ?? '').trim().toLowerCase();
    const password = this.config.get<string>('ADMIN_PASSWORD') ?? '';
    if (!email || !password) return;

    const existing = this.db.get<{ id: number }>('SELECT id FROM users WHERE email = ?', [email]);
    if (existing) return;

    this.db.run(
      'INSERT INTO users (email, name, password_hash, is_admin, created_at) VALUES (?, ?, ?, 1, ?)',
      [email, this.config.get<string>('ADMIN_NAME') ?? 'Administrateur', hashPassword(password), new Date().toISOString()],
    );
    this.logger.log(`Compte administrateur créé pour ${email}`);
  }

  register(dto: RegisterDto): PublicUser {
    const email = dto.email.trim().toLowerCase();
    const existing = this.db.get<{ id: number }>('SELECT id FROM users WHERE email = ?', [email]);

    if (existing) {
      throw new ConflictException('Un compte existe déjà avec cette adresse e-mail.');
    }

    const { lastInsertRowid } = this.db.run(
      'INSERT INTO users (email, name, password_hash, is_admin, created_at) VALUES (?, ?, ?, 0, ?)',
      [email, dto.name.trim(), hashPassword(dto.password), new Date().toISOString()],
    );

    const user = this.db.get<UserRow>('SELECT * FROM users WHERE id = ?', [lastInsertRowid]);
    if (!user) throw new ConflictException("Impossible de créer le compte.");
    return toPublicUser(user);
  }

  login(dto: LoginDto): PublicUser {
    const email = dto.email.trim().toLowerCase();
    const user = this.db.get<UserRow>('SELECT * FROM users WHERE email = ?', [email]);

    if (!user || !verifyPassword(dto.password, user.password_hash)) {
      throw new UnauthorizedException('E-mail ou mot de passe incorrect.');
    }

    return toPublicUser(user);
  }

  findById(id: number): PublicUser | null {
    const user = this.db.get<UserRow>('SELECT * FROM users WHERE id = ?', [id]);
    return user ? toPublicUser(user) : null;
  }

  issueToken(user: PublicUser): string {
    const payload: JwtPayload = {
      sub: user.id,
      email: user.email,
      name: user.name,
      isAdmin: user.isAdmin,
    };
    return this.jwt.sign(payload);
  }
}
