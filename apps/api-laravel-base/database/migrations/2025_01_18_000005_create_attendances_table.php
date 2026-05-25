<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('attendances', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->constrained()->cascadeOnDelete();
            $table->string('ouvrier_name');
            $table->string('ouvrier_role')->nullable();
            $table->time('heure_arrivee')->nullable();
            $table->time('heure_depart')->nullable();
            $table->decimal('heures_travaillees', 5, 2)->nullable();
            $table->text('note')->nullable();
            $table->string('idempotency_key')->nullable()->unique();
            $table->timestamps();

            $table->index('tenant_id');
            $table->index('journal_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('attendances');
    }
};
