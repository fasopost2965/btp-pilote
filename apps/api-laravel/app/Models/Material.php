<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Material extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'materials';

    protected $fillable = [
        'tenant_id', 'journal_id', 'nom', 'type', 'quantite', 'unite', 'note', 'idempotency_key',
    ];

    protected $casts = [
        'quantite' => 'decimal:2',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }
}
