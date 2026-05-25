# BTP Pilote — API Laravel 11

Backend REST API pour BTP Pilote. Multi-tenant, offline-first, journal-driven.

---

## Stack

- PHP 8.2 + Laravel 11
- PostgreSQL (ou SQLite pour les tests)
- Redis (queues)
- Laravel Sanctum (auth)
- DomPDF (rapports PDF)

---

## Setup local (sans Docker)

```bash
cd apps/api-laravel

# 1. Installer les dépendances
composer install

# 2. Configurer l'environnement
cp .env.example .env
php artisan key:generate

# 3. Base de données
# Édite .env : DB_CONNECTION, DB_HOST, DB_DATABASE, DB_USERNAME, DB_PASSWORD
php artisan migrate

# 4. Données de démo
php artisan db:seed

# 5. Lancer le serveur
php artisan serve
# → http://localhost:8000

# 6. Lancer le worker de queue (dans un second terminal)
php artisan queue:work --queue=reports
```

---

## Setup avec Docker Compose

```bash
# Depuis la racine du projet
docker-compose up -d

# Migrations + seed
docker-compose exec api php artisan migrate --seed
```

---

## Comptes de démo (après seed)

| Rôle | Email | Password |
|------|-------|----------|
| Admin | admin@btp-demo.ma | password |
| Directeur | directeur@btp-demo.ma | password |
| Chef chantier | chef@btp-demo.ma | password |
| Comptable | comptable@btp-demo.ma | password |

---

## Routes principales

```
POST   /api/login
POST   /api/logout
GET    /api/me

GET    /api/chantiers/{id}/journals/today
POST   /api/chantiers/{id}/journals/open

GET    /api/journals/{id}
POST   /api/journals/{id}/close
GET    /api/journals/{id}/timeline

POST   /api/journals/{id}/attendance
POST   /api/journals/{id}/photos
POST   /api/journals/{id}/incidents
POST   /api/journals/{id}/materials
POST   /api/journals/{id}/milestones

GET    /api/journals/{id}/report
GET    /api/journals/{id}/report/pdf
```

Toutes les routes (sauf `/login`) requièrent `Authorization: Bearer {token}`.

---

## Tests

```bash
# SQLite en mémoire (rapide)
php artisan test

# Avec couverture
php artisan test --coverage
```

Tests disponibles :
- `JournalLifecycleTest` — cycle complet open → close
- `TenantIsolationTest` — isolation inter-tenant
- `IdempotencyTest` — protection doublons offline sync
- `PolicyTest` — autorisations par rôle

---

## Architecture

```
app/
├── Actions/          # Domain logic (1 action = 1 cas métier)
├── Events/           # Events métier (JournalClosed, etc.)
├── Listeners/        # Réactions aux events (async)
├── Jobs/             # Queue workers (GenerateReportJob)
├── Models/
│   ├── Scopes/       # TenantScope (GlobalScope automatique)
│   └── Traits/       # BelongsToTenant
├── Http/
│   ├── Controllers/  # Thin controllers → délèguent aux Actions
│   └── Middleware/   # TenantMiddleware
├── Policies/         # Authorization par rôle
└── Providers/        # EventServiceProvider
database/
├── factories/        # Pour les tests
├── migrations/       # Schema SQL
└── seeders/          # Données de démo
```

---

## Règle fondamentale

> **1 jour = 1 chantier = 1 journal**

Un `JournalChantier` est unique par `(chantier_id, date)`. Toute action terrain passe par lui.
