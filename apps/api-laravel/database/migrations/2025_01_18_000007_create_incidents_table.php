<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('incidents', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('reported_by')->constrained('users');
            $table->string('titre');
            $table->text('description')->nullable();
            $table->enum('priorite', ['low', 'medium', 'high', 'critical'])->default('medium');
            $table->enum('status', ['ouvert', 'en_cours', 'resolu'])->default('ouvert');
            $table->string('photo_url')->nullable();
            $table->text('resolution')->nullable();
            $table->string('idempotency_key')->nullable()->unique();
            $table->timestamps();

            $table->index('tenant_id');
            $table->index('journal_id');
            $table->index(['tenant_id', 'status']);
            $table->index(['tenant_id', 'priorite']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('incidents');
    }
};
