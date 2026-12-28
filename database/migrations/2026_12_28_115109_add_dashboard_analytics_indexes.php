<?php

use Illuminate\Database\Migrations\Migration;
use Illuminate\Database\Schema\Blueprint;
use Illuminate\Support\Facades\Schema;

return new class extends Migration
{
    public function up(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->index(['conversation_id', 'created_at'], 'messages_conv_created_idx');
            $table->index('channel');
        });

        Schema::table('automation_runs', function (Blueprint $table) {
            $table->index(['automation_id', 'created_at'], 'automation_runs_automation_created_idx');
            $table->index(['automation_id', 'status'], 'automation_runs_automation_status_idx');
        });

        Schema::table('campaigns', function (Blueprint $table) {
            $table->index(['workspace_id', 'created_at'], 'campaigns_workspace_created_idx');
        });
    }

    public function down(): void
    {
        Schema::table('messages', function (Blueprint $table) {
            $table->dropIndex('messages_conv_created_idx');
            $table->dropIndex(['channel']);
        });

        Schema::table('automation_runs', function (Blueprint $table) {
            $table->dropIndex('automation_runs_automation_created_idx');
            $table->dropIndex('automation_runs_automation_status_idx');
        });

        Schema::table('campaigns', function (Blueprint $table) {
            $table->dropIndex('campaigns_workspace_created_idx');
        });
    }
};
