import { Redis } from 'ioredis';
import { env } from './env.js';

export interface KeyValueStore {
  get(key: string): Promise<string | null>;
  setEx(key: string, ttlSeconds: number, value: string): Promise<void>;
  del(key: string): Promise<void>;
  incrWithTtl(key: string, ttlSeconds: number): Promise<number>;
  ttl(key: string): Promise<number>;
  ping(): Promise<boolean>;
}

/**
 * In-memory fallback strictly for local dev when Redis is not running.
 */
class MemoryStore implements KeyValueStore {
  private map = new Map<string, { value: string; expiresAt: number }>();

  private cleanup(key: string) {
    const entry = this.map.get(key);
    if (entry && entry.expiresAt <= Date.now()) {
      this.map.delete(key);
      return null;
    }
    return entry || null;
  }

  async get(key: string): Promise<string | null> {
    return this.cleanup(key)?.value ?? null;
  }

  async setEx(key: string, ttlSeconds: number, value: string): Promise<void> {
    this.map.set(key, { value, expiresAt: Date.now() + ttlSeconds * 1000 });
  }

  async del(key: string): Promise<void> {
    this.map.delete(key);
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    const existing = this.cleanup(key);
    if (!existing) {
      await this.setEx(key, ttlSeconds, '1');
      return 1;
    }
    const next = Number(existing.value || '0') + 1;
    existing.value = String(next);
    return next;
  }

  async ttl(key: string): Promise<number> {
    const existing = this.cleanup(key);
    if (!existing) return -2;
    return Math.max(0, Math.ceil((existing.expiresAt - Date.now()) / 1000));
  }

  async ping(): Promise<boolean> {
    return true;
  }
}

class RedisBackedStore implements KeyValueStore {
  private client: Redis;

  constructor(url: string) {
    this.client = new Redis(url, {
      maxRetriesPerRequest: 2,
      enableReadyCheck: true,
      lazyConnect: false,
    });
    this.client.on('error', (err: Error) => {
      console.error('[Redis Error]', err.message);
    });
  }

  async get(key: string): Promise<string | null> {
    return this.client.get(key);
  }

  async setEx(key: string, ttlSeconds: number, value: string): Promise<void> {
    await this.client.set(key, value, 'EX', ttlSeconds);
  }

  async del(key: string): Promise<void> {
    await this.client.del(key);
  }

  async incrWithTtl(key: string, ttlSeconds: number): Promise<number> {
    const count = await this.client.incr(key);
    if (count === 1) {
      await this.client.expire(key, ttlSeconds);
    }
    return count;
  }

  async ttl(key: string): Promise<number> {
    return this.client.ttl(key);
  }

  async ping(): Promise<boolean> {
    const res = await this.client.ping();
    return res === 'PONG';
  }
}

function createStore(): KeyValueStore {
  if (env.redisUrl) {
    return new RedisBackedStore(env.redisUrl);
  }
  console.log('[Store] Redis disabled (REDIS_URL empty); using built-in in-memory store.');
  return new MemoryStore();
}

export const store: KeyValueStore = createStore();
