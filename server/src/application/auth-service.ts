import { ConflictError, UnauthorizedError } from "../domain/errors.js";
import { toPublicUser, type PublicUser, type User } from "../domain/models.js";
import type {
  PasswordHasher,
  SessionRepository,
  TokenGenerator,
  UserRepository,
} from "./ports.js";

export interface RegisterInput {
  username: string;
  email: string;
  password: string;
}

export interface LoginInput {
  email: string;
  password: string;
}

export interface SessionResult {
  token: string;
  user: PublicUser;
}

interface AuthServiceDeps {
  users: UserRepository;
  sessions: SessionRepository;
  passwordHasher: PasswordHasher;
  tokens: TokenGenerator;
  sessionDurationMs: number;
}

export class AuthService {
  constructor(private readonly deps: AuthServiceDeps) {}

  async register(input: RegisterInput): Promise<SessionResult> {
    const email = input.email.trim().toLowerCase();
    const username = input.username.trim().toLowerCase();

    if (await this.deps.users.findByEmail(email)) {
      throw new ConflictError("Un compte existe déjà avec cet email.", {
        email: "Cet email est déjà utilisé.",
      });
    }

    if (await this.deps.users.findByUsername(username)) {
      throw new ConflictError("Ce nom de créateur est déjà pris.", {
        username: "Ce pseudo est déjà utilisé.",
      });
    }

    const passwordHash = await this.deps.passwordHasher.hash(input.password);
    const user = await this.deps.users.create({
      email,
      username,
      passwordHash,
      displayName: input.username.trim(),
    });

    return this.issueSession(user);
  }

  async login(input: LoginInput): Promise<SessionResult> {
    const user = await this.deps.users.findByEmail(input.email.trim().toLowerCase());
    const passwordOk = user
      ? await this.deps.passwordHasher.verify(input.password, user.passwordHash)
      : false;

    if (!user || !passwordOk) {
      throw new UnauthorizedError("Email ou mot de passe incorrect.");
    }

    return this.issueSession(user);
  }

  async logout(token?: string): Promise<void> {
    if (!token) return;
    await this.deps.sessions.deleteByTokenHash(this.deps.tokens.hash(token));
  }

  async resolve(token?: string): Promise<PublicUser | null> {
    if (!token) return null;

    const session = await this.deps.sessions.findValidByTokenHash(
      this.deps.tokens.hash(token),
      new Date(),
    );
    if (!session) return null;

    const user = await this.deps.users.findById(session.userId);
    return user ? toPublicUser(user) : null;
  }

  private async issueSession(user: User): Promise<SessionResult> {
    const token = this.deps.tokens.generate();

    await this.deps.sessions.create({
      tokenHash: this.deps.tokens.hash(token),
      userId: user.id,
      expiresAt: new Date(Date.now() + this.deps.sessionDurationMs),
    });

    return { token, user: toPublicUser(user) };
  }
}
