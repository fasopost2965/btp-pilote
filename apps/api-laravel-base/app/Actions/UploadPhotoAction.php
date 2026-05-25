<?php

namespace App\Actions;

use App\Events\PhotoUploaded;
use App\Models\JournalChantier;
use App\Models\PhotoChantier;
use Illuminate\Http\UploadedFile;
use Illuminate\Support\Facades\Storage;
use Illuminate\Support\Str;

class UploadPhotoAction
{
    public function __invoke(JournalChantier $journal, UploadedFile $file, array $data = []): PhotoChantier
    {
        abort_if($journal->isClosed(), 422, 'Journal déjà clôturé.');

        if (!empty($data['idempotency_key'])) {
            $existing = PhotoChantier::where('idempotency_key', $data['idempotency_key'])->first();
            if ($existing) {
                return $existing;
            }
        }

        $path = $file->store(
            "tenants/{$journal->tenant_id}/journals/{$journal->id}/photos",
            's3'
        );

        $photo = PhotoChantier::create([
            'tenant_id'       => $journal->tenant_id,
            'journal_id'      => $journal->id,
            'uploaded_by'     => auth()->id(),
            'url'             => Storage::url($path),
            'filename'        => $file->getClientOriginalName(),
            'size_kb'         => (int) ($file->getSize() / 1024),
            'note'            => $data['note'] ?? null,
            'metadata'        => $data['metadata'] ?? null,
            'idempotency_key' => $data['idempotency_key'] ?? Str::uuid(),
        ]);

        event(new PhotoUploaded($journal, $photo));

        return $photo;
    }
}
