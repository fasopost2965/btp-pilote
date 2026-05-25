<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class PhotoChantier extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'photos';

    protected $fillable = [
        'tenant_id', 'journal_id', 'uploaded_by', 'url', 'thumbnail_url',
        'filename', 'size_kb', 'note', 'metadata', 'idempotency_key',
    ];

    protected $casts = [
        'metadata' => 'array',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }

    public function uploadedBy()
    {
        return $this->belongsTo(User::class, 'uploaded_by');
    }
}
