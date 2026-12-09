<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

/**
 * Website content edited from the admin panel. Mirrors the Node.js portal's
 * tables so existing content can be carried over one-to-one.
 */
return new class extends Migration
{
    public function up(): void
    {
        Schema::create('settings', function (Blueprint $table) {
            $table->string('key', 64)->primary();
            $table->text('value')->nullable();
            $table->timestamps();
        });

        Schema::create('stats', function (Blueprint $table) {
            $table->id();
            $table->string('label', 80);
            $table->decimal('value', 16, 4);
            $table->unsignedTinyInteger('decimals')->default(0);
            $table->string('unit', 12)->default('');
            $table->unsignedTinyInteger('bar')->default(50);       // accent bar fill, %
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('services', function (Blueprint $table) {
            $table->id();
            $table->string('icon', 20)->default('doc');
            $table->string('title', 80);
            $table->string('description', 300)->default('');
            $table->string('link', 500)->default('#library');
            $table->string('link_label', 40)->default('Learn more');
            $table->boolean('featured')->default(false);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('priorities', function (Blueprint $table) {
            $table->id();
            $table->string('icon', 20)->default('heart');
            $table->string('title', 80);
            $table->string('description', 300)->default('');
            $table->text('points')->nullable();                     // focus areas, one per line
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });

        Schema::create('resources', function (Blueprint $table) {
            $table->id();
            $table->string('category', 40);
            $table->string('title', 200);
            $table->string('description', 600)->default('');
            $table->string('status', 40)->default('Published');
            $table->boolean('highlight')->default(false);
            $table->string('external_url', 500)->default('');
            $table->string('file_path')->nullable();               // inside storage/app/private
            $table->string('file_name', 180)->nullable();          // original name shown to visitors
            $table->string('file_mime', 120)->nullable();
            $table->unsignedBigInteger('file_size')->nullable();
            $table->unsignedInteger('downloads')->default(0);
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
            $table->index(['active', 'category']);
        });

        Schema::create('news', function (Blueprint $table) {
            $table->id();
            $table->string('category', 40)->default('Planning');
            $table->string('title', 200);
            $table->string('summary', 400)->default('');
            $table->string('link', 500)->default('');
            $table->string('link_label', 40)->default('Read more');
            $table->string('image', 40)->default('');               // bundled photo key, '' = icon
            $table->string('icon', 20)->default('doc');
            $table->string('tone', 10)->default('teal');
            $table->boolean('illustrative')->default(false);
            $table->date('published_on');
            $table->unsignedSmallInteger('sort')->default(0);
            $table->boolean('active')->default(true);
            $table->timestamps();
        });
    }

    public function down(): void
    {
        foreach (['news', 'resources', 'priorities', 'services', 'stats', 'settings'] as $t) {
            Schema::dropIfExists($t);
        }
    }
};
