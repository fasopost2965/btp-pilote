// SyncStatus — badge visible en haut de chaque écran terrain
// Indique l'état de synchronisation de façon claire pour un ouvrier

import React from 'react';
import { GlobalSyncState } from '../hooks/useOfflineSync';
import { colors } from '../styles/tokens';

interface Props {
  state: GlobalSyncState;
  pendingCount?: number;
  onRetry?: () => void;
}

const config: Record<GlobalSyncState, { label: string; bg: string; icon: string }> = {
  synced:    { label: 'Synchronisé',    bg: colors.synced,    icon: '✅' },
  pending:   { label: 'En attente',     bg: colors.pending,   icon: '⏳' },
  uploading: { label: 'Envoi...',       bg: colors.uploading, icon: '📤' },
  failed:    { label: 'Erreur sync',    bg: colors.failed,    icon: '❌' },
  offline:   { label: 'Hors ligne',     bg: colors.offline,   icon: '🔴' },
};

export function SyncStatus({ state, pendingCount, onRetry }: Props) {
  const { label, bg, icon } = config[state];

  const text = state === 'pending' && pendingCount
    ? `${pendingCount} action(s) en attente`
    : label;

  return (
    <div style={{
      display:        'flex',
      alignItems:     'center',
      gap:            8,
      padding:        '6px 12px',
      borderRadius:   20,
      backgroundColor: bg + '20',
      border:         `1px solid ${bg}`,
      color:          bg,
      fontSize:       13,
      fontWeight:     600,
    }}>
      <span>{icon}</span>
      <span>{text}</span>
      {state === 'failed' && onRetry && (
        <button
          onClick={onRetry}
          style={{
            marginLeft:      8,
            padding:         '2px 10px',
            borderRadius:    12,
            backgroundColor: colors.failed,
            color:           '#fff',
            border:          'none',
            fontSize:        12,
            cursor:          'pointer',
            minHeight:       28,
          }}
        >
          Réessayer
        </button>
      )}
    </div>
  );
}
