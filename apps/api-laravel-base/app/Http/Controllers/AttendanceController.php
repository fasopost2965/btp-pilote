<?php

namespace App\Http\Controllers;

use App\Actions\ValidateAttendanceAction;
use App\Models\JournalChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class AttendanceController extends Controller
{
    public function index(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        return response()->json($journal->attendances()->orderBy('heure_arrivee')->get());
    }

    public function store(Request $request, JournalChantier $journal, ValidateAttendanceAction $action): JsonResponse
    {
        $this->authorize('update', $journal);

        $validated = $request->validate([
            'ouvrier_name'       => 'required|string|max:100',
            'ouvrier_role'       => 'nullable|string|max:50',
            'heure_arrivee'      => 'nullable|date_format:H:i',
            'heure_depart'       => 'nullable|date_format:H:i',
            'heures_travaillees' => 'nullable|numeric|min:0|max:24',
            'note'               => 'nullable|string|max:500',
            'idempotency_key'    => 'nullable|string|max:64',
        ]);

        $attendance = $action($journal, $validated);

        return response()->json($attendance, 201);
    }
}
