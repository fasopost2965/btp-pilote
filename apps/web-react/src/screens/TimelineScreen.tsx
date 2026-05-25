// TimelineScreen — vue chronologique du journal du jour

import React, { useEffect, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { SyncStatus }     from '../components/SyncStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { colors, spacing, typography } from '../styles/tokens';
import api from '../services/api';

interface TimelineEvent {
  id:         string;
  type:       'attendance' | 'photo' | 'incident' | 'material' | 'milestone' | 'closure';
  label:      string;
  detail?:    string;
  timestamp:  string;
}

const typeConfig: Record<TimelineEvent['type'], { icon: string; color: string }> = {
  attendance: { icon: '👷', color: colors.info    },
  photo:      { icon: '📸', color: colors.accent  },
  incident:   { icon: '⚠️', color: colors.danger  },
  material:   { icon: '📦', color: colors.warning },
  milestone:  { icon: '🏁', color: colors.success },
  closure:    { icon: '🔒', color: colors.gray    },
};

export function TimelineScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, syncQueue } = useOfflineSync();

  const [events, setEvents]   = useState<TimelineEvent[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    let active = true;

    async function load() {
      setLoading(true);
      setError(null);
      try {
        const res = await api.get(`/journals/${journalId}/timeline`);
        if (active) setEvents(res.data);
      } catch {
        if (active) setError('Impossible de charger le journal. Vérifiez votre connexion.');
      } finally {
        if (active) setLoading(false);
      }
    }

    load();
    return () => { active = false; };
  }, [journalId]);

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>📋 Journal du jour</h2>

      {loading && <p style={styles.muted}>Chargement...</p>}
      {error   && <p style={styles.error}>{error}</p>}

      {!loading && events.length === 0 && !error && (
        <div style={styles.emptyState}>
          <p style={styles.emptyIcon}>📭</p>
          <p style={styles.emptyText}>Aucune activité enregistrée</p>
          <p style={styles.muted}>Les pointages, photos et incidents apparaîtront ici.</p>
        </div>
      )}

      {events.length > 0 && (
        <div style={styles.timeline}>
          {events.map((ev, i) => {
            const cfg = typeConfig[ev.type] ?? { icon: '📝', color: colors.gray };
            const time = new Date(ev.timestamp).toLocaleTimeString('fr-MA', { hour: '2-digit', minute: '2-digit' });
            return (
              <div key={ev.id} style={styles.item}>
                {/* Ligne verticale */}
                <div style={styles.lineCol}>
                  <div style={{ ...styles.dot, backgroundColor: cfg.color }}>{cfg.icon}</div>
                  {i < events.length - 1 && <div style={styles.line} />}
                </div>

                {/* Contenu */}
                <div style={styles.content}>
                  <div style={styles.itemHeader}>
                    <span style={{ fontWeight: 700, color: colors.text, fontSize: typography.sizeMD }}>
                      {ev.label}
                    </span>
                    <span style={styles.time}>{time}</span>
                  </div>
                  {ev.detail && (
                    <p style={styles.detail}>{ev.detail}</p>
                  )}
                </div>
              </div>
            );
          })}
        </div>
      )}
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh', backgroundColor: colors.bg,
    padding: spacing.md, display: 'flex', flexDirection: 'column' as const,
    gap: spacing.md, maxWidth: 480, margin: '0 auto',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    background: 'none', border: 'none', fontSize: typography.sizeMD,
    color: colors.accent, cursor: 'pointer', padding: '8px 0', fontWeight: 600,
  },
  title: { margin: 0, fontSize: typography.sizeXL, fontWeight: 700, color: colors.text },
  muted: { color: colors.textMuted, fontSize: typography.sizeMD, textAlign: 'center' as const },
  error: { color: colors.danger,    fontSize: typography.sizeSM, textAlign: 'center' as const },
  emptyState: {
    flex: 1, display: 'flex', flexDirection: 'column' as const,
    alignItems: 'center', justifyContent: 'center', paddingTop: spacing.xxl,
  },
  emptyIcon: { fontSize: 48, margin: 0 },
  emptyText: { fontWeight: 700, fontSize: typography.sizeLG, color: colors.text, margin: `${spacing.sm}px 0 ${spacing.xs}px` },
  timeline: { display: 'flex', flexDirection: 'column' as const },
  item:     { display: 'flex', gap: spacing.sm, alignItems: 'flex-start' },
  lineCol:  { display: 'flex', flexDirection: 'column' as const, alignItems: 'center', width: 40, flexShrink: 0 },
  dot: {
    width: 40, height: 40, borderRadius: 20,
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontSize: 18, flexShrink: 0,
  },
  line: {
    width: 2, flex: 1, minHeight: spacing.lg,
    backgroundColor: colors.border, margin: `${spacing.xs}px 0`,
  },
  content: {
    flex: 1, paddingBottom: spacing.md,
    backgroundColor: colors.surface, borderRadius: 10,
    border: `1px solid ${colors.border}`, padding: '10px 14px',
    marginBottom: spacing.xs,
  },
  itemHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', gap: 8 },
  time: { color: colors.textMuted, fontSize: typography.sizeSM, whiteSpace: 'nowrap' as const },
  detail: { margin: `${spacing.xs}px 0 0`, fontSize: typography.sizeSM, color: colors.textMuted },
};
