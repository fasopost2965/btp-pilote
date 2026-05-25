<?php

namespace App\Http\Controllers;

use App\Models\JournalChantier;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class MaterialController extends Controller
{
    public function index(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        return response()->json($journal->materials()->latest()->get());
    }

    public function store(Request $request, JournalChantier $journal): JsonResponse
    {
        $this->authorize('update', $journal);

        $validated = $request->validate([
            'nom'              => 'required|string|max:200',
            'type'             => 'required|in:consommation,livraison,retard,manque',
            'quantite'         => 'nullable|numeric|min:0',
            'unite'            => 'nullable|string|max:20',
            'note'             => 'nullable|string|max:500',
            'idempotency_key'  => 'nullable|string|max:64',
        ]);

        if ($validated['idempotency_key'] ?? null) {
            $existing = Material::where('idempotency_key', $validated['idempotency_key'])->first();
            if ($existing) return response()->json($existing, 200);
        }

        $material = Material::create([
            'tenant_id'  => $journal->tenant_id,
            'journal_id' => $journal->id,
            ...$validated,
        ]);

        return response()->json($material, 201);
    }
}
