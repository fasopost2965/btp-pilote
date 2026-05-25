<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class JournalChantier extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'journals';

    protected $fillable = [
        'tenant_id', 'chantier_id', 'chef_id', 'date', 'status',
        'resume', 'blockers', 'meteo', 'idempotency_key',
    ];

    protected $casts = [
        'date'   => 'date',
        'meteo'  => 'array',
    ];

    public function chantier()
    {
        return $this->belongsTo(Chantier::class);
    }

    public function chef()
    {
        return $this->belongsTo(User::class, 'chef_id');
    }

    public function attendances()
    {
        return $this->hasMany(Attendance::class, 'journal_id');
    }

    public function photos()
    {
        return $this->hasMany(PhotoChantier::class, 'journal_id');
    }

    public function incidents()
    {
        return $this->hasMany(Incident::class, 'journal_id');
    }

    public function materials()
    {
        return $this->hasMany(Material::class, 'journal_id');
    }

    public function milestones()
    {
        return $this->hasMany(Milestone::class, 'journal_id');
    }

    public function closure()
    {
        return $this->hasOne(DayClosure::class, 'journal_id');
    }

    public function report()
    {
        return $this->hasOne(Report::class, 'journal_id');
    }

    public function isOpen(): bool   { return $this->status === 'open'; }
    public function isClosed(): bool { return $this->status === 'closed'; }

    public function scopeOpen($query)   { return $query->where('status', 'open'); }
    public function scopeClosed($query) { return $query->where('status', 'closed'); }
}
