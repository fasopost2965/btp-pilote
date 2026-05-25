// ClosureScreen — clôture de journée + génération rapport

import React, { useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ActionButton }   from '../components/ActionButton';
import { SyncStatus }     from '../components/SyncStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { journalApi }     from '../services/api';
import { colors, spacing, typography } from '../styles/tokens';

export function ClosureScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, syncQueue } = useOfflineSync();

  const [resume, setResume]        = useState('');
  const [prochaines, setProchaines] = useState('');
  const [closing, setClosing]      = useState(false);
  const [report, setReport]        = useState<{ whatsapp_text?: string; pdf_url?: string } | null>(null);
  const [error, setError]          = useState('');

  const handleClose = async () => {
    setClosing(true);
    setError('');

    try {
      const result = await journalApi.close(journalId!, {
        resume_journee:     resume,
        prochaines_actions: prochaines,
      });

      setReport(result.journal?.report ?? null);

      // Attendre le rapport (poll simple)
      if (!result.journal?.report) {
        setTimeout(async () => {
          try {
            const rep = await journalApi.today(localStorage.getItem('chantier_id') ?? '');
            if (rep?.report) setReport(rep.report);
          } catch {}
        }, 4000);
      }
    } catch (err) {
      setError('Impossible de clôturer. Vérifiez votre connexion.');
    } finally {
      setClosing(false);
    }
  };

  if (report) {
    return (
      <div style={styles.screen}>
        <div style={{ textAlign: 'center', padding: spacing.xl }}>
          <div style={{ fontSize: 64, marginBottom: spacing.md }}>✅</div>
          <h2 style={{ color: colors.success, margin: '0 0 8px' }}>Journée clôturée !</h2>
          <p style={{ color: colors.textMuted }}>Rapport généré automatiquement.</p>
        </div>

        <div style={styles.reportCard}>
          <p style={{ whiteSpace: 'pre-line', fontSize: typography.sizeSM, color: colors.text }}>
            {report.whatsapp_text}
          </p>
        </div>

        <div style={{ display: 'flex', flexDirection: 'column', gap: spacing.sm }}>
          {report.pdf_url && (
            <ActionButton
              icon="📄"
              label="Télécharger PDF"
              onClick={() => window.open(report.pdf_url, '_blank')}
              fullWidth
            />
          )}
          {report.whatsapp_text && (
            <ActionButton
              icon="💬"
              label="Partager WhatsApp"
              onClick={() => window.open(`https://wa.me/?text=${encodeURIComponent(report.whatsapp_text ?? '')}`, '_blank')}
              variant="secondary"
              fullWidth
            />
          )}
          <ActionButton
            icon="🏠"
            label="Retour accueil"
            onClick={() => navigate('/')}
            variant="secondary"
            fullWidth
          />
        </div>
      </div>
    );
  }

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>🔒 Clôturer la journée</h2>
      <p style={{ color: colors.textMuted, fontSize: typography.sizeSM }}>
        Cette action finalise le journal et génère le rapport PDF automatiquement.
      </p>

      {pendingCount > 0 && (
        <div style={styles.warning}>
          ⚠️ {pendingCount} action(s) non synchronisée(s). Attendez la sync avant de clôturer.
        </div>
      )}

      <div style={styles.form}>
        <label style={styles.label}>Résumé de la journée</label>
        <textarea
          style={{ ...styles.input, minHeight: 100, resize: 'none' }}
          placeholder="Ce qui a été fait aujourd'hui..."
          value={resume}
          onChange={e => setResume(e.target.value)}
        />

        <label style={styles.label}>Prochaines actions</label>
        <textarea
          style={{ ...styles.input, minHeight: 80, resize: 'none' }}
          placeholder="Ce qui est prévu pour demain..."
          value={prochaines}
          onChange={e => setProchaines(e.target.value)}
        />

        {error && <p style={{ color: colors.danger, fontSize: typography.sizeSM }}>{error}</p>}

        <ActionButton
          icon="🔒"
          label={closing ? 'Clôture en cours...' : 'Confirmer la clôture'}
          onClick={handleClose}
          disabled={closing || pendingCount > 0}
          variant="danger"
          fullWidth
        />
      </div>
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
  label: { fontSize: typography.sizeSM, fontWeight: 600, color: colors.grayDark },
  input: {
    padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${colors.border}`,
    fontSize: typography.sizeMD, outline: 'none', backgroundColor: colors.surface,
  },
  warning: {
    padding: '12px 16px', borderRadius: 10,
    backgroundColor: '#FEF9C3', color: colors.warning, fontWeight: 600, fontSize: typography.sizeSM,
  },
  reportCard: {
    padding: spacing.md, borderRadius: 12, backgroundColor: colors.surface,
    border: `1px solid ${colors.border}`,
  },
};
