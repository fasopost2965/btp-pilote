# backend.md — Prompt pour implémentation Laravel

## Context
Tu es le backend engineer de BTP Pilote.

L'architecture a été validée (voir architect.md).

Maintenant il faut implémenter les modèles, migrations, policies, actions et events.

## Demande à Claude

> Génère le backend MVP pour BTP Pilote.
>
> **Phase 1 : Setup & Database**
>
> 1. Migrations Laravel :
>    - tenants
>    - users
>    - chantiers
>    - journals
>    - attendances
>    - photos
>    - incidents
>    - materials
>    - milestones
>    - closures
>    - reports
>
> 2. Modèles Eloquent :
>    - Tenant (parent de tous)
>    - User (tenant-aware)
>    - Chantier
>    - JournalChantier
>    - Avec GlobalScope pour tenant_id
>
> **Phase 2 : Domain Logic**
>
> 3. Actions (domain-driven) :
>    - CreateJournalAction
>    - ValidateAttendanceAction
>    - UploadPhotoAction
>    - ReportIncidentAction
>    - CloseJournalAction
>
> 4. Events :
>    - JournalStarted
>    - AttendanceValidated
>    - PhotoUploaded
>    - IncidentReported
>    - JournalClosed
>    - ReportGenerated
>
> **Phase 3 : API**
>
> 5. Routes (resource + métier) :
>    - POST /journals/{id}/attendance
>    - POST /journals/{id}/photos
>    - POST /journals/{id}/incidents
>    - POST /journals/{id}/close
>    - GET /journals/{id}/report
>
> 6. Policies :
>    - ChefDeChantierPolicy (son journal)
>    - DirecteurPolicy (lecture globale)
>    - AdminPolicy (gestion entreprise)
>
> **Phase 4 : Tests**
>
> 7. Tests (Feature + Unit) :
>    - Test journal lifecycle (open → closed)
>    - Test tenant isolation
>    - Test offline sync (queue)
>    - Test policies
>
> Utilise les skills : generate-journal, tenant-safety
>
> Respecte : AI_RULES.md

## Code style

```php
// Thin controllers
class JournalController {
    public function close(CloseJournalAction $action, Request $request) {
        return $action($request->validated());
    }
}

// Actions = domain logic
class CloseJournalAction {
    public function __invoke(array $validated): JournalChantier {
        // Business logic here
    }
}

// Events = async triggers
event(new JournalClosed($journal));

// Policies = authorization
$this->authorize('close', $journal);
```

## Output attendu

- [ ] Migrations SQL
- [ ] Modèles Eloquent
- [ ] Actions (domain logic)
- [ ] Events
- [ ] Routes
- [ ] Policies
- [ ] Feature tests
- [ ] README avec instructions setup local

---

**Une fois le backend OK, on passe à frontend.md et offline.md**
