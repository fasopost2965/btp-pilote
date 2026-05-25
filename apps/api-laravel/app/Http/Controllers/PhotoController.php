<?php

namespace App\Http\Controllers;

use App\Models\JournalChantier;
use App\Models\PhotoChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;
use Illuminate\Support\Facades\Storage;

class PhotoController extends Controller
{
    public function index(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        return response()->json(
            $journal->photos()->orderBy('created_at', 'desc')->get()
        );
    }

    public function store(Request $request, JournalChantier $journal): JsonResponse
    {
        $this->authorize('update', $journal);

        $validated = $request->validate([
            'image_data'      => 'required|string',
            'caption'         => 'nullable|string|max:500',
            'idempotency_key' => 'nullable|string|max:64',
        ]);

        if ($validated['idempotency_key'] ?? null) {
            $existing = PhotoChantier::where('idempotency_key', $validated['idempotency_key'])->first();
            if ($existing) return response()->json($existing, 200);
        }

        $imageData = base64_decode($validated['image_data']);
        $filename  = 'photo_' . uniqid() . '.jpg';
        $path      = 'photos/' . $filename;

        Storage::disk('public')->put($path, $imageData);

        $photo = PhotoChantier::create([
            'tenant_id'       => $journal->tenant_id,
            'journal_id'      => $journal->id,
            'uploaded_by'     => auth()->id(),
            'url'             => Storage::disk('public')->url($path),
            'filename'        => $filename,
            'size_kb'         => (int) (strlen($imageData) / 1024),
            'note'            => $validated['caption'] ?? null,
            'idempotency_key' => $validated['idempotency_key'] ?? null,
        ]);

        return response()->json($photo, 201);
    }
}
