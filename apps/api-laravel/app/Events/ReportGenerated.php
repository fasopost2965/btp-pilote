<?php

namespace App\Events;

use App\Models\JournalChantier;
use App\Models\Report;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class ReportGenerated
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly JournalChantier $journal,
        public readonly Report $report
    ) {}
}
