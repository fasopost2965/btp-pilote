<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('closures', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->unique()->constrained()->cascadeOnDelete();
            $table->foreignUuid('closed_by')->constrained('users');
            $table->timestamp('closed_at');
            $table->text('resume_journee')->nullable();
            $table->text('prochaines_actions')->nullable();
            $table->json('stats')->nullable(); // nb_ouvriers, nb_photos, nb_incidents, etc.
            $table->timestamps();

            $table->index('tenant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('closures');
    }
};
