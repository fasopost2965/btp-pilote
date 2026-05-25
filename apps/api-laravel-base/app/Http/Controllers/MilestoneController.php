<?php

namespace App\Http\Controllers;

use App\Events\MilestoneReached;
use App\Models\JournalChantier;
use App\Models\Milestone;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MilestoneController extends Controller
{
    public function store(Request $request, JournalChantier $journal): JsonResponse
    {
        $this->authorize('update', $journal);

        $validated = $request->validate([
            'titre'            => 'required|string|max:200',
            'description'      => 'nullable|string|max:1000',
            'idempotency_key'  => 'nullable|string|max:64',
        ]);

        if ($validated['idempotency_key'] ?? null) {
            $existing = Milestone::where('idempotency_key', $validated['idempotency_key'])->first();
            if ($existing) return response()->json($existing, 200);
        }

        $milestone = Milestone::create([
            'tenant_id'  => $journal->tenant_id,
            'journal_id' => $journal->id,
            'recorded_by' => auth()->id(),
            ...$validated,
        ]);

        event(new MilestoneReached($journal, $milestone));

        return response()->json($milestone, 201);
    }
}
