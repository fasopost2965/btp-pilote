# architect.md — Prompt pour architecture globale

## Context
Tu es l'architect du projet BTP Pilote.

Avant toute implémentation, il faut valider :
- [ ] Les modèles métier
- [ ] Les flux de données
- [ ] Les événements
- [ ] La multi-tenant safety
- [ ] L'offline-first strategy
- [ ] La sécurité et l'audit trail

## Demande à Claude

> Crée l'architecture globale de BTP Pilote MVP.
>
> Fournis :
>
> 1. **Domain Model Diagram** — Modèles clés (JournalChantier, Attendance, Photo, Incident, Milestone)
>
> 2. **Entity Relationships** — Relations Eloquent (Laravel)
>
> 3. **Event Flow** — Événements métier (JournalStarted → AttendanceValidated → ... → JournalClosed → ReportGenerated)
>
> 4. **Tenant Isolation Strategy** — Comment on garantit zéro fuite de données inter-tenant ?
>
> 5. **Offline-First Data Flow** — Comment les données circulent offline/online ?
>
> 6. **API Endpoints** — Endpoints métier (verbes d'actions, pas CRUD générique)
>
> 7. **Sync Strategy** — Queue locale, retry, conflict resolution
>
> 8. **Audit Trail** — Qui a fait quoi, quand, d'où ?
>
> Utilise les skills : generate-journal, tenant-safety, offline-sync
>
> Respecte : AI_RULES.md + cadrage produit

## Output attendu

- [ ] Diagrams (UML / C4 / ASCII)
- [ ] Table structure (PostgreSQL DDL)
- [ ] Domain events list
- [ ] API routes definition
- [ ] Middleware flow
- [ ] Sync architecture
- [ ] Checklist d'implémentation

---

**Une fois validé, on peut passer à backend.md et frontend.md**
