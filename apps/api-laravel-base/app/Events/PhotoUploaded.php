<?php

namespace App\Events;

use App\Models\JournalChantier;
use App\Models\PhotoChantier;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class PhotoUploaded
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly JournalChantier $journal,
        public readonly PhotoChantier $photo
    ) {}
}
