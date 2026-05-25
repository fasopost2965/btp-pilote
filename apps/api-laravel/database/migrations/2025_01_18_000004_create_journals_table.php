<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('journals', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('chantier_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('chef_id')->constrained('users');
            $table->date('date');
            $table->enum('status', ['draft', 'open', 'closed'])->default('draft');
            $table->text('resume')->nullable();
            $table->text('blockers')->nullable();
            $table->json('meteo')->nullable();
            $table->string('idempotency_key')->nullable()->unique(); // offline sync
            $table->timestamps();

            // Un seul journal par jour par chantier
            $table->unique(['chantier_id', 'date']);
            $table->index('tenant_id');
            $table->index(['tenant_id', 'date']);
            $table->index(['tenant_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('journals');
    }
};
