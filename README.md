# 🏗️ BTP Pilote — Mobile Field Operating System

> **Le système d'exploitation quotidien du chantier pour les PME BTP marocaines.**

BTP Pilote est un SaaS BTP **mobile-first, offline-first, centré terrain** conçu pour les petites et moyennes entreprises de construction, rénovation et génie civil léger au Maroc.

---

## 🎯 Mission

Devenir **le premier écran ouvert le matin sur chantier.**

Le produit doit être :
- ✅ **Plus simple que WhatsApp + papier**
- ✅ **Offline-first** — fonctionne sans réseau
- ✅ **Android-first** — optimisé pour milieu/bas de gamme
- ✅ **Terrain-first** — conçu pour quelqu'un debout, en mouvement
- ✅ **Journal-driven** — tout gravite autour du JournalChantier

---

## 📋 Scope MVP

| Feature | Status | Notes |
|---------|--------|-------|
| JournalChantier | ✅ | Cœur du système, 1 journal = 1 jour |
| Pointage terrain | ✅ | Enregistrement rapide équipe |
| Photos chantier | ✅ | Timeline, compression, upload différé |
| Incidents | ✅ | Signalement avec priorité |
| Matériaux simples | ✅ | Consommation, livraison, retards |
| Milestones | ✅ | Événements d'avancement |
| Clôture journée | ✅ | Validation + génération rapport |
| Rapports PDF | ✅ | Shareable via WhatsApp |
| Multi-tenant | ✅ | Isolation stricte inter-entreprise |
| Offline-first | ✅ | Queue locale, retries, sync |
| **Hors scope V1** | | |
| ERP complet | ❌ | Trop complexe |
| Comptabilité avancée | ❌ | Délegué au comptable |
| BIM | ❌ | Spécialisé |
| Gantt | ❌ | Overkill |
| Microservices | ❌ | Premature complexity |

---

## 🛠️ Stack Technique

```
Backend:        Laravel 11 + PostgreSQL
Frontend Web:   React 18 + TypeScript
Mobile PWA:     React + Service Worker
Queue:          Redis
Storage:        S3/R2/MinIO
Auth:           JWT + Sessions
Infrastructure: Docker + Docker Compose
```

---

## 🚀 Getting Started

### Prerequisites

- Docker & Docker Compose
- VS Code + Claude for VSCode extension
- Git

### Installation

1. **Clone le repo**
   ```bash
   git clone https://github.com/ton-org/btp-pilote.git
   cd btp-pilote
   ```

2. **Ouvre le Dev Container**
   ```bash
   # VS Code : Cmd+Shift+P → "Dev Containers: Reopen in Container"
   # OU
   docker-compose up -d
   ```

3. **Setup Laravel**
   ```bash
   cd apps/api-laravel
   composer install
   cp .env.example .env
   php artisan key:generate
   php artisan migrate --seed
   ```

4. **Setup React**
   ```bash
   cd apps/web-react
   npm install
   npm start  # or dans le container: port 3000
   ```

5. **Accède à l'app**
   - API Laravel: http://localhost:8000
   - Web: http://localhost:3000
   - MinIO: http://localhost:9001 (minioadmin / minioadmin)

---

## 📁 Structure du Projet

```
btp-pilote/
├── .claude/
│   ├── skills/                    # Skills Claude pour ce projet
│   │   ├── offline-sync/
│   │   ├── generate-journal/
│   │   ├── tenant-safety/
│   │   ├── mobile-ux/
│   │   ├── report-generator/
│   │   └── ui-ux-pro-max/
│   ├── prompts/                   # Prompts démarrage
│   │   ├── architect.md           # Architecture globale
│   │   ├── backend.md             # Laravel implementation
│   │   ├── frontend.md            # React implementation
│   │   └── offline.md             # Sync offline
│   └── instructions.md            # Instructions Claude
├── .devcontainer/
│   ├── devcontainer.json
│   └── docker-compose.yml
├── apps/
│   ├── api-laravel/               # Backend Laravel 11
│   │   ├── app/
│   │   ├── database/
│   │   ├── routes/
│   │   ├── tests/
│   │   └── README.md
│   └── web-react/                 # Frontend React 18
│       ├── src/
│       ├── public/
│       ├── package.json
│       └── README.md
├── docs/
│   ├── AI_RULES.md               # 22 règles fondamentales
│   ├── PRODUCT_SCOPE.md          # Scope MVP détaillé
│   ├── OFFLINE_STRATEGY.md       # Stratégie sync
│   ├── EVENT_MAP.md              # Événements métier
│   └── DOMAIN_LANGUAGE.md        # Vocabulaire métier
├── packages/
│   └── shared/                    # Code partagé (types, utils)
├── docker-compose.yml             # Full stack dev
├── cadrage_saas_btp_maroc_v_1_reference.md
├── README.md                      # This file
└── .gitignore
```

---

## 🎓 Utiliser Claude for VSCode

### 1. Charger le contexte

Dans VS Code :

1. **Ctrl+Shift+P** → `Claude: Open Chat`
2. Drag-drop les fichiers clés dans le chat Claude :
   - `docs/AI_RULES.md`
   - `cadrage_saas_btp_maroc_v_1_reference.md`
   - `.claude/instructions.md`

Ou utilise le symbole `@` :
```
@docs/AI_RULES.md
@cadrage_saas_btp_maroc_v_1_reference.md

Crée l'architecture MVP...
```

