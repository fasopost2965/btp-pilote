<?php

namespace App\Actions;

use App\Events\JournalClosed;
use App\Jobs\GenerateReportJob;
use App\Models\DayClosure;
use App\Models\JournalChantier;

class CloseJournalAction
{
    public function __invoke(JournalChantier $journal, array $data): DayClosure
    {
        abort_if($journal->isClosed(), 422, 'Journal déjà clôturé.');

        $stats = [
            'nb_ouvriers'  => $journal->attendances()->count(),
            'nb_photos'    => $journal->photos()->count(),
            'nb_incidents' => $journal->incidents()->count(),
            'nb_materials' => $journal->materials()->count(),
        ];

        $closure = DayClosure::create([
            'tenant_id'          => $journal->tenant_id,
            'journal_id'         => $journal->id,
            'closed_by'          => auth()->id(),
            'closed_at'          => now(),
            'resume_journee'     => $data['resume_journee'] ?? null,
            'prochaines_actions' => $data['prochaines_actions'] ?? null,
            'stats'              => $stats,
        ]);

        $journal->update(['status' => 'closed']);

        event(new JournalClosed($journal, $closure));

        // Génère le rapport en asynchrone (Redis queue)
        GenerateReportJob::dispatch($journal->id)->onQueue('reports');

        return $closure;
    }
}
