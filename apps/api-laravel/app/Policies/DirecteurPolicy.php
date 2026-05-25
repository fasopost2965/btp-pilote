<?php

namespace App\Policies;

use App\Models\User;

class DirecteurPolicy
{
    public function before(User $user): ?bool
    {
        if ($user->isAdmin()) return true;
        return null;
    }

    public function accessDashboard(User $user): bool
    {
        return $user->isDirecteur();
    }

    public function viewReports(User $user): bool
    {
        return $user->isDirecteur();
    }

    public function exportData(User $user): bool
    {
        return $user->isDirecteur();
    }
}
