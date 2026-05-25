<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::create('reports', function (Blueprint $table) {
            $table->uuid('id')->primary();
            $table->foreignUuid('tenant_id')->constrained()->cascadeOnDelete();
            $table->foreignUuid('journal_id')->unique()->constrained()->cascadeOnDelete();
            $table->string('pdf_url')->nullable();
            $table->text('whatsapp_text')->nullable();
            $table->timestamp('sent_at')->nullable();
            $table->json('recipients')->nullable(); // emails/phones
            $table->timestamps();

            $table->index('tenant_id');
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('reports');
    }
};
