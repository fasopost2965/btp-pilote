// useOfflineSync — cœur de la stratégie offline-first BTP Pilote
// Queue locale IndexedDB + retry exponential backoff + sync auto à la reconnexion

import { useCallback, useEffect, useRef, useState } from 'react';
import { v4 as uuidv4 } from 'uuid';
import {
  QueuedAction,
  addToQueue, getPendingActions, markFailed, markSynced, markUploading,
} from '../services/db';
import api from '../services/api';
import { buildConflictMessage, isConflictError, resolveConflict } from './useConflictResolution';

export type GlobalSyncState = 'synced' | 'pending' | 'uploading' | 'failed' | 'offline';

const MAX_ATTEMPTS = 5;

export function backoffDelay(attempt: number): number {
  return Math.min(Math.pow(2, attempt) * 1000, 16_000);
}

type AxiosLike = { response?: { status: number; data?: Record<string, unknown> } };

async function executeAction(action: QueuedAction): Promise<void> {
  const req = { method: action.method, url: action.endpoint, data: action.payload, headers: { 'Idempotency-Key': action.idempotency_key } };
  try {
    await api.request(req);
  } catch (err: unknown) {
    const { status, data: serverData } = (err as AxiosLike).response ?? {};
    if (status && isConflictError(status)) {
      const merged = resolveConflict(action.payload as Record<string, unknown>, serverData);
      await api.request({ ...req, data: merged });
      console.warn(buildConflictMessage(action.action_type));
      return;
    }
    throw err;
  }
}

export function useOfflineSync() {
  const [isOnline, setIsOnline]       = useState(navigator.onLine);
  const [syncState, setSyncState]     = useState<GlobalSyncState>(navigator.onLine ? 'synced' : 'offline');
  const [pendingCount, setPendingCount] = useState(0);
  const isSyncing = useRef(false);

  // Écoute la connexion réseau
  useEffect(() => {
    const onOnline  = () => { setIsOnline(true);  setSyncState('pending'); };
    const onOffline = () => { setIsOnline(false); setSyncState('offline'); };

    window.addEventListener('online',  onOnline);
    window.addEventListener('offline', onOffline);
    return () => {
      window.removeEventListener('online',  onOnline);
      window.removeEventListener('offline', onOffline);
    };
  }, []);

  // Sync auto à la reconnexion
  useEffect(() => {
    if (isOnline) {
      syncQueue();
    }
  }, [isOnline]);

  const syncQueue = useCallback(async () => {
    if (isSyncing.current || !navigator.onLine) return;

    const pending = await getPendingActions();
    if (pending.length === 0) {
      setSyncState('synced');
      setPendingCount(0);
      return;
    }

    isSyncing.current = true;
    setSyncState('uploading');
    setPendingCount(pending.length);

    for (const action of pending) {
      if (action.attempts >= MAX_ATTEMPTS) {
        await markFailed(action.id!, 'Max tentatives atteintes');
        continue;
      }

      // Backoff : attend avant de réessayer si déjà échoué
      if (action.attempts > 0) {
        await new Promise(r => setTimeout(r, backoffDelay(action.attempts)));
      }

      await markUploading(action.id!);

      try {
        await executeAction(action);
        await markSynced(action.id!);
      } catch (err: unknown) {
        const message = err instanceof Error ? err.message : 'Erreur réseau';
        await markFailed(action.id!, message);
      }
    }

    const stillPending = await getPendingActions();
    isSyncing.current = false;

    if (stillPending.length === 0) {
      setSyncState('synced');
      setPendingCount(0);
    } else {
      setSyncState('failed');
      setPendingCount(stillPending.length);
    }
  }, []);

  // Enfile une action terrain et sync si online
  const enqueue = useCallback(async (
    actionType: string,
    journalId: string,
    endpoint: string,
    method: 'POST' | 'PATCH',
    payload: Record<string, unknown>,
  ): Promise<string> => {
    const idempotency_key = uuidv4();

    await addToQueue({
      action_type: actionType,
      journal_id:  journalId,
      endpoint,
      method,
      payload,
      idempotency_key,
    });

    setPendingCount(c => c + 1);
    setSyncState('pending');

    if (navigator.onLine) {
      setTimeout(() => syncQueue(), 100);
    }

    return idempotency_key;
  }, [syncQueue]);

  return { isOnline, syncState, pendingCount, enqueue, syncQueue };
}
