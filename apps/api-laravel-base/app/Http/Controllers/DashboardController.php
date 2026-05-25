<?php

namespace App\Http\Controllers;

use App\Models\Chantier;
use App\Models\Incident;
use App\Models\JournalChantier;
use App\Models\Material;
use Illuminate\Http\JsonResponse;
use Illuminate\Http\Request;

class DashboardController extends Controller
{
    public function summary(Request $request): JsonResponse
    {
        $this->authorize('access-dashboard');

        $today = today();

        $chantiersActifs = Chantier::where('status', 'actif')->count();

        $incidentsOuverts = Incident::whereHas('journal', fn ($q) => $q->whereDate('date', $today))
            ->whereIn('status', ['ouvert', 'en_cours'])
            ->count();

        $journauxDuJour = JournalChantier::whereDate('date', $today)->get();

        $retards = Material::whereHas('journal', fn ($q) => $q->whereDate('date', $today))
            ->where('type', 'retard')
            ->with('journal.chantier')
            ->get();

        $retardsMateriaux = $retards->count();

        $alertes = $this->buildAlertes($journauxDuJour, $retards);

        $derniersJournaux = $journauxDuJour->map(fn ($j) => [
            'id'           => $j->id,
            'chantier_nom' => $j->chantier->nom ?? 'Chantier inconnu',
            'date'         => $j->date->toDateString(),
            'status'       => $j->status,
            'nb_ouvriers'  => $j->attendances()->count(),
            'nb_incidents' => $j->incidents()->whereIn('status', ['ouvert', 'en_cours'])->count(),
        ])->values();

        return response()->json([
            'chantiers_actifs'   => $chantiersActifs,
            'incidents_ouverts'  => $incidentsOuverts,
            'retards_materiaux'  => $retardsMateriaux,
            'journaux_du_jour'   => $journauxDuJour->count(),
            'journaux_clotures'  => $journauxDuJour->where('status', 'closed')->count(),
            'alertes'            => $alertes,
            'derniers_journaux'  => $derniersJournaux,
        ]);
    }

    private function buildAlertes($journaux, $retards): array
    {
        $alertes = [];

        foreach ($journaux as $journal) {
            $chantierNom = $journal->chantier->nom ?? 'Chantier inconnu';

            // Journal ouvert sans pointage
            if ($journal->isOpen() && $journal->attendances()->count() === 0) {
                $alertes[] = [
                    'type'     => 'pointage_oublie',
                    'message'  => 'Aucun pointage enregistré aujourd\'hui',
                    'chantier' => $chantierNom,
                ];
            }

            // Incident critique ouvert
            if ($journal->incidents()->where('priorite', 'critical')->where('status', 'ouvert')->exists()) {
                $alertes[] = [
                    'type'     => 'incident_critique',
                    'message'  => 'Incident critique en attente de résolution',
                    'chantier' => $chantierNom,
                ];
            }

            // Journal non clôturé après 18h
            if ($journal->isOpen() && now()->hour >= 18) {
                $alertes[] = [
                    'type'     => 'journal_non_cloture',
                    'message'  => 'Journal non clôturé — pensez à valider la journée',
                    'chantier' => $chantierNom,
                ];
            }
        }

        foreach ($retards as $retard) {
            $alertes[] = [
                'type'     => 'retard_materiau',
                'message'  => "Retard signalé : {$retard->nom}",
                'chantier' => $retard->journal->chantier->nom ?? 'Chantier inconnu',
            ];
        }

        return $alertes;
    }
}
