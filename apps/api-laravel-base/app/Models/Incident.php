<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Incident extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'incidents';

    protected $fillable = [
        'tenant_id', 'journal_id', 'reported_by', 'titre', 'description',
        'priorite', 'status', 'photo_url', 'resolution', 'idempotency_key',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }

    public function reporter()
    {
        return $this->belongsTo(User::class, 'reported_by');
    }

    public function isCritical(): bool { return $this->priorite === 'critical'; }
    public function isOpen(): bool     { return $this->status === 'ouvert'; }

    public function scopeOpen($query)     { return $query->where('status', 'ouvert'); }
    public function scopeCritical($query) { return $query->where('priorite', 'critical'); }
}
