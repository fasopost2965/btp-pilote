# offline.md — Prompt pour Offline Sync

## Context
Tu es l'offline-first specialist de BTP Pilote.

L'archi, le backend et le frontend sont OK.

Maintenant il faut implémenter la sync offline robuste pour les données critiques terrain.

## Demande à Claude

> Crée la stratégie offline-first complète pour BTP Pilote.
>
> **Phase 1 : Local Storage (IndexedDB)**
>
> 1. Database schema (IndexedDB) :
>    - actions_queue (id, action_type, payload, status, attempts, created_at)
>    - cached_data (key, data, expires_at)
>    - pending_syncs (id, endpoint, method, body, idempotency_key)
>
> 2. Dexie.js wrapper :
>    - addToQueue(action)
>    - getQueue()
>    - markSynced(actionId)
>    - markFailed(actionId, error)
>
> **Phase 2 : Sync Engine**
>
> 3. useOfflineSync hook :
>    - Détecte online/offline
>    - Gère la queue locale
>    - Retry automatique (exponential backoff : 1s, 2s, 4s, 8s, 16s → fail)
>    - Upload photos comprimées
>
> 4. Service Worker :
>    - Background Sync API pour les uploads lourds
>    - Offline caching (strategy: cache-first pour assets, network-first pour API)
>    - Push notifications
>
> **Phase 3 : Data Compression**
>
> 5. Photo Pipeline :
>    - Capture (device camera)
>    - Compress local (jpeg 80%, resize 1200px)
>    - Store IndexedDB
>    - Queue for upload
>    - Background upload (Service Worker)
>    - Mark synced on success
>
> 6. Payload Compression :
>    - JSON compress (lz-string)
>    - Batch uploads quand possible
>
> **Phase 4 : Conflict Resolution**
>
> 7. Conflict Strategy :
>    - Last-write-wins pour fields simples
>    - Preserve user intent quand possible
>    - Signal conflits importants à l'utilisateur
>    - Exemple : Si user modifie journal offline, puis direction le modifie online → notifier
>
> 8. Idempotency :
>    - Chaque action a une clé unique (UUID)
>    - Serveur valide : si même clé reçue 2x, renvoie même réponse (no side effect)
>
> **Phase 5 : Network State**
>
> 9. Offline UX States :
>    - synced : ✓ Tout est synced
>    - pending : ⏳ X actions en attente
>    - uploading : 📤 En cours d'upload
>    - failed : ❌ Erreur sync (avec retry button)
>    - offline : 🔴 Hors ligne (mais fonctionnel)
>
> 10. Transition Handlers :
>     - online → offline : pause retries, notify user
>     - offline → online : resume retries, auto-sync
>     - reconnect : retry failed actions, update cache
>
> **Phase 6 : Testing**
>
> 11. Offline Tests :
>     - Créer action offline → vérifier en queue
>     - Action offline + reconnect → vérifier upload auto
>     - Conflit (user modify + server modify) → vérifier résolution
>     - Photo offline → compression + queue + upload
>     - Retry logic → exponential backoff
>
> 12. Performance Tests :
>     - Photo compression speed (< 2s pour image 5MP)
>     - Queue size (max 100 actions, < 50MB storage)
>     - Battery impact (background sync)
>
> Utilise la skill : offline-sync
>
> Respecte : AI_RULES.md

## Code style

```tsx
// Custom hook pour sync offline
function useOfflineSync(action: OfflineAction) {
  const [state, setState] = useState<'idle' | 'pending' | 'uploading' | 'synced' | 'failed'>('idle');
  const db = useDexie();
  
  const execute = async (payload: any) => {
    try {
      // 1. Ajouter à la queue locale
      const actionId = await db.actions_queue.add({
        action_type: action.type,
        payload,
        status: 'pending',
        attempts: 0,
      });
      setState('pending');
      
      // 2. Si online, synchroniser immédiatement
      if (navigator.onLine) {
        await syncAction(actionId);
      }
    } catch (e) {
      setState('failed');
    }
  };
  
  return { execute, state };
}

// Service Worker sync
self.addEventListener('sync', (event) => {
  if (event.tag === 'sync-offline-actions') {
    event.waitUntil(syncOfflineQueue());
  }
});

async function syncOfflineQueue() {
  const queue = await db.actions_queue.where('status').equals('pending').toArray();
  for (const action of queue) {
    await retryWithBackoff(action, 5);
  }
}

// Exponential backoff
async function retryWithBackoff(action, maxAttempts) {
  for (let attempt = 0; attempt < maxAttempts; attempt++) {
    try {
      await syncAction(action);
      return;
    } catch (e) {
      const delay = Math.pow(2, attempt) * 1000; // 1s, 2s, 4s, 8s, 16s
      await new Promise(r => setTimeout(r, delay));
    }
  }
  // Mark failed after max attempts
  await db.actions_queue.update(action.id, { status: 'failed' });
}
```

## Architecture Diagram

```
User Action (Offline)
  ↓
React Component
  ↓
useOfflineSync hook
  ↓
Add to IndexedDB queue
  ↓
Update local state (optimistic)
  ↓
If online: Sync immediately
  ↓
If offline: Queue waits
  ↓
Online event detected
  ↓
Service Worker resumes sync
  ↓
Exponential backoff retries
  ↓
Success: Mark synced, update cache
  ↓
Failure (max attempts): Notify user, allow manual retry
```

## Storage Quotas

```
IndexedDB:
  - android-chrome: 50% disk available (can be large)
  - firefox: 50% disk
  - safari: 50GB (usually)

Max per domain:
  - Keep < 50MB (actions_queue + photos cache)
  - Implement cleanup: delete synced actions > 7 days old
  - Delete cached photos > 30 days old
```

## Checklist d'implémentation

- [ ] IndexedDB schema + migrations
- [ ] Dexie.js wrapper functions
- [ ] useOfflineSync hook
- [ ] Service Worker setup
- [ ] Photo compression pipeline
- [ ] Exponential backoff retry
- [ ] Conflict resolution rules
- [ ] Idempotency key generation
- [ ] Offline UX states & badges
- [ ] Network transition handlers
- [ ] Tests (unit + integration + E2E)
- [ ] Performance monitoring

---

**Avec ces 4 prompts (architect.md → backend.md → frontend.md → offline.md), tu as un MVP complet et robuste.**
