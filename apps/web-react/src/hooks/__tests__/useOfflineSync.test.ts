import { describe, it, expect, vi, beforeEach } from 'vitest';
import { renderHook, act } from '@testing-library/react';
import { useOfflineSync, backoffDelay } from '../useOfflineSync';

vi.mock('../../services/api', () => ({
  default: {
    request: vi.fn().mockResolvedValue({ data: {} }),
  },
}));

describe('useOfflineSync', () => {
  beforeEach(() => {
    vi.clearAllMocks();
    Object.defineProperty(navigator, 'onLine', { writable: true, value: true });
  });

  it('demarre en etat synced si online', () => {
    const { result } = renderHook(() => useOfflineSync());
    expect(result.current.syncState).toBe('synced');
    expect(result.current.isOnline).toBe(true);
  });

  it('passe en etat offline quand reseau coupe', () => {
    Object.defineProperty(navigator, 'onLine', { writable: true, value: false });
    const { result } = renderHook(() => useOfflineSync());
    expect(result.current.syncState).toBe('offline');
    expect(result.current.isOnline).toBe(false);
  });

  it('enqueue ajoute une action et incremente pendingCount', async () => {
    const { result } = renderHook(() => useOfflineSync());

    await act(async () => {
      await result.current.enqueue(
        'attendance',
        'journal-123',
        '/journals/journal-123/attendance',
        'POST',
        { ouvrier_name: 'Hassan', heure_arrivee: '08:00' },
      );
    });

    expect(result.current.pendingCount).toBeGreaterThan(0);
  });

  it('syncQueue reset pendingCount a 0 si queue vide', async () => {
    const { result } = renderHook(() => useOfflineSync());

    await act(async () => {
      await result.current.syncQueue();
    });

    expect(result.current.syncState).toBe('synced');
    expect(result.current.pendingCount).toBe(0);
  });

  it('enqueue retourne un idempotency_key', async () => {
    const { result } = renderHook(() => useOfflineSync());
    let key = '';

    await act(async () => {
      key = await result.current.enqueue('photo', 'j1', '/journals/j1/photos', 'POST', {});
    });

    expect(key).toBeTruthy();
    expect(typeof key).toBe('string');
  });

  it('backoffDelay calcule correctement : 1s 2s 4s 8s 16s', () => {
    expect(backoffDelay(0)).toBe(1000);
    expect(backoffDelay(1)).toBe(2000);
    expect(backoffDelay(2)).toBe(4000);
    expect(backoffDelay(3)).toBe(8000);
    expect(backoffDelay(4)).toBe(16000);
    expect(backoffDelay(10)).toBe(16000); // plafonn a 16s
  });
});
