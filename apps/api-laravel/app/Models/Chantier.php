<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;
use Illuminate\Database\Eloquent\SoftDeletes;

class Chantier extends Model
{
    use HasUuids, BelongsToTenant, SoftDeletes;

    protected $fillable = [
        'tenant_id', 'chef_id', 'name', 'address', 'city',
        'client_name', 'status', 'date_debut', 'date_fin_prevue', 'budget', 'description',
    ];

    protected $casts = [
        'date_debut'      => 'date',
        'date_fin_prevue' => 'date',
        'budget'          => 'decimal:2',
    ];

    public function chef()
    {
        return $this->belongsTo(User::class, 'chef_id');
    }

    public function journals()
    {
        return $this->hasMany(JournalChantier::class, 'chantier_id');
    }

    public function journalDuJour()
    {
        return $this->journals()->whereDate('date', today())->first();
    }

    public function scopeActif($query)
    {
        return $query->where('status', 'actif');
    }
}
