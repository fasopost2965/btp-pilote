<?php

namespace App\Http\Controllers;

use App\Models\JournalChantier;
use Illuminate\Http\JsonResponse;
use Illuminate\Support\Facades\Storage;
use Symfony\Component\HttpFoundation\StreamedResponse;

class ReportController extends Controller
{
    public function show(JournalChantier $journal): JsonResponse
    {
        $this->authorize('view', $journal);

        $report = $journal->report;

        if (! $report) {
            return response()->json(['message' => 'Rapport non encore généré.'], 404);
        }

        return response()->json([
            'id'            => $report->id,
            'pdf_url'       => $report->pdf_url,
            'whatsapp_text' => $report->whatsapp_text,
            'created_at'    => $report->created_at,
        ]);
    }

    public function download(JournalChantier $journal): StreamedResponse|JsonResponse
    {
        $this->authorize('view', $journal);

        $report = $journal->report;

        if (! $report || ! $report->pdf_path) {
            return response()->json(['message' => 'PDF non disponible.'], 404);
        }

        if (! Storage::exists($report->pdf_path)) {
            return response()->json(['message' => 'Fichier PDF introuvable.'], 404);
        }

        $filename = basename($report->pdf_path);

        return Storage::download($report->pdf_path, $filename, [
            'Content-Type' => 'application/pdf',
        ]);
    }
}
