import React, { useRef, useState } from 'react';
import { useParams, useNavigate } from 'react-router-dom';
import { ActionButton }      from '../components/ActionButton';
import { SyncStatus }        from '../components/SyncStatus';
import { useOfflineSync }    from '../hooks/useOfflineSync';
import { compressPhoto }     from '../services/photoCompressor';
import { colors, spacing, typography } from '../styles/tokens';

interface PhotoEntry {
  id:              string;
  caption:         string;
  dataUrl:         string;
  pending:         boolean;
  compressedSizeKb?: number;
}

interface Compressed { dataUrl: string; base64: string; sizeKb: number }

export function PhotosScreen() {
  const { journalId } = useParams<{ journalId: string }>();
  const navigate = useNavigate();
  const { syncState, pendingCount, enqueue, syncQueue } = useOfflineSync();

  const fileInputRef = useRef<HTMLInputElement>(null);
  const [photos, setPhotos]       = useState<PhotoEntry[]>([]);
  const [caption, setCaption]     = useState('');
  const [compressed, setCompressed] = useState<Compressed | null>(null);
  const [compressing, setCompressing] = useState(false);
  const [uploading, setUploading]   = useState(false);

  const handleFileChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    e.target.value = '';
    setCompressing(true);
    try {
      const result = await compressPhoto(file);
      setCompressed({ dataUrl: result.dataUrl, base64: result.base64, sizeKb: result.compressedSizeKb });
    } finally {
      setCompressing(false);
    }
  };

  const handleSave = async () => {
    if (!compressed) return;
    setUploading(true);
    const id = crypto.randomUUID();
    await enqueue('photo', journalId!, `/journals/${journalId}/photos`, 'POST',
      { caption, image_data: compressed.base64, mime: 'image/jpeg' });
    setPhotos(prev => [{ id, caption, dataUrl: compressed.dataUrl, pending: true, compressedSizeKb: compressed.sizeKb }, ...prev]);
    setCompressed(null);
    setCaption('');
    setUploading(false);
  };

  const handleCancel = () => {
    setCompressed(null);
    setCaption('');
  };

  return (
    <div style={styles.screen}>
      <div style={styles.header}>
        <button onClick={() => navigate(-1)} style={styles.back}>← Retour</button>
        <SyncStatus state={syncState} pendingCount={pendingCount} onRetry={syncQueue} />
      </div>

      <h2 style={styles.title}>📸 Photos chantier</h2>

      {!compressed ? (
        <>
          <ActionButton
            icon={compressing ? '⏳' : '📷'}
            label={compressing ? 'Compression...' : 'Prendre une photo'}
            onClick={() => !compressing && fileInputRef.current?.click()}
            disabled={compressing}
            fullWidth
          />
          <input
            ref={fileInputRef}
            type="file"
            accept="image/*"
            capture="environment"
            onChange={handleFileChange}
            style={{ display: 'none' }}
          />
        </>
      ) : (
        <div style={styles.previewContainer}>
          <img src={compressed.dataUrl} alt="Aperçu" style={styles.previewImg} />
          <input
            style={styles.input}
            placeholder="Légende (optionnel)"
            value={caption}
            onChange={e => setCaption(e.target.value)}
          />
          <div style={styles.btnRow}>
            <ActionButton
              icon="✅"
              label={uploading ? 'Envoi...' : 'Enregistrer'}
              onClick={handleSave}
              disabled={uploading}
              fullWidth
            />
            <button onClick={handleCancel} style={styles.cancelBtn}>Annuler</button>
          </div>
        </div>
      )}

      {photos.length > 0 && (
        <div style={styles.grid}>
          {photos.map(p => (
            <div key={p.id} style={styles.thumb}>
              <img src={p.dataUrl} alt={p.caption} style={styles.thumbImg} />
              {p.pending && <span style={styles.pendingBadge}>⏳</span>}
              {p.caption && <p style={styles.thumbCaption}>{p.caption}</p>}
            </div>
          ))}
        </div>
      )}

      {photos.length === 0 && !compressed && (
        <p style={styles.empty}>Aucune photo — appuie sur "Prendre une photo"</p>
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
  header:  { display: 'flex', justifyContent: 'space-between', alignItems: 'center' },
  back: {
    background: 'none', border: 'none', fontSize: typography.sizeMD,
    color: colors.accent, cursor: 'pointer', padding: '8px 0', fontWeight: 600,
  },
  title:          { margin: 0, fontSize: typography.sizeXL, fontWeight: 700, color: colors.text },
  previewContainer: { display: 'flex', flexDirection: 'column' as const, gap: spacing.sm },
  previewImg:     { width: '100%', borderRadius: 12, objectFit: 'cover' as const, maxHeight: 260 },
  input: {
    padding: '14px 16px', borderRadius: 10, border: `1.5px solid ${colors.border}`,
    fontSize: typography.sizeMD, outline: 'none', backgroundColor: colors.surface, minHeight: 48,
  },
  btnRow:   { display: 'flex', flexDirection: 'column' as const, gap: spacing.sm },
  cancelBtn: {
    background: 'none', border: `1.5px solid ${colors.border}`, borderRadius: 10,
    padding: '14px 16px', fontSize: typography.sizeMD, color: colors.textMuted,
    cursor: 'pointer', minHeight: 48,
  },
  grid:  { display: 'grid', gridTemplateColumns: 'repeat(2, 1fr)', gap: spacing.sm },
  thumb: {
    position: 'relative' as const, borderRadius: 10, overflow: 'hidden',
    backgroundColor: colors.surface, border: `1px solid ${colors.border}`,
  },
  thumbImg:     { width: '100%', aspectRatio: '4/3', objectFit: 'cover' as const, display: 'block' },
  thumbCaption: { fontSize: typography.sizeXS, color: colors.textMuted, padding: '4px 8px', margin: 0 },
  pendingBadge: {
    position: 'absolute' as const, top: 6, right: 6,
    fontSize: 14, backgroundColor: 'rgba(0,0,0,0.5)', borderRadius: 20, padding: '2px 6px',
  },
  empty: { color: colors.textMuted, textAlign: 'center' as const, fontSize: typography.sizeMD, marginTop: spacing.xl },
};
