<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Attendance extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'attendances';

    protected $fillable = [
        'tenant_id', 'journal_id', 'ouvrier_name', 'ouvrier_role',
        'heure_arrivee', 'heure_depart', 'heures_travaillees', 'note', 'idempotency_key',
    ];

    protected $casts = [
        'heures_travaillees' => 'decimal:2',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }
}
