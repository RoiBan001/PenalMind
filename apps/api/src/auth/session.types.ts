export interface SessionRecord {
  sub: string;
  username: string;
  name?: string;
  email?: string;
  roles: string[];
  accessToken: string;
  refreshToken?: string;
  idToken: string;
  expiresAt: number;
  createdAt: number;
}

export type AuthenticatedUser = Omit<
  SessionRecord,
  'accessToken' | 'refreshToken' | 'idToken' | 'expiresAt' | 'createdAt'
>;
