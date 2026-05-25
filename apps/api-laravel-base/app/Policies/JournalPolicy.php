<?php

namespace App\Policies;

use App\Models\JournalChantier;
use App\Models\User;

class JournalPolicy
{
    public function view(User $user, JournalChantier $journal): bool
    {
        if ($journal->tenant_id !== $user->tenant_id) {
            return false;
        }

        return $user->canViewAll() || $journal->chef_id === $user->id;
    }

    public function update(User $user, JournalChantier $journal): bool
    {
        if ($journal->tenant_id !== $user->tenant_id) {
            return false;
        }

        // Seul le chef du chantier peut modifier son journal
        return $journal->chef_id === $user->id && $journal->isOpen();
    }

    public function close(User $user, JournalChantier $journal): bool
    {
        if ($journal->tenant_id !== $user->tenant_id) {
            return false;
        }

        return ($journal->chef_id === $user->id || $user->isAdmin()) && $journal->isOpen();
    }
}
