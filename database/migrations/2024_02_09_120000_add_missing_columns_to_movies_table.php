<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    /**
     * Run the migrations.
     */
    public function up(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            if (!Schema::hasColumn('movies', 'director')) {
                $table->string('director')->nullable();
            }
            if (!Schema::hasColumn('movies', 'starring')) {
                $table->string('starring')->nullable();
            }
            if (!Schema::hasColumn('movies', 'duration')) {
                $table->string('duration')->nullable();
            }
            if (!Schema::hasColumn('movies', 'poster')) {
                $table->string('poster')->nullable();
            }
            if (!Schema::hasColumn('movies', 'price')) {
                $table->decimal('price', 8, 2)->nullable();
            }
            if (!Schema::hasColumn('movies', 'showtime')) {
                $table->dateTime('showtime')->nullable();
            }
            if (!Schema::hasColumn('movies', 'genre')) {
                $table->string('genre')->nullable();
            }
            if (!Schema::hasColumn('movies', 'rating')) {
                $table->decimal('rating', 3, 1)->nullable();
            }
            if (!Schema::hasColumn('movies', 'start_date')) {
                $table->date('start_date')->nullable();
            }
            if (!Schema::hasColumn('movies', 'end_date')) {
                $table->date('end_date')->nullable();
            }
        });
    }

    /**
     * Reverse the migrations.
     */
    public function down(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            $table->dropColumn(['director', 'starring', 'duration', 'poster', 'price', 'showtime', 'genre', 'rating', 'start_date', 'end_date']);
        });
    }
};