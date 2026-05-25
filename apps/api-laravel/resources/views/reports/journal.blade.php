<!DOCTYPE html>
<html lang="fr">
<head>
<meta charset="UTF-8">
<meta http-equiv="Content-Type" content="text/html; charset=utf-8"/>
<title>Rapport Journalier — {{ $journal->chantier->name }}</title>
<style>
  * { margin: 0; padding: 0; box-sizing: border-box; }
  body { font-family: DejaVu Sans, Arial, sans-serif; font-size: 11px; color: #1a1a1a; background: #fff; }

  .header { background: #1E3A5F; color: #fff; padding: 16px 20px; display: flex; justify-content: space-between; align-items: center; }
  .header h1 { font-size: 16px; font-weight: 700; letter-spacing: 0.5px; }
  .header .meta { font-size: 10px; color: #b8cce0; text-align: right; }

  .body { padding: 16px 20px; }

  .section { margin-bottom: 14px; }
  .section-title { font-size: 10px; font-weight: 700; text-transform: uppercase; color: #1E3A5F; border-bottom: 1px solid #dde3ec; padding-bottom: 3px; margin-bottom: 8px; letter-spacing: 0.8px; }

  .kpi-row { display: flex; gap: 8px; margin-bottom: 14px; }
  .kpi { flex: 1; background: #F0F4FA; border-radius: 6px; padding: 10px 12px; text-align: center; }
  .kpi .value { font-size: 22px; font-weight: 700; color: #1E3A5F; }
  .kpi .label { font-size: 9px; color: #667; margin-top: 2px; text-transform: uppercase; }

  table { width: 100%; border-collapse: collapse; font-size: 10px; }
  th { background: #F0F4FA; color: #1E3A5F; text-align: left; padding: 5px 8px; font-weight: 700; font-size: 9px; text-transform: uppercase; }
  td { padding: 5px 8px; border-bottom: 1px solid #eef0f4; }
  tr:last-child td { border-bottom: none; }

  .badge { display: inline-block; padding: 2px 7px; border-radius: 10px; font-size: 9px; font-weight: 600; }
  .badge-critical { background: #FEE2E2; color: #DC2626; }
  .badge-high     { background: #FEF3C7; color: #D97706; }
  .badge-medium   { background: #DBEAFE; color: #2563EB; }
  .badge-low      { background: #F3F4F6; color: #6B7280; }
  .badge-open     { background: #FEF3C7; color: #D97706; }
  .badge-resolu   { background: #D1FAE5; color: #059669; }

  .notes-box { background: #F8FAFC; border-left: 3px solid #1E3A5F; padding: 10px 12px; font-size: 10px; line-height: 1.5; border-radius: 0 4px 4px 0; }

  .footer { margin-top: 16px; padding-top: 10px; border-top: 1px solid #dde3ec; display: flex; justify-content: space-between; font-size: 9px; color: #999; }
</style>
</head>
<body>

<!-- ── HEADER ── -->
<div class="header">
  <div>
    <h1>📋 RAPPORT JOURNALIER</h1>
    <div style="font-size:13px; margin-top:3px; font-weight:600;">{{ $journal->chantier->name }}</div>
  </div>
  <div class="meta">
    <div style="font-size:13px; font-weight:700;">{{ $journal->date->translatedFormat('l d F Y') }}</div>
    <div>Chef de chantier : {{ $journal->chef->name }}</div>
    <div>Généré le {{ now()->format('d/m/Y à H:i') }}</div>
  </div>
</div>

<div class="body">

  <!-- ── KPIs ── -->
  <div class="kpi-row">
    <div class="kpi">
      <div class="value">{{ $journal->attendances->count() }}</div>
      <div class="label">Ouvriers</div>
    </div>
    <div class="kpi">
      <div class="value">{{ $journal->photos->count() }}</div>
      <div class="label">Photos</div>
    </div>
    <div class="kpi">
      <div class="value">{{ $journal->incidents->count() }}</div>
      <div class="label">Incidents</div>
    </div>
    <div class="kpi">
      <div class="value">{{ $journal->milestones->count() }}</div>
      <div class="label">Étapes</div>
    </div>
  </div>

  <!-- ── POINTAGE ── -->
  @if($journal->attendances->count())
  <div class="section">
    <div class="section-title">👷 Pointage équipe</div>
    <table>
      <thead>
        <tr><th>Nom</th><th>Poste</th><th>Heures</th></tr>
      </thead>
      <tbody>
        @foreach($journal->attendances as $a)
        <tr>
          <td>{{ $a->ouvrier_nom }}</td>
          <td>{{ $a->poste ?? '—' }}</td>
          <td>{{ $a->heures_travaillees ?? '—' }}h</td>
        </tr>
        @endforeach
      </tbody>
    </table>
  </div>
  @endif

  <!-- ── INCIDENTS ── -->
  @if($journal->incidents->count())
  <div class="section">
    <div class="section-title">⚠️ Incidents signalés</div>
    <table>
      <thead>
        <tr><th>Titre</th><th>Priorité</th><th>Statut</th></tr>
      </thead>
      <tbody>
        @foreach($journal->incidents as $inc)
        <tr>
          <td>{{ $inc->titre }}</td>
          <td><span class="badge badge-{{ $inc->priorite }}">{{ strtoupper($inc->priorite) }}</span></td>
          <td><span class="badge badge-{{ $inc->status }}">{{ strtoupper($inc->status) }}</span></td>
        </tr>
        @endforeach
      </tbody>
    </table>
  </div>
  @endif

  <!-- ── MATÉRIAUX ── -->
  @if($journal->materials->count())
  <div class="section">
    <div class="section-title">🏗️ Matériaux</div>
    <table>
      <thead>
        <tr><th>Matériau</th><th>Type</th><th>Quantité</th></tr>
      </thead>
      <tbody>
        @foreach($journal->materials as $mat)
        <tr>
          <td>{{ $mat->nom }}</td>
          <td>{{ ucfirst($mat->type) }}</td>
          <td>{{ $mat->quantite ? $mat->quantite.' '.($mat->unite ?? '') : '—' }}</td>
        </tr>
        @endforeach
      </tbody>
    </table>
  </div>
  @endif

  <!-- ── MILESTONES ── -->
  @if($journal->milestones->count())
  <div class="section">
    <div class="section-title">✅ Étapes franchies</div>
    <table>
      <tbody>
        @foreach($journal->milestones as $ms)
        <tr><td>✓ {{ $ms->titre }}</td></tr>
        @endforeach
      </tbody>
    </table>
  </div>
  @endif

  <!-- ── RÉSUMÉ + PROCHAINES ACTIONS ── -->
  @if($journal->closure)
  <div class="section">
    <div class="section-title">📝 Résumé de journée</div>
    @if($journal->closure->resume_journee)
    <div class="notes-box">{{ $journal->closure->resume_journee }}</div>
    @endif
    @if($journal->closure->prochaines_actions)
    <div style="margin-top:8px;">
      <strong>➡️ Prochaines actions :</strong>
      <div class="notes-box" style="margin-top:4px; border-color:#059669;">{{ $journal->closure->prochaines_actions }}</div>
    </div>
    @endif
  </div>
  @endif

</div>

<!-- ── FOOTER ── -->
<div style="padding: 0 20px;">
  <div class="footer">
    <span>BTP Pilote — Rapport journalier automatique</span>
    <span>{{ $journal->chantier->name }} | {{ $journal->date->format('d/m/Y') }}</span>
  </div>
</div>

</body>
</html>
