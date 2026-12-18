/** Authenticated caller, attached to the request by JwtAuthGuard. */
export interface AuthUser {
  id: number;
  email: string;
  name: string;
  isAdmin: boolean;
}

/** JWT payload (`sub` = user id). */
export interface JwtPayload {
  sub: number;
  email: string;
  name: string;
  isAdmin: boolean;
}
