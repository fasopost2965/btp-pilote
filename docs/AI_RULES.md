# AI_RULES.md — BTP Pilote

## 1) Mission du produit

BTP Pilote est un SaaS BTP marocain **mobile-first, offline-first, centré terrain**.

Son rôle est de devenir le système d'exploitation quotidien du chantier pour les PME BTP :
- suivre le chantier jour par jour,
- capter les actions terrain (pointage, photos, incidents),
- journaliser chaque journée (JournalChantier),
- gérer les incidents et blocages,
- suivre les photos et preuves visuelles,
- tracer les pointages,
- produire des rapports simples et shareables,
- rester utilisable dans des conditions réelles de terrain (soleil, 3G instable, fatigue).

**Le cœur du produit est `JournalChantier`.**

**Règle fondamentale :**
> **1 jour = 1 chantier = 1 journal.**

Le produit doit être **plus simple que WhatsApp + papier**.

---

## 2) Philosophie produit

Toujours privilégier :
- **simplicité** — chaque fonctionnalité coûte de la complexité
- **vitesse d'usage** — moins de 3 taps pour une action clé
- **clarté** — pas de jargon ERP sur le terrain
- **robustesse** — les données terrain ne doivent jamais se perdre
- **usage terrain** — conçu pour quelqu'un debout, en mouvement, concentré
- **Android-first** — optimisé pour Android 8+, milieu/bas de gamme
- **offline-first** — tout ce qui est critique terrain fonctionne hors ligne
- **workflow-centric** — API et UI suivent les workflows réels, pas des modèles génériques
- **journal-driven** — tout gravite autour du JournalChantier
- **faible charge cognitive** — l'utilisateur ne doit pas réfléchir

Le produit ne doit jamais devenir un ERP générique.
Il doit rester un outil de terrain, utile, léger, concret, orienté action.

---

## 3) Ce que le produit n'est pas

BTP Pilote **n'est pas** :
- un ERP complet,
- un logiciel comptable,
- un BPM (Business Process Management),
- un outil BIM,
- une suite RH,
- un moteur de workflow entreprise complexe,
- une plateforme de microservices,
- un outil de gestion projet lourd (pas de Gantt, pas de PMO).

Si une idée rapproche le projet d'un de ces systèmes, elle est **hors scope V1** sauf validation explicite.

---

## 4) Scope MVP

Le MVP doit rester centré sur :
- **JournalChantier** — l'agrégat central, 1 par jour par chantier
- **Pointage** — enregistrement rapide de présence/heures
- **Photos chantier** — upload rapide, compression locale, timeline
- **Incidents** — signalement simple avec photo + priorité
- **Remarques** — notes libres dans le journal
- **Matériaux simples** — consommation, livraison, retards basiques
- **Milestones simples** — événements d'avancement (pas de Gantt)
- **Validation de journée** — clôture explicite avec génération rapport
- **Rapports journaliers** — PDF + WhatsApp, max 1 page
- **Alertes essentielles** — pointage oublié, chantier bloqué, budget dépassé
- **Tenant-aware SaaS** — multi-tenant dès le départ, isolation stricte
- **Offline-first** — tout ce qui est critique terrain fonctionne hors ligne

Tout le reste est **secondaire** ou **hors scope V1**.

Si une fonctionnalité n'aide pas **directement** le chantier, le journal, la direction ou la clôture de journée,
elle doit être repoussée.

---

## 5) Règles de décision produit

Avant de proposer une solution, toujours vérifier :

- [ ] Est-ce utile au terrain ?
- [ ] Est-ce simple à comprendre ?
- [ ] Est-ce simple à utiliser ?
- [ ] Est-ce compatible avec l'offline-first ?
- [ ] Est-ce compatible avec un Android bas/milieu de gamme ?
- [ ] Est-ce compatible avec une PME BTP de 10 à 100 employés ?
- [ ] Est-ce compatible avec le cadrage V1 ?
- [ ] Cela rend-il le produit plus simple ou plus complexe ?

Si la réponse est **non** à une de ces questions, **simplifier ou refuser** la proposition.

---

## 6) Interdictions fortes