### 2. Utiliser les prompts de démarrage

```bash
# Générer l'architecture
@.claude/prompts/architect.md

# Implémenter le backend
@.claude/prompts/backend.md

# Implémenter le frontend
@.claude/prompts/frontend.md

# Configurer la sync offline
@.claude/prompts/offline.md
```

### 3. Référencer les skills

Claude utilisera automatiquement les skills appropriées :

- **offline-sync** → pour la sync, queue, retry
- **generate-journal** → pour le domaine JournalChantier
- **tenant-safety** → pour la multi-tenant, isolation
- **mobile-ux** → pour les écrans terrain Android
- **report-generator** → pour les rapports PDF/WhatsApp
- **ui-ux-pro-max** → pour le design system

---

## 🏛️ Architecture

### Domain Model

```
Tenant (entreprise cliente)
  ├── Chantier (site de travail)
  │   ├── JournalChantier (1 par jour)
  │   │   ├── Attendance (pointages)
  │   │   ├── PhotoUpload (preuves visuelles)
  │   │   ├── IncidentReport (blocages)
  │   │   ├── MaterialEvent (ressources)
  │   │   ├── MilestoneEvent (avancement)
  │   │   └── DayClosure (validation)
  │   └── Report (générés auto)
  └── Users (4 rôles : admin, directeur, chef de chantier, comptable)
```

### Event Flow

```
Jour commence
  → JournalStarted
  → Pointage équipe
  → AttendanceValidated
  → Photos, incidents, matériaux
  → PhotoUploaded, IncidentReported, MaterialEventLogged
  → MilestoneReached (optionnel)
  → Clôture journée
  → JournalClosed
  → ReportGenerated (auto PDF)
  → Report envoyé via WhatsApp/Email
```

### Offline-First

```
Action terrain (offline)
  ↓
Ajoutée à la queue IndexedDB
  ↓
Optimistic update (local state)
  ↓
Si online: sync immédiat
Si offline: queue attend
  ↓
Reconnect → Exponential backoff retry
  ↓
Synced ou Failed (notifier user)
```

---

## 🔐 Sécurité & Multi-Tenant

- ✅ **Tenant isolation** — chaque entreprise = données séparées (tenant_id sur tout)
- ✅ **Policies Laravel** — authorization par rôle
- ✅ **Audit trail** — qui a fait quoi, quand, d'où
- ✅ **JWT + Sessions** — authentification stateless + cookies
- ✅ **HTTPS obligatoire** — en prod

---

## 🧪 Testing

```bash
# Laravel backend tests
cd apps/api-laravel
php artisan test

# React frontend tests
cd apps/web-react
npm test
```

---

## 📖 Documentation Clés

Lis ces documents en priorité :

1. **`docs/AI_RULES.md`** — Les 22 règles du projet (obligatoire)
2. **`cadrage_saas_btp_maroc_v_1_reference.md`** — Scope produit
3. **`.claude/instructions.md`** — Instructions Claude
4. **`docs/OFFLINE_STRATEGY.md`** — Stratégie sync
5. **`docs/DOMAIN_LANGUAGE.md`** — Vocabulaire métier

---

## 🎯 Roadmap

### MVP (V1) — En cours
- [ ] Architecture validée
- [ ] Backend Laravel core domain
- [ ] Mobile React terrain home
- [ ] Offline sync (IndexedDB + Service Worker)
- [ ] Rapports journaliers PDF
- [ ] Tests > 70% coverage

### V1.1 — Phase 2
- [ ] Push notifications (FCM)
- [ ] WhatsApp integration (Twilio)
- [ ] Dashboard direction
- [ ] Alertes intelligentes

### V2 — Futures expansions
- [ ] React Native (iOS/Android native)
- [ ] Analytics avancées
- [ ] Integrations (comptabilité, RH)
- [ ] Mobile app store releases

---

## 👥 Rôles & Permissions

| Rôle | Accès | Permissions |
|------|-------|------------|
| **Admin** | Siège | Gestion entreprise, users, facturation |
| **Directeur** | Siège | Dashboard, rapports, alertes (lecture globale) |
| **Chef de chantier** | Terrain | Journal, pointage, photos, incidents (son chantier) |
| **Comptable** | Siège | Devis, factures, exports (lecture seule) |

---

## 🐛 Troubleshooting

### Docker ne démarre pas
```bash
docker-compose down -v
docker-compose up --build
```

### PostgreSQL connection error
```bash
docker-compose logs db
# Vérifier variables .env (DB_HOST=db, pas localhost)
```

### React ne compile pas
```bash
cd apps/web-react
npm install --legacy-peer-deps
npm start
```

### Service Worker ne synce pas
```
DevTools → Application → Service Workers
Check: Offline, Background Sync status
```

---

## 📞 Support

- **Issues**: GitHub Issues
- **Docs**: `/docs` folder
- **Claude Assistant**: Claude for VSCode avec contexte chargé

---

## 📄 Licence

MIT License — voir `LICENSE.md`

---

## 🙏 Remerciements

Construit pour et avec les PME BTP marocaines.

> **"Plus simple que WhatsApp + papier."**

---

**Last updated**: 18 janvier 2025  
**Next review**: Après première feature (Pointage MVP)  
**Maintainer**: Lead Product & Engineering Team
