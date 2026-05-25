<?php

namespace App\Providers;

use App\Policies\AdminPolicy;
use App\Policies\DirecteurPolicy;
use Illuminate\Support\Facades\Gate;
use Illuminate\Support\ServiceProvider;

class AuthServiceProvider extends ServiceProvider
{
    public function boot(): void
    {
        // ─── Directeur : lecture globale + dashboard ──────────────────────────
        Gate::define('access-dashboard', [DirecteurPolicy::class, 'accessDashboard']);
        Gate::define('view-reports',     [DirecteurPolicy::class, 'viewReports']);
        Gate::define('export-data',      [DirecteurPolicy::class, 'exportData']);

        // ─── Admin : gestion entreprise ───────────────────────────────────────
        Gate::define('manage-users',     [AdminPolicy::class, 'manageUsers']);
        Gate::define('manage-tenant',    [AdminPolicy::class, 'manageTenant']);
        Gate::define('manage-chantiers', [AdminPolicy::class, 'manageChantiers']);
    }
}
