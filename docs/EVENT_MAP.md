# Event Map — BTP Pilote

## Events métier

| Event | Déclencheur | Listeners |
|-------|-------------|-----------|
| `JournalStarted` | Journal ouvert | AuditLogger |
| `AttendanceValidated` | Pointage enregistré | AuditLogger, AlertService |
| `PhotoUploaded` | Photo uploadée | AuditLogger |
| `IncidentReported` | Incident signalé | AuditLogger, AlertService (si critical) |
| `MaterialEventLogged` | Matériau enregistré | AuditLogger |
| `MilestoneReached` | Milestone atteint | AuditLogger |
| `JournalClosed` | Journée clôturée | GenerateReportJob, AuditLogger |
| `ReportGenerated` | Rapport créé | NotificationService (WhatsApp/Email) |

## Flux complet journée

```
08:00  JournalStarted         { journal_id, chantier_id, date, chef_id }
08:15  AttendanceValidated    { journal_id, ouvriers: [{id, heure_arrivee}] }
09:30  PhotoUploaded          { journal_id, photo_url, note }
10:45  IncidentReported       { journal_id, titre, priorite: high, photo_url }
14:00  MaterialEventLogged    { journal_id, type: consommation, materiau: ciment, qte: 2T }
15:30  MilestoneReached       { journal_id, description: "Coulage 60%" }
17:00  JournalClosed          { journal_id, resume, blockers }
17:01  → GenerateReportJob dispatched (async Redis)
17:03  ReportGenerated        { journal_id, pdf_url, whatsapp_text }
```

## Payload standards

```php
// Tous les events héritent de ce contrat :
interface TenantEvent {
    public string $tenant_id;
    public string $journal_id;
    public Carbon $occurred_at;
}
```
