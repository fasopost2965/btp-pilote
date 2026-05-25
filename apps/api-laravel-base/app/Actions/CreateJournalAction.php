<?php

namespace App\Actions;

use App\Events\JournalStarted;
use App\Models\Chantier;
use App\Models\JournalChantier;
use Illuminate\Support\Str;
use Illuminate\Validation\ValidationException;

class CreateJournalAction
{
    public function __invoke(Chantier $chantier, array $data): JournalChantier
    {
        // Un seul journal par jour par chantier
        $existing = JournalChantier::where('chantier_id', $chantier->id)
            ->whereDate('date', $data['date'] ?? today())
            ->first();

        if ($existing) {
            return $existing; // Idempotent : renvoie le journal existant
        }

        $journal = JournalChantier::create([
            'tenant_id'        => $chantier->tenant_id,
            'chantier_id'      => $chantier->id,
            'chef_id'          => auth()->id(),
            'date'             => $data['date'] ?? today(),
            'status'           => 'open',
            'idempotency_key'  => $data['idempotency_key'] ?? Str::uuid(),
        ]);

        event(new JournalStarted($journal));

        return $journal;
    }
}
