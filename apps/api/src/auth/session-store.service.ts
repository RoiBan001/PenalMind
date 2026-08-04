import { randomBytes } from 'crypto';
import { Injectable, OnModuleDestroy } from '@nestjs/common';
import type { SessionRecord } from './session.types';

const PURGE_INTERVAL_MS = 5 * 60 * 1000;
const SESSION_ABSOLUTE_TTL_MS = 12 * 60 * 60 * 1000;

@Injectable()
export class SessionStoreService implements OnModuleDestroy {
  private readonly sessions = new Map<string, SessionRecord>();
  private readonly purgeInterval = setInterval(
    () => this.purgeExpired(),
    PURGE_INTERVAL_MS,
  );

  create(record: SessionRecord): string {
    const id = randomBytes(32).toString('hex');
    this.sessions.set(id, record);
    return id;
  }

  get(id: string): SessionRecord | undefined {
    return this.sessions.get(id);
  }

  update(id: string, patch: Partial<SessionRecord>): void {
    const existing = this.sessions.get(id);
    if (!existing) return;
    this.sessions.set(id, { ...existing, ...patch });
  }

  delete(id: string): void {
    this.sessions.delete(id);
  }

  private purgeExpired(): void {
    const now = Date.now();
    for (const [id, session] of this.sessions) {
      if (now - session.createdAt > SESSION_ABSOLUTE_TTL_MS) {
        this.sessions.delete(id);
      }
    }
  }

  onModuleDestroy(): void {
    clearInterval(this.purgeInterval);
  }
}
