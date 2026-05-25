<?php

namespace App\Actions;

use App\Events\IncidentReported;
use App\Models\Incident;
use App\Models\JournalChantier;

class ReportIncidentAction
{
    public function __invoke(JournalChantier $journal, array $data): Incident
    {
        abort_if($journal->isClosed(), 422, 'Journal déjà clôturé.');

        if (!empty($data['idempotency_key'])) {
            $existing = Incident::where('idempotency_key', $data['idempotency_key'])->first();
            if ($existing) {
                return $existing;
            }
        }

        $incident = Incident::create([
            'tenant_id'       => $journal->tenant_id,
            'journal_id'      => $journal->id,
            'reported_by'     => auth()->id(),
            'titre'           => $data['titre'],
            'description'     => $data['description'] ?? null,
            'priorite'        => $data['priorite'] ?? 'medium',
            'status'          => 'ouvert',
            'photo_url'       => $data['photo_url'] ?? null,
            'idempotency_key' => $data['idempotency_key'] ?? null,
        ]);

        event(new IncidentReported($journal, $incident));

        return $incident;
    }
}