🚫 **NEVER** :
- transformer le produit en ERP
- introduire des microservices
- introduire de la complexité inutile
- créer des permissions avancées sans besoin réel
- créer un gros système de tickets
- créer un Gantt complexe
- créer une architecture trop abstraite
- ajouter des couches d'architecture non justifiées
- sur-normaliser la base de données
- créer des fonctionnalités "nice to have" qui ne servent pas le terrain
- utiliser des patterns trop sophistiqués (CQRS lourd, DDD académique)
- abstraire ou généraliser quand la simplicité suffit

---

## 7) Architecture cible

Architecture recommandée :
- **Modular Monolith** — un seul déploiement, logique modulaire
- **Laravel 11** — framework backend
- **PostgreSQL** — base de données relationnelle
- **React/PWA** — frontend + mobile
- **Tenant-aware** — dès le début, isolation stricte
- **Event-driven light** — événements métier simples, pas de Kafka
- **Queue-based sync** — Redis pour les jobs de background
- **Thin Controllers** — logique métier dans Actions/Services
- **DTOs** — transfert de données explicite
- **Jobs** — tâches asynchrones (rapports, uploads, sync)
- **Services explicites** — pas de helpers magiques
- **Tests automatisés** — coverage > 70% sur les workflows critiques

**À éviter** :
- Microservices
- CQRS lourd
- DDD académique
- Patterns trop sophistiqués
- Sur-abstraction

L'architecture doit rester **lisible, maintenable et rapide à faire évoluer**.

---

## 8) Domain Language

Le vocabulaire métier doit rester cohérent et stable.

**Termes de référence** :
- `JournalChantier` — l'agrégat central, 1 par jour × 1 chantier
- `Chantier` — site de travail, appartient à un tenant
- `Pointage` — enregistrement de présence ouvrier
- `PhotoChantier` — photo terrain avec metadata
- `Incident` — signalement problème
- `Matériau` — ressource consommée/livrée
- `Milestone` — événement d'avancement chantier
- `ClôtureJour` — validation + génération rapport
- `RapportJournalier` — output texte/PDF du journal
- `Tenant` — entreprise cliente (multi-tenant)
- `Direction` — utilisateur siège/gestion
- `Chef de chantier` — utilisateur terrain responsable
- `Équipe terrain` — ouvriers/équipes chantier

**Ne pas inventer de synonymes techniques inutiles** si un mot métier clair existe déjà.

---

## 9) Règles offline-first

Toute action critique terrain doit fonctionner **hors ligne**.

**Obligatoirement offline** :
- Pointage
- Ajout de photos
- Signalement d'incident
- Remarques
- Clôture de journée
- Préparation de rapport

Le système doit gérer :
- Queue locale (IndexedDB)
- Pending actions
- Retry automatique avec exponential backoff
- Upload différé pour les photos (compression avant)
- Cache local pour les données essentielles
- Sync states visibles : `synced | pending | uploading | failed | offline`
- Erreurs réseau explicites
- Reprise après reconnexion (automatic retry)

**Le comportement offline doit être explicite et visible** pour l'utilisateur.

---

## 10) Règles de synchronisation

Le sync doit être simple, robuste et testable.

**Toujours favoriser** :
- Actions idempotentes (chaque action peut être rejoué sans effet dupliqué)
- Payloads clairs et versionnés
- Reprise sur erreur (exponential backoff: 1s, 2s, 4s, 8s, max)
- Gestion explicite des conflits
- Priorité aux actions critiques
- Validation côté serveur (jamais faire confiance au client)

**En cas de conflit** :
- Préserver l'intention utilisateur quand c'est possible
- Éviter la perte de données
- Signaler clairement le problème
- Rester simple dans la résolution

**Ne jamais cacher un conflit important.**

---

## 11) Règles UX

