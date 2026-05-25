---
name: Offline Sync
description: Stratégie offline-first pour BTP Pilote — IndexedDB (Dexie), queue locale, retry exponential backoff, conflict resolution, sync states, Service Worker.
triggers:
  - offline
  - sync
  - queue
  - IndexedDB
  - Dexie
  - retry
  - backoff
  - hors ligne
  - reconnexion
  - pending
  - background sync
  - service worker
---

# Offline Sync

## Purpose
Utilise ce skill pour tout ce qui concerne la synchronisation offline :
queue locale, retry strategy, conflict resolution, états de sync, Service Worker, compression de photos.

## Contexte Produit
BTP Pilote fonctionne sur des chantiers avec réseau instable (3G, parfois absent).
**Tout ce qui est critique terrain doit fonctionner hors ligne.**

## Ce qui est obligatoirement offline

| Action | Offline | Mécanisme |
|--------|---------|-----------|
| Pointage | ✅ | IndexedDB queue |
| Photo | ✅ | IndexedDB + compression canvas |
| Incident | ✅ | IndexedDB queue |
| Clôture journée | ✅ | IndexedDB queue |
| Consultation journal | ✅ | Cache Dexie (TTL 10 min) |
| Génération rapport PDF | ❌ | Requiert serveur |

## Architecture Offline

```
Action utilisateur
  ↓
useOfflineSync.enqueue(type, journalId, endpoint, method, payload)
  ↓
IndexedDB → actions_queue (status: pending)
  ↓
Optimistic update UI immédiat
  ↓
Si online  → sync immédiat (100ms)
Si offline → queue attend
  ↓
navigator.onLine event → syncQueue()
  ↓
Exponential backoff retry
  ↓
Idempotency-Key → no duplicate server-side
```

## Exponential Backoff

```typescript
function backoffDelay(attempt: number): number {
  return Math.min(Math.pow(2, attempt) * 1000, 16_000);
  // 0 → 1s | 1 → 2s | 2 → 4s | 3 → 8s | 4 → 16s | 5+ → FAILED
}
```

## IndexedDB Schema (Dexie)

```typescript
// actions_queue
{
  id?:              number;       // auto-increment
  action_type:      string;       // 'attendance' | 'photo' | 'incident' | 'close_journal'
  journal_id:       string;       // UUID
  endpoint:         string;       // ex: '/journals/uuid/attendance'
  method:           'POST' | 'PATCH';
  payload:          object;
  idempotency_key:  string;       // UUID généré client
  status:           'pending' | 'uploading' | 'synced' | 'failed';
  attempts:         number;
  last_error?:      string;
  created_at:       number;       // timestamp ms
  synced_at?:       number;
}

// cached_data
{
  key:        string;   // ex: 'journal:today:uuid'
  data:       unknown;
  expires_at: number;
}
```

## Sync States (UI)

| State | Badge | Condition |
|-------|-------|-----------|
| `synced` | ✅ Synchronisé | Queue vide, online |
| `pending` | ⏳ X en attente | Queue non vide, online |
| `uploading` | 📤 Envoi... | Sync active |
| `failed` | ❌ Erreur sync | Max tentatives atteintes |
| `offline` | 🔴 Hors ligne | `navigator.onLine === false` |

## Photo Pipeline Offline

```
1. Capture (device camera / input file)
2. Compress local → canvas JPEG 80%, resize max 1200px
3. Blob → base64 → stocker dans payload IndexedDB
4. Enqueue action avec metadata
5. Online → upload FormData multipart vers serveur
6. Succès → mark synced, supprimer blob local
```

## Idempotence

Chaque action porte une `idempotency_key` UUID générée côté client.
Le serveur renvoie la même réponse si la clé est reçue 2 fois — aucun effet de bord.

```php
// Laravel — pattern dans chaque Action
$existing = Model::where('idempotency_key', $data['idempotency_key'])->first();
if ($existing) return $existing;
```

## Conflict Resolution (V1)

- **Last-write-wins** pour les champs simples
- **Preserve user intent** quand possible
- **Ne jamais perdre silencieusement** une donnée terrain
- Notifier l'utilisateur si un conflit important est détecté

## Service Worker

```
Cache-first  → assets statiques (JS, CSS, images)
Network-first → appels API (données dynamiques)
Background Sync → tag 'sync-btp-queue' → déclenche syncQueue() client
Push → notifications alertes terrain
```

## Core Rules
- Ne jamais bloquer l'utilisateur en attente de réseau
- Toujours afficher l'état de sync visible
- Nettoyer les actions synced > 7 jours (cleanupSynced)
- Garder IndexedDB < 50MB
- Max 5 tentatives avant de marquer FAILED

## Never Do
- Ne jamais perdre une action terrain silencieusement
- Ne jamais cacher un état failed à l'utilisateur
- Ne jamais créer de duplicate sans idempotency_key
- Ne jamais bloquer la clôture si des actions sont en pending

## Expected Output
Quand invoqué, proposer :
- Schema IndexedDB complet (Dexie)
- Hook `useOfflineSync` avec queue + backoff
- Service Worker (cache-first / network-first / background sync)
- Pipeline photo (compression + upload différé)
- Sync states composant UI (SyncStatus badge)
- Tests : offline → reconnect → sync auto
