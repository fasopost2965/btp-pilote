<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Milestone extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'milestones';

    protected $fillable = [
        'tenant_id', 'journal_id', 'description', 'avancement_pct', 'idempotency_key',
    ];

    protected $casts = [
        'avancement_pct' => 'integer',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }
}
