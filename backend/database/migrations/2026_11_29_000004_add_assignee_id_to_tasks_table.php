<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        if (!Schema::hasColumn('tasks', 'assignee_id')) {
            Schema::table('tasks', function (Blueprint $table) {
                $table->foreignId('assignee_id')
                    ->nullable()
                    ->after('assignee')
                    ->constrained('users')
                    ->nullOnDelete();
            });
        }
    }

    public function down(): void
    {
        // Keep assignee links intact on rollback to avoid deleting assignment data.
    }
};
