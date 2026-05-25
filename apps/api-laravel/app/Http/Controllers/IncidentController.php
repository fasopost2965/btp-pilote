<?php

namespace App\Http\Controllers;

use App\Actions\ReportIncidentAction;
use App\Models\Incident;
use App\Models\JournalChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class IncidentController extends Controller
{
    public function index(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        return response()->json(
            $journal->incidents()->orderBy('priorite', 'desc')->get()
        );
    }

    public function store(Request $request, JournalChantier $journal, ReportIncidentAction $action): JsonResponse
    {
        $this->authorize('update', $journal);

        $validated = $request->validate([
            'titre'           => 'required|string|max:200',
            'description'     => 'nullable|string|max:1000',
            'priorite'        => 'nullable|in:low,medium,high,critical',
            'photo_url'       => 'nullable|url',
            'idempotency_key' => 'nullable|string|max:64',
        ]);

        $incident = $action($journal, $validated);

        return response()->json($incident, 201);
    }

    public function update(Request $request, Incident $incident): JsonResponse
    {
        $this->authorize('update', $incident->journal);

        $validated = $request->validate([
            'status'     => 'nullable|in:ouvert,en_cours,resolu',
            'resolution' => 'nullable|string|max:1000',
        ]);

        $incident->update($validated);

        return response()->json($incident);
    }
}
