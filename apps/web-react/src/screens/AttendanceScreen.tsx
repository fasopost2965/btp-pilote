// AttendanceScreen — pointage terrain, < 3 taps, offline-first

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ActionButton }    from '../components/ActionButton';
import { SyncStatus }      from '../components/SyncStatus';
import { useOfflineSync }  from '../hooks/useOfflineSync';
import { colors, spacing, typography } from '../styles/tokens';

interface AttendanceForm {
  ouvrier_name:  string;
  ouvrier_role:  string;
  heure_arrivee: string;
}

const emptyForm: AttendanceForm = { ouvrier_name: '', ouvrier_role: '', heure_arrivee: '' };

export function AttendanceScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, enqueue, syncQueue } = useOfflineSync();

  const [form, setForm]           = useState<AttendanceForm>(emptyForm);
  const [saved, setSaved]         = useState<AttendanceForm[]>([]);
  const [submitting, setSubmitting] = useState(false);

  const now = () => new Date().toTimeString().slice(0, 5); // HH:MM

  const handleQuickAdd = async () => {
    if (!form.ouvrier_name.trim()) return;
    setSubmitting(true);

    const payload = {
      ...form,
      heure_arrivee: form.heure_arrivee || now(),
    };

    // Enfile l'action (offline-first)
    await enqueue(
      'attendance',
      journalId!,
      `/journals/${journalId}/attendance`,
      'POST',
      payload,
    );

    setSaved(prev => [payload, ...prev]);
    setForm(emptyForm);
    setSubmitting(false);
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>👷 Pointage équipe</h2>

      {/* Formulaire court : 3 champs max */}
      <div style={styles.form}>
        <input
          style={styles.input}
          placeholder="Nom de l'ouvrier *"
          value={form.ouvrier_name}
          onChange={e => setForm(f => ({ ...f, ouvrier_name: e.target.value }))}
          autoFocus
        />
        <input
          style={styles.input}
          placeholder="Rôle (maçon, ferrailleur...)"
          value={form.ouvrier_role}
          onChange={e => setForm(f => ({ ...f, ouvrier_role: e.target.value }))}
        />
        <input
          style={styles.input}
          type="time"
          value={form.heure_arrivee}
          onChange={e => setForm(f => ({ ...f, heure_arrivee: e.target.value }))}
          placeholder="Heure d'arrivée"
        />
        <ActionButton
          icon="✅"
          label={submitting ? 'Enregistrement...' : 'Pointer maintenant'}
          onClick={handleQuickAdd}
          disabled={!form.ouvrier_name.trim() || submitting}
          fullWidth
        />
      </div>

      {/* Liste des pointages de la session */}
      {saved.length > 0 && (
        <div style={styles.list}>
          <p style={styles.listTitle}>Pointés ce jour ({saved.length})</p>
          {saved.map((a, i) => (
            <div key={i} style={styles.listItem}>
              <span style={{ fontWeight: 700 }}>{a.ouvrier_name}</span>
              {a.ouvrier_role && <span style={{ color: colors.textMuted }}> — {a.ouvrier_role}</span>}
              <span style={styles.time}>{a.heure_arrivee}</span>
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
  form: { display: 'flex', flexDirection: 'column' as const, gap: spacing.sm },
  input: {
    padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${colors.border}`,
    fontSize: typography.sizeMD, outline: 'none', backgroundColor: colors.surface,
    minHeight: 48,
  },
  list: { marginTop: spacing.sm },
  listTitle: { fontSize: typography.sizeSM, color: colors.textMuted, fontWeight: 600 },
  listItem: {
    display: 'flex', alignItems: 'center', gap: 8,
    padding: '12px 16px', backgroundColor: colors.surface,
    borderRadius: 10, marginBottom: 6, border: `1px solid ${colors.border}`,
  },
  time: {
    marginLeft: 'auto', color: colors.success, fontWeight: 700, fontSize: typography.sizeSM,
  },
};
