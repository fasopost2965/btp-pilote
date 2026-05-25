// HomeScreen — écran principal terrain BTP Pilote
// Max 5 actions, visible d'un coup d'œil, Android-first

import React, { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { ActionButton }  from '../components/ActionButton';
import { SyncStatus }    from '../components/SyncStatus';
import { useJournal }        from '../hooks/useJournal';
import { useOfflineSync }    from '../hooks/useOfflineSync';
import { useInstallPrompt }  from '../hooks/useInstallPrompt';
import { colors, spacing, typography } from '../styles/tokens';

const CHANTIER_ID = localStorage.getItem('chantier_id') ?? '';

export function HomeScreen() {
  const navigate = useNavigate();
  const { journal, loading, error, openJournal } = useJournal(CHANTIER_ID);
  const { syncState, pendingCount, syncQueue, isOnline } = useOfflineSync();
  const { canInstall, triggerInstall } = useInstallPrompt();
  const [opening, setOpening] = useState(false);

  const handleOpen = async () => {
    setOpening(true);
    try { await openJournal(); } finally { setOpening(false); }
  };

  if (loading) {
    return (
      <div style={styles.center}>
        <p style={{ color: colors.textMuted }}>Chargement du chantier...</p>
      </div>
    );
  }

  return (
    <div style={styles.screen}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>BTP Pilote</h1>
          <p style={styles.subtitle}>
            {journal ? new Date(journal.date).toLocaleDateString('fr-MA', { weekday: 'long', day: 'numeric', month: 'long' }) : 'Aucun journal actif'}
          </p>
        </div>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      {/* Status journal */}
      {journal && (
        <div style={styles.journalBadge(journal.status)}>
          {journal.status === 'open'   && '🟢 Journal ouvert'}
          {journal.status === 'closed' && '🔒 Journée clôturée'}
          {journal.status === 'draft'  && '📝 Brouillon'}
        </div>
      )}

      {/* Install prompt */}
      {canInstall && (
        <button onClick={triggerInstall} style={styles.installBanner}>
          📲 Installer BTP Pilote sur votre téléphone
        </button>
      )}

      {/* Offline banner */}
      {!isOnline && (
        <div style={styles.offlineBanner}>
          🔴 Mode hors ligne — Vos actions seront synchronisées à la reconnexion
        </div>
      )}

      {/* Actions principales — max 5 */}
      {journal?.status === 'open' ? (
        <div style={styles.actions}>
          <ActionButton icon="👷" label="Pointage"  onClick={() => navigate(`/journal/${journal.id}/attendance`)} fullWidth />
          <ActionButton icon="📸" label="Photos"    onClick={() => navigate(`/journal/${journal.id}/photos`)}     fullWidth />
          <ActionButton icon="⚠️" label="Incident"  onClick={() => navigate(`/journal/${journal.id}/incidents`)}  fullWidth variant="secondary" />
          <ActionButton icon="📋" label="Journal"   onClick={() => navigate(`/journal/${journal.id}/timeline`)}   fullWidth variant="secondary" />
          <ActionButton icon="🔒" label="Clôturer"  onClick={() => navigate(`/journal/${journal.id}/close`)}      fullWidth variant="danger" />
        </div>
      ) : (
        <div style={styles.actions}>
          <ActionButton
            icon="🚀"
            label={opening ? 'Ouverture...' : 'Ouvrir le journal du jour'}
            onClick={handleOpen}
            disabled={opening}
            fullWidth
          />
        </div>
      )}

      {error && <p style={styles.error}>{error}</p>}
    </div>
  );
}

const styles = {
  screen: {
    minHeight:       '100vh',
    backgroundColor: colors.bg,
    padding:         spacing.md,
    display:         'flex',
    flexDirection:   'column' as const,
    gap:             spacing.md,
    maxWidth:        480,
    margin:          '0 auto',
  },
  header: {
    display:        'flex',
    justifyContent: 'space-between',
    alignItems:     'flex-start',
    flexWrap:       'wrap' as const,
    gap:            spacing.sm,
  },
  title: {
    margin:     0,
    fontSize:   typography.sizeXXL,
    fontFamily: typography.fontTitle,
    color:      colors.accent,
    fontWeight: 700,
  },
  subtitle: {
    margin:    '4px 0 0',
    fontSize:  typography.sizeMD,
    color:     colors.textMuted,
    textTransform: 'capitalize' as const,
  },
  journalBadge: (status: string) => ({
    padding:         '10px 16px',
    borderRadius:    10,
    backgroundColor: status === 'open' ? '#DCFCE7' : status === 'closed' ? '#F1F5F9' : '#FEF9C3',
    color:           status === 'open' ? colors.success : colors.gray,
    fontWeight:      600,
    fontSize:        typography.sizeMD,
    textAlign:       'center' as const,
  }),
  offlineBanner: {
    padding:         '10px 16px',
    borderRadius:    10,
    backgroundColor: '#F3F4F6',
    color:           colors.gray,
    fontSize:        typography.sizeSM,
    textAlign:       'center' as const,
  },
  actions: {
    display:       'flex',
    flexDirection: 'column' as const,
    gap:           spacing.sm,
    flex:          1,
  },
  center: {
    display:        'flex',
    justifyContent: 'center',
    alignItems:     'center',
    minHeight:      '100vh',
  },
  installBanner: {
    background: colors.accent, color: '#fff', border: 'none', borderRadius: 10,
    padding: '12px 16px', fontSize: typography.sizeMD, fontWeight: 600,
    cursor: 'pointer', textAlign: 'left' as const, minHeight: 48, width: '100%',
  },
  error: {
    color:    colors.danger,
    fontSize: typography.sizeSM,
    textAlign: 'center' as const,
  },
};
