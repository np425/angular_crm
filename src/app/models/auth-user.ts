export interface AuthUser {
  email: string;
  userId: string;
  token: string;
  /** Token expiry time in milliseconds since epoch. */
  expiresAt: number;
}
