// IndexedDB via Dexie — offline queue & cache pour BTP Pilote

import Dexie, { Table } from 'dexie';

export type SyncStatus = 'pending' | 'uploading' | 'synced' | 'failed';

export interface QueuedAction {
  id?: number;
  action_type: string;       // 'attendance', 'photo', 'incident', 'close_journal'
  journal_id: string;
  endpoint: string;
  method: 'POST' | 'PATCH' | 'PUT';
  payload: Record<string, unknown>;
  idempotency_key: string;
  status: SyncStatus;
  attempts: number;
  last_error?: string;
  created_at: number;        // timestamp ms
  synced_at?: number;
}

export interface CachedData {
  key: string;               // ex: 'journal:uuid'
  data: unknown;
  expires_at: number;        // timestamp ms
}

class BTPDatabase extends Dexie {
  actions_queue!: Table<QueuedAction, number>;
  cached_data!:   Table<CachedData, string>;

  constructor() {
    super('btp_pilote_v1');

    this.version(1).stores({
      actions_queue: '++id, status, journal_id, idempotency_key, created_at',
      cached_data:   'key, expires_at',
    });
  }
}

export const db = new BTPDatabase();

// Helpers

export async function addToQueue(action: Omit<QueuedAction, 'id' | 'created_at' | 'attempts' | 'status'>): Promise<number> {
  return db.actions_queue.add({
    ...action,
    status:     'pending',
    attempts:   0,
    created_at: Date.now(),
  });
}

export async function getPendingActions(): Promise<QueuedAction[]> {
  return db.actions_queue
    .where('status')
    .anyOf(['pending', 'failed'])
    .toArray();
}

export async function markSynced(id: number): Promise<void> {
  await db.actions_queue.update(id, { status: 'synced', synced_at: Date.now() });
}

export async function markFailed(id: number, error: string): Promise<void> {
  await db.actions_queue
    .where('id').equals(id)
    .modify(a => {
      a.status     = 'failed';
      a.attempts   = (a.attempts ?? 0) + 1;
      a.last_error = error;
    });
}

export async function markUploading(id: number): Promise<void> {
  await db.actions_queue.update(id, { status: 'uploading' });
}

export async function getCachedData<T>(key: string): Promise<T | null> {
  const entry = await db.cached_data.get(key);
  if (!entry) return null;
  if (entry.expires_at < Date.now()) {
    await db.cached_data.delete(key);
    return null;
  }
  return entry.data as T;
}

export async function setCachedData(key: string, data: unknown, ttlMs = 5 * 60 * 1000): Promise<void> {
  await db.cached_data.put({ key, data, expires_at: Date.now() + ttlMs });
}

export async function cleanupSynced(): Promise<void> {
  const sevenDaysAgo = Date.now() - 7 * 24 * 60 * 60 * 1000;
  await db.actions_queue
    .where('status').equals('synced')
    .and(a => (a.synced_at ?? 0) < sevenDaysAgo)
    .delete();
}

// Vérifie le quota : max 100 actions pending, alerte si > 40MB
export async function checkStorageQuota(): Promise<{ count: number; overLimit: boolean }> {
  const MAX_ACTIONS = 100;
  const count = await db.actions_queue.where('status').anyOf(['pending', 'failed']).count();
  const overLimit = count >= MAX_ACTIONS;

  if (overLimit) {
    const purgeCount = count - MAX_ACTIONS + 10;
    const toDelete = await db.actions_queue
      .orderBy('created_at')
      .filter(a => a.status === 'failed')
      .limit(purgeCount)
      .primaryKeys();
    await db.actions_queue.bulkDelete(toDelete as number[]);
  }

  return { count, overLimit };
}
