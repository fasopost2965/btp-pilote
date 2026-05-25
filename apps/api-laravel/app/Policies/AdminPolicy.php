<?php

namespace App\Policies;

use App\Models\User;

class AdminPolicy
{
    public function manageUsers(User $user): bool
    {
        return $user->isAdmin();
    }

    public function manageTenant(User $user): bool
    {
        return $user->isAdmin();
    }

    // Directeur peut créer/modifier les chantiers aussi
    public function manageChantiers(User $user): bool
    {
        return $user->isAdmin() || $user->isDirecteur();
    }
}
