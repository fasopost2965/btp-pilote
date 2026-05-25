<?php

namespace App\Http\Controllers;

use App\Actions\CloseJournalAction;
use App\Actions\CreateJournalAction;
use App\Models\Chantier;
use App\Models\JournalChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class JournalController extends Controller
{
    public function today(Chantier $chantier): JsonResponse
    {
        $this->authorize('view', $chantier);

        $journal = JournalChantier::with(['attendances', 'photos', 'incidents', 'milestones', 'closure'])
            ->where('chantier_id', $chantier->id)
            ->whereDate('date', today())
            ->first();

        return response()->json($journal);
    }

    public function open(Request $request, Chantier $chantier, CreateJournalAction $action): JsonResponse
    {
        $this->authorize('update', $chantier);

        $validated = $request->validate([
            'date'             => 'sometimes|date',
            'idempotency_key'  => 'sometimes|string|max:64',
        ]);

        $journal = $action($chantier, $validated);

        return response()->json($journal, 201);
    }

    public function close(Request $request, JournalChantier $journal, CloseJournalAction $action): JsonResponse
    {
        $this->authorize('close', $journal);

        $validated = $request->validate([
            'resume_journee'     => 'nullable|string|max:2000',
            'prochaines_actions' => 'nullable|string|max:1000',
        ]);

        $closure = $action($journal, $validated);

        return response()->json([
            'journal' => $journal->fresh(),
            'closure' => $closure,
        ]);
    }

    public function show(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        return response()->json(
            $journal->load(['attendances', 'photos', 'incidents', 'materials', 'milestones', 'closure', 'report'])
        );
    }

    public function timeline(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        $events = collect();

        $journal->attendances()->get()->each(function ($a) use ($events) {
            $events->push([
                'id'        => $a->id,
                'type'      => 'attendance',
                'label'     => $a->ouvrier_name,
                'detail'    => $a->ouvrier_role,
                'timestamp' => $a->created_at,
            ]);
        });

        $journal->photos()->get()->each(function ($p) use ($events) {
            $events->push([
                'id'        => $p->id,
                'type'      => 'photo',
                'label'     => 'Photo ajoutée',
                'detail'    => $p->note,
                'timestamp' => $p->created_at,
            ]);
        });

        $journal->incidents()->get()->each(function ($i) use ($events) {
            $events->push([
                'id'        => $i->id,
                'type'      => 'incident',
                'label'     => $i->titre,
                'detail'    => $i->description,
                'timestamp' => $i->created_at,
            ]);
        });

        $journal->materials()->get()->each(function ($m) use ($events) {
            $events->push([
                'id'        => $m->id,
                'type'      => 'material',
                'label'     => $m->nom,
                'detail'    => $m->quantite ? "{$m->quantite} {$m->unite}" : null,
                'timestamp' => $m->created_at,
            ]);
        });

        $journal->milestones()->get()->each(function ($ms) use ($events) {
            $events->push([
                'id'        => $ms->id,
                'type'      => 'milestone',
                'label'     => $ms->titre ?? 'Étape atteinte',
                'detail'    => null,
                'timestamp' => $ms->created_at,
            ]);
        });

        if ($journal->closure) {
            $events->push([
                'id'        => $journal->closure->id,
                'type'      => 'closure',
                'label'     => 'Journal clôturé',
                'detail'    => $journal->closure->resume_journee,
                'timestamp' => $journal->closure->created_at,
            ]);
        }

        return response()->json($events->sortBy('timestamp')->values());
    }
}
