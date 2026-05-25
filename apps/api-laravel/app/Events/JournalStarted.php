<?php

namespace App\Events;

use App\Models\JournalChantier;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class JournalStarted
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly JournalChantier $journal
    ) {}
}
