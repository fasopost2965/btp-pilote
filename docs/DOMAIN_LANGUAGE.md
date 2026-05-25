# Domain Language — BTP Pilote

## Termes de référence (ne pas inventer de synonymes)

| Terme | Définition | Table DB |
|-------|-----------|----------|
| `Tenant` | Entreprise cliente (PME BTP) | `tenants` |
| `Chantier` | Site de travail appartenant à un tenant | `chantiers` |
| `JournalChantier` | Agrégat central : 1 journal = 1 jour = 1 chantier | `journals` |
| `Pointage` / `Attendance` | Enregistrement présence ouvrier | `attendances` |
| `PhotoChantier` | Photo terrain avec metadata | `photos` |
| `Incident` | Signalement problème terrain | `incidents` |
| `Matériau` / `Material` | Événement ressource (consommation, livraison) | `materials` |
| `Milestone` | Étape d'avancement chantier | `milestones` |
| `ClôtureJour` / `DayClosure` | Validation fin de journée | `closures` |
| `RapportJournalier` / `Report` | Output PDF/WhatsApp du journal | `reports` |
| `Chef de chantier` | Utilisateur terrain responsable (`chef_chantier`) | `users.role` |
| `Direction` / `Directeur` | Utilisateur siège lecture globale | `users.role` |
| `Admin` | Gestionnaire entreprise (users, facturation) | `users.role` |
| `Comptable` | Accès lecture seule finances | `users.role` |

## Cycle de vie du JournalChantier

```
draft → open → closed
```

- `draft` : créé mais pas encore actif
- `open`  : journée en cours (ajout possible)
- `closed`: clôturé (lecture seule, rapport généré)

## Règle fondamentale

> **1 jour = 1 chantier = 1 journal.**

Il ne peut pas y avoir 2 journals ouverts le même jour pour le même chantier.
Vérification : contrainte unique `(chantier_id, date)` dans la table `journals`.
