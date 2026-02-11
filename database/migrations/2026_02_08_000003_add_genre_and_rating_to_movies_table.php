<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            if (! Schema::hasColumn('movies', 'genre')) {
                $table->string('genre')->nullable()->after('showtime');
            }
            if (! Schema::hasColumn('movies', 'rating')) {
                $table->decimal('rating', 3, 1)->nullable()->after('genre');
            }
        });
    }

    public function down(): void
    {
        Schema::table('movies', function (Blueprint $table) {
            if (Schema::hasColumn('movies', 'rating')) {
                $table->dropColumn('rating');
            }
            if (Schema::hasColumn('movies', 'genre')) {
                $table->dropColumn('genre');
            }
        });
    }
};
