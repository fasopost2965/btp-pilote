---
name: Generate Journal
description: Domaine JournalChantier — agrégat central de BTP Pilote. Génère migrations, modèles Eloquent, Actions, Events, lifecycle (draft→open→closed), règle fondamentale 1 jour = 1 chantier = 1 journal.
triggers:
  - journal
  - JournalChantier
  - pointage
  - clôture
  - lifecycle
  - draft
  - open
  - closed
  - attendance
  - incident
  - milestone
  - generate journal
  - journal du jour
---

# Generate Journal

## Purpose
Utilise ce skill pour tout ce qui touche au domaine `JournalChantier` :
création, lifecycle, sous-entités (Attendance, Photo, Incident, Material, Milestone, DayClosure), events, API endpoints.

## Règle fondamentale

> **1 jour = 1 chantier = 1 journal.**

Contrainte DB obligatoire : `UNIQUE(chantier_id, date)` sur la table `journals`.

## Lifecycle

```
draft ──→ open ──→ closed
              ↑
         (seul état où ajout est possible)
```

| Status | Signification | Transitions |
|--------|--------------|-------------|
| `draft` | Créé, pas encore actif | → `open` |
| `open`  | Journée en cours — ajouts possibles | → `closed` |
| `closed`| Clôturé — lecture seule, rapport généré | terminal |

## Domain Model

```
JournalChantier (agrégat central)
  ├── Attendance[]      pointages ouvriers
  ├── PhotoChantier[]   preuves visuelles
  ├── Incident[]        signalements
  ├── Material[]        consommation / livraisons
  ├── Milestone[]       étapes d'avancement
  ├── DayClosure        validation clôture (1:1)
  └── Report            rapport PDF/WhatsApp (1:1)
```

## Champs clés de JournalChantier

```sql
id               UUID primary key
tenant_id        UUID FK → tenants
chantier_id      UUID FK → chantiers
chef_id          UUID FK → users
date             DATE
status           ENUM(draft, open, closed)
resume           TEXT nullable
blockers         TEXT nullable
meteo            JSON nullable
idempotency_key  STRING unique nullable  ← offline sync
UNIQUE(chantier_id, date)
```

## Events métier

```php
JournalStarted        { journal }
AttendanceValidated   { journal, attendance }
PhotoUploaded         { journal, photo }
IncidentReported      { journal, incident }
MaterialEventLogged   { journal, material }
MilestoneReached      { journal, milestone }
JournalClosed         { journal, closure }
ReportGenerated       { journal, report }
```

## Actions (domain logic — thin controllers)

```php
CreateJournalAction      → crée ou retourne journal du jour (idempotent)
ValidateAttendanceAction → enregistre pointage, vérifie journal ouvert
UploadPhotoAction        → stocke photo, déclenche PhotoUploaded
ReportIncidentAction     → crée incident, déclenche IncidentReported
CloseJournalAction       → clôture, calcule stats, dispatch GenerateReportJob
```

## Idempotence dans les Actions

```php
// Pattern obligatoire dans chaque Action
if (!empty($data['idempotency_key'])) {
    $existing = Model::where('idempotency_key', $data['idempotency_key'])->first();
    if ($existing) return $existing; // replay safe
}
```

## API Endpoints (verbes métier, pas CRUD générique)

```
GET  /chantiers/{id}/journals/today   → journal du jour (ou null)
POST /chantiers/{id}/journals/open    → ouvre/crée journal du jour
GET  /journals/{id}                   → journal complet avec relations
POST /journals/{id}/attendance        → enregistre pointage
POST /journals/{id}/photos            → upload photo
POST /journals/{id}/incidents         → signale incident
POST /journals/{id}/materials         → enregistre matériau
POST /journals/{id}/milestones        → enregistre milestone
POST /journals/{id}/close             → clôture journée
GET  /journals/{id}/report            → rapport PDF
```

## Règles métier obligatoires

- `abort_if($journal->isClosed(), 422, 'Journal déjà clôturé.')` dans chaque Action
- Clôture : calcul auto des stats (`nb_ouvriers`, `nb_photos`, `nb_incidents`)
- Après clôture : `GenerateReportJob::dispatch($journal->id)->onQueue('reports')`
- Journal du jour : `whereDate('date', today())` — pas de date passée possible en V1
- Toutes les sous-entités héritent de `tenant_id` du journal

## Tests obligatoires

```php
test_chef_peut_ouvrir_journal_du_jour()
test_ouvrir_journal_deux_fois_est_idempotent()
test_chef_peut_enregistrer_pointage()
test_chef_peut_signaler_incident()
test_chef_peut_cloturer_journal()
test_journal_cloture_ne_peut_plus_etre_modifie()
test_rapport_genere_apres_cloture()
```

## Never Do
- Ne jamais permettre 2 journals le même jour sur le même chantier
- Ne jamais modifier un journal clôturé
- Ne jamais perdre une action terrain (idempotency obligatoire)
- Ne jamais transformer le journal en formulaire complexe

## Expected Output
Quand invoqué, proposer :
- Migration `journals` avec contrainte UNIQUE
- Modèle `JournalChantier` avec relations Eloquent + scopes
- Les 5 Actions avec idempotence + abort_if
- Les 8 Events
- Controller thin `JournalController`
- Tests lifecycle complets
