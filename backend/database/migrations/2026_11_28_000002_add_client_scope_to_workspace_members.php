<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration {
    public function up(): void
    {
        Schema::table('workspace_user', function (Blueprint $table) {
            $table->uuid('client_id')->nullable()->after('role')->index();
            $table->foreign('client_id')->references('id')->on('clients')->nullOnDelete();
        });
    }
    public function down(): void
    {
        Schema::table('workspace_user', function (Blueprint $table) {
            $table->dropForeign(['client_id']);
            $table->dropColumn('client_id');
        });
    }
};
