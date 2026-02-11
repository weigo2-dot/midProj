<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        if (Schema::hasTable('bookings') && Schema::hasColumn('bookings', 'show_time')) {
            // NOTE: Changing column types may require the doctrine/dbal package.
            Schema::table('bookings', function (Blueprint $table) {
                $table->dateTime('show_time')->nullable()->change();
            });
        }
    }

    public function down(): void
    {
        if (Schema::hasTable('bookings') && Schema::hasColumn('bookings', 'show_time')) {
            Schema::table('bookings', function (Blueprint $table) {
                $table->string('show_time')->nullable()->change();
            });
        }
    }
};
