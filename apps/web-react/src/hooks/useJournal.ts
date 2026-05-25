// useJournal — gestion état journal du jour avec cache offline

import { useCallback, useEffect, useState } from 'react';
import { journalApi } from '../services/api';
import { getCachedData, setCachedData } from '../services/db';

export interface Journal {
  id: string;
  chantier_id: string;
  chef_id: string;
  date: string;
  status: 'draft' | 'open' | 'closed';
  attendances?: unknown[];
  photos?: unknown[];
  incidents?: unknown[];
  milestones?: unknown[];
  closure?: unknown;
  report?: unknown;
}

export function useJournal(chantierId: string | undefined) {
  const [journal, setJournal]   = useState<Journal | null>(null);
  const [loading, setLoading]   = useState(true);
  const [error, setError]       = useState<string | null>(null);

  const CACHE_KEY = `journal:today:${chantierId}`;

  const load = useCallback(async () => {
    if (!chantierId) return;

    setLoading(true);
    setError(null);

    // 1. Charger depuis cache si offline
    const cached = await getCachedData<Journal>(CACHE_KEY);
    if (cached) {
      setJournal(cached);
      setLoading(false);
    }

    // 2. Fetch réseau si online
    if (navigator.onLine) {
      try {
        const data = await journalApi.today(chantierId);
        setJournal(data);
        await setCachedData(CACHE_KEY, data, 10 * 60 * 1000); // cache 10 min
      } catch (err) {
        if (!cached) {
          setError('Impossible de charger le journal. Vérifiez votre connexion.');
        }
      }
    } else if (!cached) {
      setError('Hors ligne — aucun journal en cache.');
    }

    setLoading(false);
  }, [chantierId]);

  useEffect(() => { load(); }, [load]);

  const openJournal = useCallback(async () => {
    if (!chantierId) return;
    const data = await journalApi.open(chantierId);
    setJournal(data);
    await setCachedData(CACHE_KEY, data, 10 * 60 * 1000);
    return data;
  }, [chantierId]);

  return { journal, loading, error, refresh: load, openJournal, setJournal };
}
