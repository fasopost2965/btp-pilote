# Architecture MVP — BTP Pilote

## Résumé

- **Pattern**: Modular Monolith (pas de microservices)
- **Stack**: Laravel 11 + PostgreSQL | React 18 PWA
- **Tenant**: Multi-tenant strict, `tenant_id` sur chaque table métier
- **Offline**: IndexedDB + Service Worker + exponential backoff
- **Core**: `JournalChantier` — 1 jour = 1 chantier = 1 journal

---

## Checklist alignement

- [x] Scope MVP respecté
- [x] Offline-first pour tout le critique terrain
- [x] Tenant-safe (isolation stricte)
- [x] Mobile-friendly Android-first
- [x] Terrain-first

---

## Domain Model

```
Tenant (entreprise cliente)
  └── User (4 rôles : admin, directeur, chef_chantier, comptable)
  └── Chantier (site de travail)
        └── JournalChantier (1 par jour, agrégat central)
              ├── Attendance[]       (pointages ouvriers)
              ├── PhotoChantier[]    (preuves visuelles)
              ├── Incident[]         (signalements)
              ├── Material[]         (consommation/livraisons)
              ├── Milestone[]        (étapes d'avancement)
              └── DayClosure         (validation clôture)
                    └── Report       (PDF généré auto)
```

---

## Entity Relationships (Eloquent)

```php
Tenant        hasMany  User, Chantier
User          belongsTo Tenant
Chantier      belongsTo Tenant; hasMany JournalChantier
JournalChantier belongsTo Chantier, Tenant; hasMany Attendance, PhotoChantier, Incident, Material, Milestone; hasOne DayClosure, Report

// GlobalScope tenant_id appliqué sur toutes les entités métier
```

---

## Event Flow

```
Journée commence
  → POST /chantiers/{id}/journals/today
  → [Event] JournalStarted

Pointage équipe
  → POST /journals/{id}/attendance
  → [Event] AttendanceValidated

Photos, incidents, matériaux (tout au long de la journée)
  → POST /journals/{id}/photos       → [Event] PhotoUploaded
  → POST /journals/{id}/incidents    → [Event] IncidentReported
  → POST /journals/{id}/materials    → [Event] MaterialEventLogged

Milestone optionnel
  → POST /journals/{id}/milestones   → [Event] MilestoneReached

Clôture journée (fin de journée)
  → POST /journals/{id}/close
  → [Event] JournalClosed
  → [Job]   GenerateReportJob (async, Redis)
  → [Event] ReportGenerated
  → Notification WhatsApp/Email
```

---

## Tenant Isolation Strategy

**Règle : zéro accès inter-tenant possible.**

```
1. TenantScope (GlobalScope Eloquent) — filtre automatique tenant_id sur tous les modèles
2. TenantMiddleware — résout le tenant courant depuis JWT, stocke dans contexte
3. Actions — valident tenant_id avant toute mutation
4. Policies — autorisent selon rôle ET tenant
5. Tests — vérifient l'isolation sur chaque endpoint critique
```

Middleware order: `api → auth:sanctum → tenant → throttle`

---

## API Endpoints (action-driven, pas CRUD générique)

```
# Journals
GET    /api/chantiers/{id}/journals/today     Récupère ou crée le journal du jour
POST   /api/chantiers/{id}/journals/today/open  Ouvre le journal du jour

# Attendance
POST   /api/journals/{id}/attendance          Enregistre pointages
GET    /api/journals/{id}/attendance          Liste pointages du jour

# Photos
POST   /api/journals/{id}/photos              Upload photo terrain
GET    /api/journals/{id}/photos              Timeline photos du jour

# Incidents
POST   /api/journals/{id}/incidents           Signale un incident
GET    /api/journals/{id}/incidents           Liste incidents du jour

# Matériaux
POST   /api/journals/{id}/materials           Enregistre événement matériau
GET    /api/journals/{id}/materials           Liste matériaux du jour

# Milestones
POST   /api/journals/{id}/milestones          Enregistre milestone

# Clôture
POST   /api/journals/{id}/close               Clôture la journée (génère rapport)
GET    /api/journals/{id}/report              Télécharge le rapport PDF

# Dashboard direction
GET    /api/dashboard/summary                 KPIs agrégés (multi-chantiers)
GET    /api/alerts                            Alertes actives
```

---

## Offline-First Data Flow

```
[Terrain — hors ligne]
  Action utilisateur (pointer, photo, incident)
    ↓
  useOfflineSync hook (React)
    ↓
  1. Optimistic UI update (affichage immédiat)
  2. Ajout à IndexedDB queue (actions_queue)
    ↓
  Si online → sync immédiat → succès → mark synced
  Si offline → queue attend la reconnexion

[Reconnexion]
  navigator.onLine event / Service Worker
    ↓
  Background Sync API
    ↓
  Dépile actions_queue, exponential backoff (1s, 2s, 4s, 8s, 16s → failed)
    ↓
  Succès: retire de la queue, notifie UI
  Échec max: marque failed, notifie utilisateur
```

### Sync States visibles dans l'UI
| State | Icône | Description |
|-------|-------|-------------|
| `synced` | ✅ | Tout synchronisé |
| `pending` | ⏳ | X actions en attente |
| `uploading` | 📤 | Upload en cours |
| `failed` | ❌ | Erreur sync |
| `offline` | 🔴 | Hors ligne |

---

## Audit Trail

Chaque action terrain est tracée :

```sql
-- Table: audit_logs
id, tenant_id, user_id, action, entity_type, entity_id,
payload (jsonb), ip_address, user_agent, created_at
```

Déclenché via Event Listeners sur tous les events métier.

---

## Database Structure (PostgreSQL DDL simplifié)

```sql
-- tenant-owned (tous ont tenant_id UUID FK)
tenants, users, chantiers, journals, attendances,
photos, incidents, materials, milestones, closures, reports

-- shared / system
audit_logs, jobs (Redis queue)
```

---

## Checklist d'implémentation

- [x] Migrations (11 tables)
- [x] Models + GlobalScope TenantScope
- [x] BelongsToTenant trait
- [x] Actions (domain logic)
- [x] Events (async triggers)
- [x] Controllers (thin)
- [x] Form Requests (validation)
- [x] TenantMiddleware
- [x] Policies (4 rôles)
- [x] GenerateReportJob
- [x] Routes API
- [x] Tests Feature (lifecycle + isolation)
- [x] React screens (mobile terrain)
- [x] useOfflineSync hook
- [x] Dexie.js IndexedDB
- [x] Service Worker (PWA)

---

## Notes & Tradeoffs

- **Modular monolith** choisi pour la simplicité de déploiement V1. Migration microservices n'est pas dans le scope.
- **GlobalScope Eloquent** pour tenant_id : simple et sûr, pas besoin de passer manuellement tenant_id dans chaque requête.
- **IndexedDB (Dexie.js)** pour l'offline : mature, performant, supporté Android Chrome.
- **Background Sync API** pour le sync automatique : fallback en polling si non supporté.
- **Rapport V1** = template Blade → PDF via Dompdf. Pas de BI complexe.
