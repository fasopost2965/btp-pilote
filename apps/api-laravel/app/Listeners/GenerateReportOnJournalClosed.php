<?php

namespace App\Listeners;

use App\Events\JournalClosed;
use App\Jobs\GenerateReportJob;

class GenerateReportOnJournalClosed
{
    public function handle(JournalClosed $event): void
    {
        GenerateReportJob::dispatch($event->journal->id)->onQueue('reports');
    }
}
