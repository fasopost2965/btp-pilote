import React, { useState, useEffect, useRef } from 'react';
import { useQuery, useMutation } from '@tanstack/react-query';
import { api } from '../services/api';
import { useOfflineSync } from '../hooks/useOfflineSync';
import { db } from '../services/db';
import '../styles/PhotosScreen.css';

interface Photo {
  id: string;
  journalId: string;
  url: string;
  caption?: string;
  category?: string;
  uploadedAt: string;
  syncStatus: 'synced' | 'pending' | 'uploading' | 'failed' | 'offline';
  size: number;
}

interface PhotoQueueItem {
  id: string;
  base64: string;
  caption?: string;
  category?: string;
  status: 'pending' | 'uploading' | 'failed';
  attempts: number;
}

export function PhotosScreen() {
  const fileInputRef = useRef<HTMLInputElement>(null);
  const cameraInputRef = useRef<HTMLInputElement>(null);
  
  const [photos, setPhotos] = useState<Photo[]>([]);
  const [queuedPhotos, setQueuedPhotos] = useState<PhotoQueueItem[]>([]);
  const [isOnline, setIsOnline] = useState(navigator.onLine);
  const [selectedCategory, setSelectedCategory] = useState('progress');
  const { syncState } = useOfflineSync('photos');

  const journalId = localStorage.getItem('activeJournalId') || '';

  // Charger photos du serveur
  const { data: serverPhotos = [] } = useQuery({
    queryKey: ['photos', journalId],
    queryFn: () => api.get(`/journals/${journalId}/photos`),
    enabled: !!journalId && isOnline,
    refetchInterval: 5000,
  });

  // Charger photos en queue (offline)
  useEffect(() => {
    const loadQueue = async () => {
      const queue = await db.photos_queue.toArray();
      setQueuedPhotos(queue as PhotoQueueItem[]);
    };
    loadQueue();
  }, []);

  // Écouter changements réseau
  useEffect(() => {
    const handleOnline = () => {
      setIsOnline(true);
      syncQueuedPhotos();
    };
    const handleOffline = () => setIsOnline(false);

    window.addEventListener('online', handleOnline);
    window.addEventListener('offline', handleOffline);

    return () => {
      window.removeEventListener('online', handleOnline);
      window.removeEventListener('offline', handleOffline);
    };
  }, []);

  // Fusionner photos serveur + queue
  useEffect(() => {
    const merged: Photo[] = [];

    // Ajouter photos du serveur
    if (Array.isArray(serverPhotos)) {
      serverPhotos.forEach((p: any) => {
        merged.push({
          id: p.id,
          journalId: p.journal_id,
          url: p.url,
          caption: p.caption,
          category: p.category,
          uploadedAt: p.created_at,
          syncStatus: 'synced',
          size: 0,
        });
      });
    }

    // Ajouter photos en queue (aperçu local)
    queuedPhotos.forEach((q) => {
      merged.push({
        id: q.id,
        journalId,
        url: q.base64, // data:image/jpeg;base64,...
        caption: q.caption,
        category: q.category,
        uploadedAt: new Date().toISOString(),
        syncStatus: q.status === 'pending' ? 'pending' : q.status === 'uploading' ? 'uploading' : 'failed',
        size: 0,
      });
    });

    // Trier par date (plus récentes en haut)
    merged.sort((a, b) => new Date(b.uploadedAt).getTime() - new Date(a.uploadedAt).getTime());
    setPhotos(merged);
  }, [serverPhotos, queuedPhotos, journalId]);

  // Compresser et charger photo
  const handlePhotoCapture = async (file: File) => {
    try {
      // Vérifier que c'est une image
      if (!file.type.startsWith('image/')) {
        alert('Veuillez sélectionner une image');
        return;
      }

      // Compresser l'image
      const compressed = await compressImage(file);
      const base64 = await fileToBase64(compressed);

      // Créer ID unique
      const photoId = `photo_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;

      // Ajouter à queue offline
      await db.photos_queue.add({
        id: photoId,
        base64,
        category: selectedCategory,
        status: 'pending',
        attempts: 0,
      });

      // Recharger queue
      const queue = await db.photos_queue.toArray();
      setQueuedPhotos(queue as PhotoQueueItem[]);

      // Si online, essayer sync immédiatement
      if (isOnline) {
        await syncQueuedPhotos();
      }
    } catch (error) {
      console.error('Erreur capture photo:', error);
      alert('Erreur lors de la capture. Réessayez.');
    }
  };

  // Compresser image (jpeg 80%, max 1200px)
  const compressImage = async (file: File): Promise<Blob> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = (e) => {
        const img = new Image();
        img.onload = () => {
          const canvas = document.createElement('canvas');
          let { width, height } = img;

          // Redimensionner si > 1200px
          if (width > 1200 || height > 1200) {
            const ratio = Math.min(1200 / width, 1200 / height);
            width *= ratio;
            height *= ratio;
          }

          canvas.width = width;
          canvas.height = height;

          const ctx = canvas.getContext('2d')!;
          ctx.drawImage(img, 0, 0, width, height);

          canvas.toBlob(
            (blob) => {
              resolve(blob || file);
            },
            'image/jpeg',
            0.8 // 80% quality
          );
        };
        img.src = e.target?.result as string;
      };
      reader.readAsDataURL(file);
    });
  };

  // Convertir fichier en base64
  const fileToBase64 = (blob: Blob): Promise<string> => {
    return new Promise((resolve) => {
      const reader = new FileReader();
      reader.onload = () => resolve(reader.result as string);
      reader.readAsDataURL(blob);
    });
  };

  // Sync queue vers serveur
  const syncQueuedPhotos = async () => {
    const queue = await db.photos_queue.where('status').notEqual('synced').toArray();

    for (const photo of queue) {
      try {
        // Marquer comme uploading
        await db.photos_queue.update(photo.id, { status: 'uploading' });
        setQueuedPhotos((prev) =>
          prev.map((p) => (p.id === photo.id ? { ...p, status: 'uploading' } : p))
        );

        // Upload
        const response = await api.post(
          `/journals/${journalId}/photos`,
          {
            base64: photo.base64,
            caption: photo.caption || '',
            category: photo.category,
          },
          {
            headers: { 'X-Idempotency-Key': photo.id },
          }
        );

        // Succès - supprimer de queue
        await db.photos_queue.delete(photo.id);
        setQueuedPhotos((prev) => prev.filter((p) => p.id !== photo.id));
      } catch (error) {
        console.error('Erreur upload photo:', error);

        // Incrémenter tentatives
        const newAttempts = (photo.attempts || 0) + 1;
        const newStatus = newAttempts >= 5 ? 'failed' : 'pending';

        await db.photos_queue.update(photo.id, {
          status: newStatus,
          attempts: newAttempts,
        });

        setQueuedPhotos((prev) =>
          prev.map((p) =>
            p.id === photo.id
              ? { ...p, status: newStatus, attempts: newAttempts }
              : p
          )
        );
      }
    }
  };

  // Supprimer photo de queue
  const deleteQueuedPhoto = async (photoId: string) => {
    await db.photos_queue.delete(photoId);
    setQueuedPhotos((prev) => prev.filter((p) => p.id !== photoId));
  };

  // Badge status sync
  const getSyncBadge = (status: Photo['syncStatus']) => {
    switch (status) {
      case 'synced':
        return <span className="sync-badge synced"><i className="ti ti-check"></i> Synced</span>;
      case 'pending':
        return <span className="sync-badge pending"><i className="ti ti-clock"></i> En attente</span>;
      case 'uploading':
        return <span className="sync-badge uploading"><i className="ti ti-upload"></i> Upload...</span>;
      case 'failed':
        return <span className="sync-badge failed"><i className="ti ti-x"></i> Erreur</span>;
      case 'offline':
        return <span className="sync-badge offline"><i className="ti ti-wifi-off"></i> Hors ligne</span>;
      default:
        return null;
    }
  };

  return (
    <div className="photos-screen">
      {/* Header */}
      <div className="photos-header">
        <h2>Photos Chantier</h2>
        <div className="header-status">
          {!isOnline && (
            <span className="offline-badge">
              <i className="ti ti-wifi-off"></i> Hors ligne
            </span>
          )}
          {queuedPhotos.length > 0 && (
            <span className="queue-badge">
              {queuedPhotos.length} en attente
            </span>
          )}
        </div>
      </div>

      {/* Category selector */}
      <div className="category-selector">
        <button
          className={`category-btn ${selectedCategory === 'progress' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('progress')}
        >
          <i className="ti ti-building-skyscraper"></i> Avancement
        </button>
        <button
          className={`category-btn ${selectedCategory === 'incident' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('incident')}
        >
          <i className="ti ti-alert-triangle"></i> Incident
        </button>
        <button
          className={`category-btn ${selectedCategory === 'material' ? 'active' : ''}`}
          onClick={() => setSelectedCategory('material')}
        >
          <i className="ti ti-package"></i> Matériau
        </button>
      </div>

      {/* Photos timeline */}
      <div className="photos-timeline">
        {photos.length === 0 ? (
          <div className="empty-state">
            <i className="ti ti-photo-off"></i>
            <p>Aucune photo pour le moment</p>
            <p className="hint">Clique le bouton caméra pour en ajouter</p>
          </div>
        ) : (
          photos.map((photo) => (
            <div key={photo.id} className="photo-card">
              <div className="photo-preview">
                <img src={photo.url} alt={photo.caption || 'Photo'} />
                <div className="photo-overlay">
                  {getSyncBadge(photo.syncStatus)}
                </div>
              </div>
              <div className="photo-info">
                {photo.caption && <p className="caption">{photo.caption}</p>}
                <p className="timestamp">
                  {new Date(photo.uploadedAt).toLocaleTimeString('fr-FR', {
                    hour: '2-digit',
                    minute: '2-digit',
                  })}
                </p>
              </div>
              {photo.syncStatus === 'failed' && (
                <button
                  className="retry-btn"
                  onClick={() => syncQueuedPhotos()}
                  title="Réessayer l'upload"
                >
                  <i className="ti ti-refresh"></i>
                </button>
              )}
              {photo.syncStatus !== 'synced' && (
                <button
                  className="delete-btn"
                  onClick={() => deleteQueuedPhoto(photo.id)}
                  title="Supprimer"
                >
                  <i className="ti ti-trash"></i>
                </button>
              )}
            </div>
          ))
        )}
      </div>

      {/* Camera button */}
      <div className="camera-button-container">
        <input
          ref={cameraInputRef}
          type="file"
          accept="image/*"
          capture="environment"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              handlePhotoCapture(e.target.files[0]);
            }
          }}
          style={{ display: 'none' }}
        />
        <input
          ref={fileInputRef}
          type="file"
          accept="image/*"
          onChange={(e) => {
            if (e.target.files?.[0]) {
              handlePhotoCapture(e.target.files[0]);
            }
          }}
          style={{ display: 'none' }}
        />
        <div className="camera-menu">
          <button
            className="camera-main-btn"
            onClick={() => cameraInputRef.current?.click()}
            title="Prendre une photo"
          >
            <i className="ti ti-camera"></i>
          </button>
          <button
            className="gallery-btn"
            onClick={() => fileInputRef.current?.click()}
            title="Sélectionner depuis galerie"
          >
            <i className="ti ti-photo"></i>
          </button>
        </div>
      </div>
    </div>
  );
}
