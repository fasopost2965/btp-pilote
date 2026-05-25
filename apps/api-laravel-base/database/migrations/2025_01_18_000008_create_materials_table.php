<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('materials', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->constrained()->cascadeOnDelete();
            $table->string('nom');
            $table->enum('type', ['consommation', 'livraison', 'retard', 'manque'])->default('consommation');
            $table->decimal('quantite', 10, 2)->nullable();
            $table->string('unite')->nullable(); // T, m3, unité, L
            $table->text('note')->nullable();
            $table->string('idempotency_key')->nullable()->unique();
            $table->timestamps();

            $table->index('tenant_id');
            $table->index('journal_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('materials');
    }
};
