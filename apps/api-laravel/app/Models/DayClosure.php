<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class DayClosure extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'closures';

    protected $fillable = [
        'tenant_id', 'journal_id', 'closed_by', 'closed_at',
        'resume_journee', 'prochaines_actions', 'stats',
    ];

    protected $casts = [
        'closed_at' => 'datetime',
        'stats'     => 'array',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }

    public function closedBy()
    {
        return $this->belongsTo(User::class, 'closed_by');
    }
}
