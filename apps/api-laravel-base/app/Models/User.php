<?php

namespace App\Models;

use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\SoftDeletes;
use Illuminate\Foundation\Auth\User as Authenticatable;
use Laravel\Sanctum\HasApiTokens;

class User extends Authenticatable
{
    use HasApiTokens, HasUuids, SoftDeletes;

    protected $fillable = [
        'tenant_id', 'name', 'email', 'phone', 'password', 'role', 'is_active',
    ];

    protected $hidden = ['password', 'remember_token'];

    protected $casts = [
        'is_active'         => 'boolean',
        'email_verified_at' => 'datetime',
        'password'          => 'hashed',
    ];

    public function tenant()
    {
        return $this->belongsTo(Tenant::class);
    }

    public function isAdmin(): bool      { return $this->role === 'admin'; }
    public function isDirecteur(): bool  { return $this->role === 'directeur'; }
    public function isChef(): bool       { return $this->role === 'chef_chantier'; }
    public function isComptable(): bool  { return $this->role === 'comptable'; }

    public function canManageTenant(): bool { return in_array($this->role, ['admin']); }
    public function canViewAll(): bool      { return in_array($this->role, ['admin', 'directeur']); }
}
