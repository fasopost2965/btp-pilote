<?php

namespace App\Actions;

use App\Events\AttendanceValidated;
use App\Models\Attendance;
use App\Models\JournalChantier;

class ValidateAttendanceAction
{
    public function __invoke(JournalChantier $journal, array $data): Attendance
    {
        abort_if($journal->isClosed(), 422, 'Journal déjà clôturé.');

        // Idempotence : si même clé reçue 2x, retourne l'existant
        if (!empty($data['idempotency_key'])) {
            $existing = Attendance::where('idempotency_key', $data['idempotency_key'])->first();
            if ($existing) {
                return $existing;
            }
        }

        $attendance = Attendance::create([
            'tenant_id'          => $journal->tenant_id,
            'journal_id'         => $journal->id,
            'ouvrier_name'       => $data['ouvrier_name'],
            'ouvrier_role'       => $data['ouvrier_role'] ?? null,
            'heure_arrivee'      => $data['heure_arrivee'] ?? null,
            'heure_depart'       => $data['heure_depart'] ?? null,
            'heures_travaillees' => $data['heures_travaillees'] ?? null,
            'note'               => $data['note'] ?? null,
            'idempotency_key'    => $data['idempotency_key'] ?? null,
        ]);

        event(new AttendanceValidated($journal, $attendance));

        return $attendance;
    }
}
