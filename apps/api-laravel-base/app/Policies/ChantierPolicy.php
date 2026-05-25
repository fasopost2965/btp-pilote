<?php

namespace App\Policies;

use App\Models\Chantier;
use App\Models\User;

class ChantierPolicy
{
    public function view(User $user, Chantier $chantier): bool
    {
        if ($chantier->tenant_id !== $user->tenant_id) {
            return false;
        }

        return $user->canViewAll() || $chantier->chef_id === $user->id;
    }

    public function update(User $user, Chantier $chantier): bool
    {
        if ($chantier->tenant_id !== $user->tenant_id) {
            return false;
        }

        return $user->isAdmin() || $chantier->chef_id === $user->id;
    }

    public function create(User $user): bool
    {
        return $user->isAdmin() || $user->isDirecteur();
    }
}
