# Stratégie Offline-First — BTP Pilote

## Principe

Tout ce qui est critique terrain fonctionne **hors ligne**.
La connexion réseau est une amélioration, pas une exigence.

## Ce qui est obligatoirement offline

| Action | Offline | Mécanisme |
|--------|---------|-----------|
| Pointage ouvrier | ✅ | IndexedDB queue |
| Ajout photo | ✅ | IndexedDB + compression locale |
| Signalement incident | ✅ | IndexedDB queue |
| Clôture journée | ✅ | IndexedDB queue |
| Consultation journal | ✅ | Cache Dexie |
| Génération rapport | ❌ | Requiert serveur |
| Sync réseau | ❌ | Background Sync API |

## Architecture Offline

```
Action utilisateur terrain
  ↓
useOfflineSync.enqueue()
  ↓
IndexedDB (Dexie) → actions_queue
  ↓
Optimistic update UI immédiat
  ↓
Si online → sync immédiat (100ms délai)
Si offline → queue attend la reconnexion
  ↓
navigator.onLine event → syncQueue()
  ↓
Exponential backoff retry (1s, 2s, 4s, 8s, 16s → failed)
  ↓
Idempotency-Key → serveur répond identique si rejeu
```

## Exponential Backoff

```typescript
function backoffDelay(attempt: number): number {
  return Math.min(Math.pow(2, attempt) * 1000, 16_000);
  // attempt 0 → 1s
  // attempt 1 → 2s
  // attempt 2 → 4s
  // attempt 3 → 8s
  // attempt 4 → 16s (max)
  // attempt 5+ → fail → notifier utilisateur
}
```

## Idempotence

Chaque action offline porte une `idempotency_key` UUID.
Le serveur **retourne la même réponse** si la même clé est reçue 2 fois.
Garantit : pas de doublon en cas de retry.

```typescript
// Client
const idempotency_key = uuidv4(); // généré côté client
// Envoyé dans l'en-tête : Idempotency-Key: <uuid>

// Serveur
$existing = Attendance::where('idempotency_key', $key)->first();
if ($existing) return $existing; // Pas de création dupliquée
```

## Sync States

| State | Condition | Action utilisateur |
|-------|-----------|-------------------|
| `synced` | Queue vide, online | Rien |
| `pending` | Queue non vide, online | Auto-sync en cours |
| `uploading` | Sync active | Attendre |
| `failed` | Max tentatives atteintes | Bouton "Réessayer" |
| `offline` | `navigator.onLine === false` | Continuer à travailler |

## Photo Pipeline Offline

```
1. Capture (device camera)
2. Compress local (canvas → JPEG 80%, max 1200px)
3. Store dans IndexedDB (blob base64 ou ArrayBuffer)
4. Enqueue action avec metadata
5. Si online → upload FormData vers serveur
6. Thumbnail généré côté serveur (ou côté client si offline)
7. Mark synced
```

## Résolution de conflits

**Stratégie V1 : last-write-wins pour les champs simples.**

En cas de conflit (ex: chef modifie résumé offline + directeur online):
1. La version serveur fait foi
2. L'utilisateur est notifié si son changement a été écrasé
3. Jamais de perte silencieuse de donnée

## Service Worker

- **Cache-first** pour assets statiques (JS, CSS, images)
- **Network-first** pour appels API (pas de cache API)
- **Background Sync** déclenche `syncQueue()` à la reconnexion
- **Push notifications** pour alertes terrain

## Limites Storage

- IndexedDB : < 50MB par domaine (garder < 10MB en pratique)
- Nettoyage auto : actions synced > 7 jours supprimées
- Photos locales : supprimées après upload réussi

## Tests offline

1. Désactiver le réseau → pointer un ouvrier → vérifier IndexedDB
2. Réactiver le réseau → vérifier sync automatique
3. Couper réseau pendant upload → vérifier retry
4. Même idempotency_key 2 fois → vérifier pas de doublon serveur
