<?php

namespace App\Models;

use App\Models\Traits\BelongsToTenant;
use Illuminate\Database\Eloquent\Concerns\HasUuids;
use Illuminate\Database\Eloquent\Model;

class Report extends Model
{
    use HasUuids, BelongsToTenant;

    protected $table = 'reports';

    protected $fillable = [
        'tenant_id', 'journal_id', 'pdf_url', 'whatsapp_text', 'sent_at', 'recipients',
    ];

    protected $casts = [
        'sent_at'    => 'datetime',
        'recipients' => 'array',
    ];

    public function journal()
    {
        return $this->belongsTo(JournalChantier::class, 'journal_id');
    }

    public function wasSent(): bool
    {
        return $this->sent_at !== null;
    }
}
