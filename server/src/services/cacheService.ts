import { store } from '../config/redis.js';

const OVERVIEW_CACHE_KEY = 'cache:admin:overview:v1';
const OVERVIEW_TTL_SECONDS = 15;

export async function getCachedOverview<T>(loader: () => Promise<T>): Promise<T> {
  const cached = await store.get(OVERVIEW_CACHE_KEY);
  if (cached) {
    return JSON.parse(cached) as T;
  }
  const fresh = await loader();
  await store.setEx(OVERVIEW_CACHE_KEY, OVERVIEW_TTL_SECONDS, JSON.stringify(fresh));
  return fresh;
}

export async function invalidateOverviewCache(): Promise<void> {
  await store.del(OVERVIEW_CACHE_KEY);
}
