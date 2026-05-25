<?php

namespace App\Listeners;

use App\Events\IncidentReported;
use App\Models\User;
use Illuminate\Support\Facades\Log;

class NotifyDirecteurOnIncident
{
    public function handle(IncidentReported $event): void
    {
        if ($event->incident->priorite !== 'critical') {
            return;
        }

        // Notifie les directeurs du tenant — notification future via FCM
        $directeurs = User::where('tenant_id', $event->incident->tenant_id)
            ->where('role', 'directeur')
            ->get();

        foreach ($directeurs as $directeur) {
            Log::info("Incident critique signalé", [
                'incident_id' => $event->incident->id,
                'notified'    => $directeur->email,
            ]);
            // TODO: dispatch PushNotificationJob quand FCM est intégré
        }
    }
}
