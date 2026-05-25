---
name: Tenant Safety
description: Multi-tenant strict pour BTP Pilote — tenant_id sur toutes les tables métier, GlobalScope Eloquent, TenantMiddleware, Policies par rôle, zéro fuite inter-tenant, tests d'isolation.
triggers:
  - tenant
  - multi-tenant
  - tenant_id
  - isolation
  - fuite
  - policy
  - policies
  - rôle
  - role
  - permission
  - GlobalScope
  - TenantScope
  - TenantMiddleware
  - sécurité
---

# Tenant Safety

## Purpose
Utilise ce skill pour tout ce qui concerne la sécurité multi-tenant :
isolation des données, GlobalScope, Middleware, Policies, rôles utilisateurs.

## Règle fondamentale

> **Zéro accès inter-tenant. Jamais.**

Chaque requête doit être filtrée par `tenant_id`. Aucun accès global accidentel.

## Tables tenant-owned (toutes ont tenant_id)

```sql
tenants, users, chantiers, journals, attendances,
photos, incidents, materials, milestones, closures, reports
```

## Couches de protection (3 niveaux)

```
1. TenantMiddleware    → valide tenant actif à chaque requête
2. TenantScope         → GlobalScope Eloquent, filtre auto tenant_id
3. Policies            → autorisent par rôle ET tenant_id
```

### Niveau 1 — TenantMiddleware

```php
// Middleware order : api → auth:sanctum → tenant → throttle
class TenantMiddleware {
    public function handle(Request $request, Closure $next): Response {
        $user = $request->user();
        if (!$user?->tenant_id) return response()->json(['message' => 'Tenant requis.'], 403);
        if (!$user->tenant->is_active) return response()->json(['message' => 'Compte désactivé.'], 403);
        return $next($request);
    }
}
```

### Niveau 2 — TenantScope (GlobalScope Eloquent)

```php
class TenantScope implements Scope {
    public function apply(Builder $builder, Model $model): void {
        if (auth()->check()) {
            $builder->where($model->getTable() . '.tenant_id', auth()->user()->tenant_id);
        }
    }
}

// Appliqué via trait BelongsToTenant sur chaque modèle métier
trait BelongsToTenant {
    protected static function bootBelongsToTenant(): void {
        static::addGlobalScope(new TenantScope());
        static::creating(function (self $model) {
            if (auth()->check() && empty($model->tenant_id)) {
                $model->tenant_id = auth()->user()->tenant_id;
            }
        });
    }
}
```

### Niveau 3 — Policies par rôle

```php
// Vérification double : tenant_id ET rôle
public function view(User $user, JournalChantier $journal): bool {
    if ($journal->tenant_id !== $user->tenant_id) return false; // tenant check
    return $user->canViewAll() || $journal->chef_id === $user->id; // role check
}
```

## 4 Rôles (max — ne pas en ajouter)

| Rôle | Accès | Permissions |
|------|-------|------------|
| `admin` | Siège | Gestion entreprise, users, facturation |
| `directeur` | Siège | Dashboard, rapports, alertes — lecture globale |
| `chef_chantier` | Terrain | Journal, pointage, photos, incidents — son chantier uniquement |
| `comptable` | Siège | Devis, factures, exports — lecture seule |

```php
// Méthodes helper sur User
public function isAdmin(): bool      { return $this->role === 'admin'; }
public function isDirecteur(): bool  { return $this->role === 'directeur'; }
public function isChef(): bool       { return $this->role === 'chef_chantier'; }
public function canViewAll(): bool   { return in_array($this->role, ['admin', 'directeur']); }
```

## Règles de mutation tenant-safe

```php
// TOUJOURS dans les Actions :
// 1. Le TenantScope filtre la lecture automatiquement
// 2. La Policy vérifie l'accès en écriture
// 3. tenant_id est injecté automatiquement (BelongsToTenant)

// Ne JAMAIS faire confiance au client pour tenant_id :
// ❌ $data['tenant_id']
// ✅ auth()->user()->tenant_id  (injecté par BelongsToTenant)
```

## Tests d'isolation obligatoires

```php
test_chef_ne_peut_pas_voir_journal_autre_tenant()
test_chef_ne_peut_pas_ajouter_pointage_journal_autre_tenant()
test_directeur_voit_seulement_chantiers_son_tenant()
test_globalscope_filtre_automatiquement()
test_creation_herite_tenant_id_automatiquement()
```

## Checklist avant toute migration

- [ ] La table a-t-elle `tenant_id UUID FK` ?
- [ ] Le modèle utilise-t-il `BelongsToTenant` trait ?
- [ ] La Policy vérifie-t-elle `$model->tenant_id !== $user->tenant_id` ?
- [ ] Aucun accès global sans filtre tenant ?
- [ ] Les tests d'isolation couvrent-ils ce modèle ?

## Never Do
- Ne jamais exposer un endpoint sans `auth:sanctum` + `tenant` middleware
- Ne jamais faire confiance au `tenant_id` envoyé par le client
- Ne jamais faire une requête sans GlobalScope (pas de `withoutGlobalScope` en prod)
- Ne jamais créer plus de 4 rôles en V1
- Ne jamais partager des données entre tenants, même pour des stats globales

## Expected Output
Quand invoqué, proposer :
- Migration avec `tenant_id UUID FK` et index
- Trait `BelongsToTenant` + `TenantScope`
- `TenantMiddleware` complet
- Policies (JournalPolicy, ChantierPolicy) avec double check tenant + rôle
- Tests d'isolation inter-tenant
- Rappel : ne jamais accepter `tenant_id` du client
