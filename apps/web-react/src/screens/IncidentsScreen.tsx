// IncidentsScreen — signalement incident terrain, offline-first

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ActionButton }   from '../components/ActionButton';
import { SyncStatus }     from '../components/SyncStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { colors, spacing, typography } from '../styles/tokens';

type Priorite = 'low' | 'medium' | 'high' | 'critical';

const prioriteConfig: Record<Priorite, { label: string; color: string }> = {
  low:      { label: 'Faible',    color: colors.success  },
  medium:   { label: 'Moyen',     color: colors.warning  },
  high:     { label: 'Élevé',     color: colors.accent   },
  critical: { label: 'Critique',  color: colors.danger   },
};

export function IncidentsScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, enqueue, syncQueue } = useOfflineSync();

  const [titre, setTitre]         = useState('');
  const [priorite, setPriorite]   = useState<Priorite>('medium');
  const [description, setDesc]    = useState('');
  const [saved, setSaved]         = useState<{ titre: string; priorite: Priorite }[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!titre.trim()) return;
    setSubmitting(true);

    await enqueue(
      'incident',
      journalId!,
      `/journals/${journalId}/incidents`,
      'POST',
      { titre, priorite, description },
    );

    setSaved(prev => [{ titre, priorite }, ...prev]);
    setTitre('');
    setDesc('');
    setPriorite('medium');
    setSubmitting(false);
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>⚠️ Signaler un incident</h2>

      <div style={styles.form}>
        {/* Titre — champ le plus important */}
        <input
          style={styles.input}
          placeholder="Titre de l'incident *"
          value={titre}
          onChange={e => setTitre(e.target.value)}
          autoFocus
        />

        {/* Priorité — sélection rapide */}
        <div style={styles.prioriteRow}>
          {(Object.keys(prioriteConfig) as Priorite[]).map(p => (
            <button
              key={p}
              onClick={() => setPriorite(p)}
              style={{
                ...styles.prioriteBtn,
                backgroundColor: priorite === p ? prioriteConfig[p].color : colors.grayLight,
                color:           priorite === p ? '#fff' : colors.textMuted,
                border:          `2px solid ${prioriteConfig[p].color}`,
              }}
            >
              {prioriteConfig[p].label}
            </button>
          ))}
        </div>

        {/* Description — optionnel */}
        <textarea
          style={{ ...styles.input, minHeight: 80, resize: 'none' }}
          placeholder="Description (optionnel)"
          value={description}
          onChange={e => setDesc(e.target.value)}
        />

        <ActionButton
          icon="🚨"
          label={submitting ? 'Envoi...' : 'Signaler maintenant'}
          onClick={handleSubmit}
          disabled={!titre.trim() || submitting}
          variant="danger"
          fullWidth
        />
      </div>

      {/* Liste incidents signalés dans la session */}
      {saved.length > 0 && (
        <div style={styles.list}>
          <p style={styles.listTitle}>Signalés ({saved.length})</p>
          {saved.map((inc, i) => (
            <div key={i} style={styles.listItem}>
              <span style={{ ...styles.badge, backgroundColor: prioriteConfig[inc.priorite].color + '20', color: prioriteConfig[inc.priorite].color }}>
                {prioriteConfig[inc.priorite].label}
              </span>
              <span style={{ fontWeight: 600 }}>{inc.titre}</span>
            </div>
          ))}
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
  form:  { display: 'flex', flexDirection: 'column' as const, gap: spacing.sm },
  input: {
    padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${colors.border}`,
    fontSize: typography.sizeMD, outline: 'none', backgroundColor: colors.surface, minHeight: 48,
  },
  prioriteRow: { display: 'flex', gap: 8, flexWrap: 'wrap' as const },
  prioriteBtn: {
    flex: 1, minWidth: 70, minHeight: 44, borderRadius: 10,
    fontSize: typography.sizeSM, fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.15s',
  },
  list:      { marginTop: spacing.sm },
  listTitle: { fontSize: typography.sizeSM, color: colors.textMuted, fontWeight: 600 },
  listItem:  {
    display: 'flex', alignItems: 'center', gap: 10, padding: '12px 16px',
    backgroundColor: colors.surface, borderRadius: 10, marginBottom: 6,
    border: `1px solid ${colors.border}`,
  },
  badge: {
    padding: '3px 10px', borderRadius: 20, fontSize: typography.sizeXS, fontWeight: 700,
  },
};
