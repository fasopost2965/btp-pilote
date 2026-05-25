<?php

namespace App\Jobs;

use App\Events\ReportGenerated;
use App\Models\JournalChantier;
use App\Models\Report;
use Barryvdh\DomPDF\Facade\Pdf;
use Illuminate\Bus\Queueable;
use Illuminate\Contracts\Queue\ShouldQueue;
use Illuminate\Foundation\Bus\Dispatchable;
use Illuminate\Queue\InteractsWithQueue;
use Illuminate\Queue\SerializesModels;
use Illuminate\Support\Facades\Storage;

class GenerateReportJob implements ShouldQueue
{
    use Dispatchable, InteractsWithQueue, Queueable, SerializesModels;

    public int $tries = 3;
    public int $timeout = 60;

    public function __construct(public readonly string $journalId) {}

    public function handle(): void
    {
        $journal = JournalChantier::with([
            'chantier', 'chef', 'attendances', 'photos',
            'incidents', 'materials', 'milestones', 'closure',
        ])->findOrFail($this->journalId);

        $pdfPath  = $this->generatePdf($journal);
        $pdfUrl   = Storage::url($pdfPath);
        $whatsapp = $this->buildWhatsappText($journal);

        $report = Report::updateOrCreate(
            ['journal_id' => $journal->id],
            [
                'tenant_id'     => $journal->tenant_id,
                'pdf_path'      => $pdfPath,
                'pdf_url'       => $pdfUrl,
                'whatsapp_text' => $whatsapp,
            ]
        );

        event(new ReportGenerated($journal, $report));
    }

    private function generatePdf(JournalChantier $journal): string
    {
        $pdf = Pdf::loadView('reports.journal', ['journal' => $journal])
            ->setPaper('a4', 'portrait');

        $filename  = "rapport_{$journal->chantier->slug}_{$journal->date->format('Y-m-d')}.pdf";
        $path      = "reports/{$journal->tenant_id}/{$filename}";

        Storage::put($path, $pdf->output());

        return $path;
    }

    private function buildWhatsappText(JournalChantier $journal): string
    {
        $closure  = $journal->closure;
        $chantier = $journal->chantier;
        $critiques = $journal->incidents->where('priorite', 'critical')->count();

        $lines = [
            "📋 *RAPPORT JOURNALIER — {$chantier->name}*",
            "📅 {$journal->date->format('d/m/Y')} | Chef: {$journal->chef->name}",
            "",
            "👷 Ouvriers présents : {$journal->attendances->count()}",
            "📸 Photos : {$journal->photos->count()}",
            "⚠️ Incidents : {$journal->incidents->count()}" . ($critiques ? " (dont *{$critiques} critiques*)" : ""),
            "🏗️ Étapes franchies : {$journal->milestones->count()}",
        ];

        if ($closure?->resume_journee) {
            $lines[] = "";
            $lines[] = "📝 Résumé : {$closure->resume_journee}";
        }

        if ($closure?->prochaines_actions) {
            $lines[] = "➡️ Demain : {$closure->prochaines_actions}";
        }

        $lines[] = "";
        $lines[] = "✅ _Rapport généré par BTP Pilote_";

        return implode("\n", $lines);
    }
}
