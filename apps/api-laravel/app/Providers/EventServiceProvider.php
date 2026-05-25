<?php

namespace App\Providers;

use App\Events\IncidentReported;
use App\Events\JournalClosed;
use App\Listeners\GenerateReportOnJournalClosed;
use App\Listeners\NotifyDirecteurOnIncident;
use Illuminate\Foundation\Support\Providers\EventServiceProvider as ServiceProvider;

class EventServiceProvider extends ServiceProvider
{
    protected $listen = [
        JournalClosed::class => [
            GenerateReportOnJournalClosed::class,
        ],
        IncidentReported::class => [
            NotifyDirecteurOnIncident::class,
        ],
    ];

    public function boot(): void {}

    public function shouldDiscoverEvents(): bool
    {
        return false;
    }
}