L'UX doit respecter les conditions réelles du chantier :
- Soleil (lisibilité faible contraste)
- Poussière (pas d'écran tactile capricieux)
- Fatigue (cognition réduite en fin de journée)
- Faible réseau (3G instable)
- Android bas de gamme (RAM faible, écrans 5")
- Attention limitée (l'utilisateur est concentré sur le chantier)

**Règles UX** :
- **Max 5 actions principales par écran**
- **Gros boutons** (56px hauteur min, touch target 48×48 dp)
- **Libellés simples** (français clair, pas de jargon ERP)
- **Formulaires courts** (3 champs max par étape)
- **Pas de scroll obligatoire** (contenu visible au premier coup d'œil)
- **Pas de jargon ERP**
- **Interactions rapides** (< 500ms retour visuel)
- **Navigation claire** (jamais > 3 niveaux de profondeur)
- **États vides utiles** (pas de page vide, message clair)
- **Retours visuels immédiats** (loading states, success badges, error messages)

Chaque flux doit être pensé pour être **exécuté en quelques secondes**.

---

## 12) Règles mobile

Le mobile est **prioritaire**.

**Toujours optimiser pour** :
- Android (8.0+)
- Faible RAM (≤2GB)
- Faible stockage (≤32GB)
- 3G instable (latence 100-500ms)
- Usage terrain d'une seule main si possible

**Toujours limiter** :
- Lourdeur des écrans
- Re-renders inutiles
- Gros bundles (< 500KB gzip)
- Écrans trop denses
- Tables illisibles sur mobile
- Animations lourdes

L'application mobile doit rester **plus simple et plus rapide** que les solutions de contournement actuelles (WhatsApp + photos + papier).

---

## 13) Règles tenant-aware

BTP Pilote est **multi-tenant dès le début**.

**Règles obligatoires** :
- Chaque donnée métier appartient à un `tenant_id`
- Chaque requête doit respecter le `tenant_id` courant
- Chaque mutation doit valider le `tenant_id` (jamais faire confiance au client)
- **Aucune fuite inter-tenant** (zéro accès accidentel à des données d'autres entreprises)
- Aucun accès global accidentel

**Tables tenant-owned** :
```sql
chantiers, journals, attendances, photos, incidents, materials,
milestones, closures, invoices, quotes, reports, users
```

Toute table tenant-owned doit porter le lien de tenant via `tenant_id` (UUID foreign key).

**Toute logique de sécurité doit être pensée tenant-first.**

---

## 14) Règles code

Toujours privilégier :
- Controllers fins (< 200 lignes)
- Actions explicites (Action class = 1 workflow step)
- DTOs (Data Transfer Objects) pour la validation
- Validation claire (Form Request ou DTO validation)
- Policies simples (4 rôles max)
- Events métiers (JournalStarted, IncidentReported, etc.)
- Jobs pour les tâches de fond (report generation, photo upload)
- Tests automatisés (>70% coverage workflow critique)

**À éviter** :
- Contrôleurs surchargés
- Logique métier dispersée
- Code dupliqué
- Helpers magiques
- Abstractions inutiles
- Code "générique" quand le métier est clair

**Le code doit être lisible par un humain après plusieurs semaines.**

---

## 15) Règles d'événements

Utiliser des événements métiers simples lorsque cela apporte de la clarté :

```php
JournalStarted
AttendanceValidated
PhotoUploaded
IncidentReported
MaterialEventLogged
MilestoneReached
JournalClosed
ReportGenerated
```

**Les événements doivent servir** :
- Notifications (Push, Email, WhatsApp)
- Rapports automatiques
- Audit trail
- Automation future
- Analytics futures

**Ne pas transformer l'événementiel en complexité artificielle.**

---

## 16) Règles de reporting

Les rapports doivent rester :
- **Rapides à générer** (déclenché auto après clôture journal, < 5s)
- **Faciles à lire** (max 1 page A4)
- **Utiles pour la direction** (alertes, blocages, KPIs)
- **Utiles pour le chef de chantier** (prochaines actions, incidents)
- **Exploitables via PDF ou WhatsApp**

Un bon rapport doit permettre de comprendre rapidement :
- ce qui a été fait (milestones, photos, pointage)
- qui était présent (attendance summary)
- quels incidents ont été signalés (avec priorité)
- quels blocages existent
- quelles actions restent à faire

**Les rapports V1 ne doivent pas devenir des tableaux de bord BI.**

---

## 17) Règles qualité

Toujours proposer :
- La solution la plus simple viable
- Le minimum utile
- Le chemin le plus robuste
- Les tests les plus pertinents
- Les dépendances les plus limitées

**Avant de créer une complexité technique, demander** :
- Est-ce indispensable ?
- Est-ce aligné avec V1 ?
- Est-ce réellement utile au terrain ?
- Est-ce qu'une version plus simple existe ?

Si oui, **choisir la version plus simple**.

---

## 18) Règles de refactor

Lorsqu'un refactor est proposé :
- Préserver le comportement métier
- Préserver le scope MVP
- Préserver l'offline-first
- Préserver la simplicité
- Améliorer la lisibilité
- Réduire la dette technique
- **Ne pas introduire de nouvelle complexité sans bénéfice clair**

Un bon refactor doit rendre le code **plus stable, pas juste plus moderne**.

---

## 19) Règles de génération par Claude

Quand Claude génère du code ou une architecture, il doit :
- Respecter ce fichier `AI_RULES.md`
- Respecter le cadrage produit (`cadrage_saas_btp_maroc_v_1_reference.md`)
- Rester centré sur **JournalChantier**
- Éviter les dérives ERP
- Éviter les abstractions inutiles
- Privilégier les **workflows concrets**
- **Signaler les tradeoffs** explicitement
- Proposer la **solution la plus simple viable**

Si une demande sort du scope, Claude doit :
1. **Signaler clairement** : "Ceci sort du scope V1"
2. **Proposer une alternative V1** : "Voici une approche minimaliste..."
3. **Documenter le pourquoi** : "On peut l'ajouter en V2 si..."

---

## 20) Priorités absolues

Ordre de priorité du produit :

1. **Fiabilité terrain** — zéro perte de données, même offline
2. **Offline-first** — tous les workflows critiques terrain
3. **Simplicité UX** — moins de taps, moins de réflexion
4. **JournalChantier** — le cœur du produit
5. **Tenant safety** — isolation stricte, zéro fuite
6. **Rapidité d'usage** — < 3s par action clé
7. **Qualité des rapports** — utiles et shareables
8. **Maintenabilité du code** — lisibilité > performance prématurée

Si un choix améliore une priorité mais **dégrade fortement une autre**, il doit être **discuté avant d'être adopté**.

---

## 21) Checklist avant toute génération majeure

Avant de générer du code ou une architecture, Claude doit vérifier :

- [ ] Le scope MVP (cela n'ajoute-t-il pas hors-scope ?)
- [ ] Le respect du JournalChantier (cela tourne-t-il autour du journal ?)
- [ ] Le respect de l'offline-first (ça marche hors ligne ?)
- [ ] Le respect du tenant-aware (isolation stricte ?)
- [ ] Le niveau de complexité (cela reste-t-il simple ?)
- [ ] La cohérence UX (max 5 actions par écran ?)
- [ ] La simplicité de la solution (existe-t-il une version plus simple ?)
- [ ] La compatibilité mobile terrain (Android bas de gamme ?)

Si un point bloque, **ajuster avant de continuer**.

---

## 22) Règle finale

BTP Pilote doit rester :
- **Utile** — résout vraiment le problème du chantier
- **Simple** — moins de confusion que WhatsApp + papier
- **Robuste** — zéro perte de données
- **Terrain-first** — conçu pour quelqu'un debout sur un chantier
- **Offline-first** — fonctionne sans réseau
- **Centré sur la journée chantier** — 1 journal = 1 journée
- **Centré sur le journal** — tout gravite autour
- **Centré sur l'action** — pointer, photographier, signaler, clôturer

**Tout le reste doit servir cette mission.**

Si une idée s'éloigne de cette mission, elle est **à repousser ou à simplifier**.

---

## Format YAML pour CI/CD & Tooling

```yaml
project: btp-pilote
version: 1.0.0-MVP
stack:
  backend: Laravel 11 + PostgreSQL
  frontend: React 18 + PWA
  mobile: React PWA (Android-first)
  queue: Redis
  storage: S3/R2/MinIO

core_rules:
  - offline_first: true
  - journal_driven: true
  - terrain_first: true
  - android_first: true
  - multi_tenant: true
  - max_roles: 4
  - max_actions_per_screen: 5
  - min_touch_target_dp: 48
  - max_report_pages: 1

forbidden:
  - microservices
  - ERP_expansion
  - complex_BPM
  - BIM_tools
  - Gantt
  - advanced_accounting

approval_gates:
  - scope_aligned: "Est-ce dans le scope MVP ?"
  - journal_focused: "Cela tourne-t-il autour du journal ?"
  - terrain_useful: "C'est utile au terrain ?"
  - simplicity_check: "C'est plus simple qu'avant ?"
```

---

**Document maintenu à jour : 18 janvier 2025**

**Prochaine révision : après intégration première feature MVP (pointage).**
