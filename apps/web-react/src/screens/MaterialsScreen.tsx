// MaterialsScreen — consommation et livraison matériaux, offline-first

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ActionButton }   from '../components/ActionButton';
import { SyncStatus }     from '../components/SyncStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { colors, spacing, typography } from '../styles/tokens';

type EventType = 'consommation' | 'livraison' | 'retard';

const eventConfig: Record<EventType, { label: string; icon: string; color: string }> = {
  consommation: { label: 'Consommé',  icon: '🔨', color: colors.accent  },
  livraison:    { label: 'Livraison', icon: '🚚', color: colors.success  },
  retard:       { label: 'Retard',    icon: '⏳', color: colors.warning  },
};

interface MaterialEntry {
  materiau: string;
  quantite: string;
  type:     EventType;
}

export function MaterialsScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, enqueue, syncQueue } = useOfflineSync();

  const [materiau, setMateriau]   = useState('');
  const [quantite, setQuantite]   = useState('');
  const [type, setType]           = useState<EventType>('consommation');
  const [saved, setSaved]         = useState<MaterialEntry[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const handleSubmit = async () => {
    if (!materiau.trim()) return;
    setSubmitting(true);

    await enqueue(
      'material',
      journalId!,
      `/journals/${journalId}/materials`,
      'POST',
      { nom: materiau, quantite, type },
    );

    setSaved(prev => [{ materiau, quantite, type }, ...prev]);
    setMateriau('');
    setQuantite('');
    setType('consommation');
    setSubmitting(false);
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>📦 Matériaux</h2>

      <div style={styles.form}>
        {/* Type d'événement */}
        <div style={styles.typeRow}>
          {(Object.keys(eventConfig) as EventType[]).map(t => (
            <button
              key={t}
              onClick={() => setType(t)}
              style={{
                ...styles.typeBtn,
                backgroundColor: type === t ? eventConfig[t].color : colors.grayLight,
                color:           type === t ? '#fff' : colors.textMuted,
                border:          `2px solid ${eventConfig[t].color}`,
              }}
            >
              {eventConfig[t].icon} {eventConfig[t].label}
            </button>
          ))}
        </div>

        <input
          style={styles.input}
          placeholder="Matériau (ciment, sable, acier...) *"
          value={materiau}
          onChange={e => setMateriau(e.target.value)}
          autoFocus
        />

        <input
          style={styles.input}
          placeholder="Quantité (ex: 50 sacs, 2 tonnes)"
          value={quantite}
          onChange={e => setQuantite(e.target.value)}
        />

        <ActionButton
          icon={eventConfig[type].icon}
          label={submitting ? 'Enregistrement...' : 'Enregistrer'}
          onClick={handleSubmit}
          disabled={!materiau.trim() || submitting}
          fullWidth
        />
      </div>

      {saved.length > 0 && (
        <div style={styles.list}>
          <p style={styles.listTitle}>Enregistrés ({saved.length})</p>
          {saved.map((m, i) => (
            <div key={i} style={styles.listItem}>
              <span style={{ fontSize: 20 }}>{eventConfig[m.type].icon}</span>
              <div style={{ flex: 1 }}>
                <span style={{ fontWeight: 700 }}>{m.materiau}</span>
                {m.quantite && <span style={{ color: colors.textMuted }}> — {m.quantite}</span>}
              </div>
              <span style={{ ...styles.badge, color: eventConfig[m.type].color, backgroundColor: eventConfig[m.type].color + '20' }}>
                {eventConfig[m.type].label}
              </span>
            </div>
          ))}
        </div>
      )}

      {saved.length === 0 && (
        <p style={styles.empty}>Aucun matériau enregistré aujourd'hui</p>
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
  typeRow: { display: 'flex', gap: 6, flexWrap: 'wrap' as const },
  typeBtn: {
    flex: 1, minWidth: 90, minHeight: 44, borderRadius: 10,
    fontSize: typography.sizeSM, fontWeight: 700, cursor: 'pointer',
    transition: 'all 0.15s',
  },
  input: {
    padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${colors.border}`,
    fontSize: typography.sizeMD, outline: 'none', backgroundColor: colors.surface, minHeight: 48,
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
    whiteSpace: 'nowrap' as const,
  },
  empty: { color: colors.textMuted, textAlign: 'center' as const, fontSize: typography.sizeMD, marginTop: spacing.xl },
};
