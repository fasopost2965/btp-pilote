// DashboardPage — vue direction : KPIs, alertes, rapports du jour
// Accès : admin + director uniquement

import React, { useEffect, useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { SyncStatus }    from '../components/SyncStatus';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { useInstallPrompt } from '../hooks/useInstallPrompt';
import api from '../services/api';
import { colors, spacing, typography } from '../styles/tokens';

interface DashboardSummary {
  chantiers_actifs:    number;
  incidents_ouverts:   number;
  retards_materiaux:   number;
  journaux_du_jour:    number;
  journaux_clotures:   number;
  alertes:             Alerte[];
  derniers_journaux:   JournalResume[];
}

interface Alerte {
  type:     'pointage_oublie' | 'incident_critique' | 'retard_materiau' | 'journal_non_cloture';
  message:  string;
  chantier: string;
}

interface JournalResume {
  id:           string;
  chantier_nom: string;
  date:         string;
  status:       string;
  nb_ouvriers:  number;
  nb_incidents: number;
}

const alerteConfig: Record<Alerte['type'], { icon: string; color: string }> = {
  pointage_oublie:      { icon: '👷', color: colors.warning },
  incident_critique:    { icon: '🚨', color: colors.danger  },
  retard_materiau:      { icon: '📦', color: colors.warning },
  journal_non_cloture:  { icon: '📋', color: colors.info    },
};

export function DashboardPage() {
  const navigate = useNavigate();
  const { syncState, pendingCount, syncQueue } = useOfflineSync();
  const { canInstall, triggerInstall }         = useInstallPrompt();

  const [summary, setSummary] = useState<DashboardSummary | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError]     = useState<string | null>(null);

  useEffect(() => {
    let active = true;
    setLoading(true);
    api.get('/dashboard')
      .then(res => { if (active) setSummary(res.data); })
      .catch(() => { if (active) setError('Impossible de charger le tableau de bord.'); })
      .finally(() => { if (active) setLoading(false); });
    return () => { active = false; };
  }, []);

  return (
    <div style={styles.screen}>
      {/* Header */}
      <div style={styles.header}>
        <div>
          <h1 style={styles.title}>BTP Pilote</h1>
          <p style={styles.subtitle}>Tableau de bord direction</p>
        </div>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      {canInstall && (
        <button onClick={triggerInstall} style={styles.installBanner}>
          📲 Installer l'application sur votre téléphone
        </button>
      )}

      {loading && <p style={styles.muted}>Chargement...</p>}
      {error   && <p style={styles.error}>{error}</p>}

      {summary && (
        <>
          {/* KPIs */}
          <div style={styles.kpiGrid}>
            <KpiCard icon="🏗️" label="Chantiers actifs"    value={summary.chantiers_actifs}  color={colors.accent}  />
            <KpiCard icon="⚠️"  label="Incidents ouverts"  value={summary.incidents_ouverts}  color={colors.danger}  />
            <KpiCard icon="📦" label="Retards matériaux"   value={summary.retards_materiaux}  color={colors.warning} />
            <KpiCard icon="📋" label="Journaux clôturés"   value={`${summary.journaux_clotures}/${summary.journaux_du_jour}`} color={colors.success} />
          </div>

          {/* Alertes */}
          {summary.alertes.length > 0 && (
            <section>
              <p style={styles.sectionTitle}>🔔 Alertes</p>
              {summary.alertes.map((a, i) => {
                const cfg = alerteConfig[a.type];
                return (
                  <div key={i} style={{ ...styles.alerteItem, borderLeftColor: cfg.color }}>
                    <span style={{ fontSize: 20 }}>{cfg.icon}</span>
                    <div>
                      <p style={styles.alerteChantier}>{a.chantier}</p>
                      <p style={styles.alerteMsg}>{a.message}</p>
                    </div>
                  </div>
                );
              })}
            </section>
          )}

          {/* Journaux du jour */}
          {summary.derniers_journaux.length > 0 && (
            <section>
              <p style={styles.sectionTitle}>📅 Journaux du jour</p>
              {summary.derniers_journaux.map(j => (
                <div
                  key={j.id}
                  style={styles.journalCard}
                  onClick={() => navigate(`/journal/${j.id}/timeline`)}
                >
                  <div style={styles.journalTop}>
                    <span style={styles.journalNom}>{j.chantier_nom}</span>
                    <span style={{
                      ...styles.statusBadge,
                      backgroundColor: j.status === 'closed' ? '#DCFCE7' : '#FEF9C3',
                      color: j.status === 'closed' ? colors.success : colors.warning,
                    }}>
                      {j.status === 'closed' ? '🔒 Clôturé' : '🟢 Ouvert'}
                    </span>
                  </div>
                  <div style={styles.journalMeta}>
                    <span>👷 {j.nb_ouvriers} ouvriers</span>
                    {j.nb_incidents > 0 && <span style={{ color: colors.danger }}>⚠️ {j.nb_incidents} incidents</span>}
                    <span style={{ marginLeft: 'auto' }}>Voir →</span>
                  </div>
                </div>
              ))}
            </section>
          )}

          {summary.derniers_journaux.length === 0 && !loading && (
            <div style={styles.empty}>
              <p style={{ fontSize: 40 }}>📭</p>
              <p style={styles.emptyText}>Aucun journal ouvert aujourd'hui</p>
            </div>
          )}
        </>
      )}
    </div>
  );
}

