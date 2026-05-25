<?php

namespace App\Events;

use App\Models\Incident;
use App\Models\JournalChantier;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class IncidentReported
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly JournalChantier $journal,
        public readonly Incident $incident
    ) {}
}
