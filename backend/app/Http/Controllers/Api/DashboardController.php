<?php

namespace App\Http\Controllers\Api;

use App\Models\AiUsageLog;
use App\Models\Client;
use App\Models\Project;
use App\Models\Task;
use App\Models\WorkspaceRecord;
use Illuminate\Http\Request;

class DashboardController extends ApiController
{
    public function summary(Request $request)
    {
        $workspaceId = $this->workspaceId($request);
        $membership = $request->user()->workspaces()->where('workspaces.id', $workspaceId)->first();
        $role = $membership?->pivot?->role ?? $request->user()->role;
        $canViewFinance = in_array($role, ['owner', 'admin', 'manager'], true);

        $usage = AiUsageLog::where('workspace_id', $workspaceId);
        $finance = WorkspaceRecord::where('workspace_id', $workspaceId)
            ->where('module', 'finance')
            ->whereBetween('created_at', [now()->startOfMonth(), now()->endOfMonth()]);

        $income = $canViewFinance ? (clone $finance)->where('status', 'Income')->sum('amount') : null;
        $expenses = $canViewFinance ? (clone $finance)->where('status', 'Expense')->sum('amount') : null;

        $weeklyActivity = [];
        for ($daysAgo = 6; $daysAgo >= 0; $daysAgo--) {
            $date = now()->subDays($daysAgo)->toDateString();
            $weeklyActivity[] = [
                'day' => now()->subDays($daysAgo)->translatedFormat('D'),
                'date' => $date,
                'value' => Task::where('workspace_id', $workspaceId)
                    ->whereNotNull('completed_at')
                    ->whereDate('completed_at', $date)
                    ->count(),
            ];
        }

        $upcomingTasks = Task::where('workspace_id', $workspaceId)
            ->whereNull('completed_at')
            ->whereNotIn('status', ['Completed', 'Done'])
            ->with('client:id,name')
            ->orderByRaw('due_date IS NULL, due_date ASC')
            ->limit(5)
            ->get()
            ->map(fn (Task $task) => [
                'id' => $task->id,
                'title' => $task->title,
                'client' => $task->client?->name ?? '',
                'due_date' => $task->due_date?->format('Y-m-d'),
                'status' => $task->status,
                'priority' => $task->priority,
            ]);

        return response()->json(['data' => [
            'clients' => Client::where('workspace_id', $workspaceId)->count(),
            'active_clients' => Client::where('workspace_id', $workspaceId)->where('status', 'Active')->count(),
            'projects' => Project::where('workspace_id', $workspaceId)->count(),
            'active_projects' => Project::where('workspace_id', $workspaceId)->whereNotIn('status', ['Completed', 'On hold'])->count(),
            'open_tasks' => Task::where('workspace_id', $workspaceId)->whereNull('completed_at')->whereNotIn('status', ['Completed', 'Done'])->count(),
            'ai_requests' => (clone $usage)->count(),
            'ai_tokens' => (clone $usage)->sum('total_tokens'),
            'monthly_revenue' => ($canViewFinance && $income !== null && $expenses !== null) ? (float) $income - (float) $expenses : null,
            'can_view_finance' => $canViewFinance,
            'campaigns' => WorkspaceRecord::where('workspace_id', $workspaceId)->where('module', 'campaigns')->count(),
            'leads' => WorkspaceRecord::where('workspace_id', $workspaceId)->where('module', 'leads')->count(),
            'weekly_activity' => $weeklyActivity,
            'tasks_completed_this_week' => array_sum(array_column($weeklyActivity, 'value')),
            'upcoming_tasks' => $upcomingTasks,
        ]]);
    }
}
