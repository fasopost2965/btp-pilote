<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('photos', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('uploaded_by')->constrained('users');
            $table->string('url');
            $table->string('thumbnail_url')->nullable();
            $table->string('filename');
            $table->unsignedInteger('size_kb')->nullable();
            $table->text('note')->nullable();
            $table->json('metadata')->nullable(); // GPS, device info
            $table->string('idempotency_key')->nullable()->unique();
            $table->timestamps();

            $table->index('tenant_id');
            $table->index('journal_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('photos');
    }
};
