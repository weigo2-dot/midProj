<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            if (!Schema::hasColumn('movies', 'director')) {
                $table->string('director')->nullable()->after('description');
            }
            if (!Schema::hasColumn('movies', 'starring')) {
                $table->string('starring')->nullable()->after('director');
            }
            if (!Schema::hasColumn('movies', 'duration')) {
                $table->string('duration')->nullable()->after('starring');
            }
        });
    }

    public function down(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            $table->dropColumn(['director', 'starring', 'duration']);
        });
    }
};