<?php

namespace App\Events;

use App\Models\Attendance;
use App\Models\JournalChantier;
use Illuminate\Foundation\Events\Dispatchable;
use Illuminate\Queue\SerializesModels;

class AttendanceValidated
{
    use Dispatchable, SerializesModels;

    public function __construct(
        public readonly JournalChantier $journal,
        public readonly Attendance $attendance
    ) {}
}