function KpiCard({ icon, label, value, color }: { icon: string; label: string; value: number | string; color: string }) {
  return (
    <div style={{ ...styles.kpiCard, borderTopColor: color }}>
      <span style={{ fontSize: 24 }}>{icon}</span>
      <span style={{ ...styles.kpiValue, color }}>{value}</span>
      <span style={styles.kpiLabel}>{label}</span>
    </div>
  );
}

const styles = {
  screen: {
    minHeight: '100vh', backgroundColor: colors.bg,
    padding: spacing.md, display: 'flex', flexDirection: 'column' as const,
    gap: spacing.md, maxWidth: 640, margin: '0 auto',
  },
  header: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', flexWrap: 'wrap' as const, gap: spacing.sm },
  title: { margin: 0, fontSize: typography.sizeXXL, fontFamily: typography.fontTitle, color: colors.accent, fontWeight: 700 },
  subtitle: { margin: '4px 0 0', fontSize: typography.sizeMD, color: colors.textMuted },
  installBanner: {
    background: colors.accent, color: '#fff', border: 'none', borderRadius: 10,
    padding: '12px 16px', fontSize: typography.sizeMD, fontWeight: 600,
    cursor: 'pointer', textAlign: 'left' as const, minHeight: 48,
  },
  kpiGrid: { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: spacing.sm },
  kpiCard: {
    backgroundColor: colors.surface, borderRadius: 12, padding: spacing.md,
    display: 'flex', flexDirection: 'column' as const, gap: 4,
    border: `1px solid ${colors.border}`, borderTop: `4px solid transparent`,
  },
  kpiValue: { fontSize: typography.sizeXXL, fontWeight: 700, lineHeight: 1 },
  kpiLabel: { fontSize: typography.sizeSM, color: colors.textMuted },
  sectionTitle: { fontWeight: 700, fontSize: typography.sizeMD, color: colors.text, marginBottom: spacing.sm },
  alerteItem: {
    display: 'flex', gap: spacing.sm, alignItems: 'flex-start',
    padding: '12px 16px', backgroundColor: colors.surface,
    borderRadius: 10, borderLeft: `4px solid transparent`,
    border: `1px solid ${colors.border}`, marginBottom: 6,
  },
  alerteChantier: { fontWeight: 700, fontSize: typography.sizeMD, color: colors.text, margin: 0 },
  alerteMsg: { fontSize: typography.sizeSM, color: colors.textMuted, margin: '2px 0 0' },
  journalCard: {
    backgroundColor: colors.surface, borderRadius: 10, padding: spacing.md,
    border: `1px solid ${colors.border}`, cursor: 'pointer', marginBottom: 6,
  },
  journalTop: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: 8 },
  journalNom: { fontWeight: 700, fontSize: typography.sizeMD, color: colors.text },
  statusBadge: { padding: '4px 10px', borderRadius: 20, fontSize: typography.sizeXS, fontWeight: 700 },
  journalMeta: { display: 'flex', gap: spacing.md, fontSize: typography.sizeSM, color: colors.textMuted },
  muted: { color: colors.textMuted, textAlign: 'center' as const },
  error: { color: colors.danger, textAlign: 'center' as const },
  empty: { textAlign: 'center' as const, padding: spacing.xxl },
  emptyText: { fontWeight: 700, fontSize: typography.sizeLG, color: colors.text, marginTop: spacing.sm },
};
