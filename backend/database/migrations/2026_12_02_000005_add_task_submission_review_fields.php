<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->text('submission_note')->nullable();
            $table->string('submission_disk', 40)->nullable();
            $table->string('submission_path')->nullable();
            $table->string('submission_name')->nullable();
            $table->string('submission_mime', 160)->nullable();
            $table->unsignedBigInteger('submission_size')->nullable();
            $table->timestamp('submitted_at')->nullable();
            $table->foreignId('reviewer_id')->nullable()->constrained('users')->nullOnDelete();
            $table->text('reviewer_note')->nullable();
            $table->timestamp('reviewed_at')->nullable();
            $table->index(['workspace_id', 'status']);
        });
    }

    public function down(): void
    {
        Schema::table('tasks', function (Blueprint $table) {
            $table->dropIndex(['workspace_id', 'status']);
            $table->dropConstrainedForeignId('reviewer_id');
            $table->dropColumn(['submission_note','submission_disk','submission_path','submission_name','submission_mime','submission_size','submitted_at','reviewer_note','reviewed_at']);
        });
    }
};
