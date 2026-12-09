<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        // Requests sent through the website contact form (Data Privacy Act: consent time recorded,
        // IP stored only as a keyed hash, resolved items purged after the retention period).
        Schema::create('inquiries', function (Blueprint $table) {
            $table->id();
            $table->string('ref', 24)->unique();
            $table->string('type', 60);
            $table->string('name', 120);
            $table->string('email', 254);
            $table->string('organization', 160)->default('');
            $table->string('phone', 40)->default('');
            $table->string('subject', 160);
            $table->text('message');
            $table->timestamp('consent_at');
            $table->string('ip_hash', 64)->default('');
            $table->string('status', 20)->default('new');           // new | in_progress | resolved
            $table->text('notes')->nullable();
            $table->timestamps();
            $table->index(['status', 'created_at']);
        });

        Schema::create('audit_logs', function (Blueprint $table) {
            $table->id();
            $table->foreignId('user_id')->nullable()->constrained()->nullOnDelete();
            $table->string('user_email', 254)->default('');
            $table->string('action', 40);
            $table->string('entity', 40)->default('');
            $table->string('entity_id', 40)->default('');
            $table->string('details', 500)->default('');
            $table->string('ip', 45)->default('');
            $table->timestamp('created_at')->useCurrent()->index();
        });
    }

    public function down(): void
    {
        Schema::dropIfExists('audit_logs');
        Schema::dropIfExists('inquiries');
    }
};
