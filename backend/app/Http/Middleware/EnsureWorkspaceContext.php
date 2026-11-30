<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkspaceContext
{
    public function handle(Request $request, Closure $next): Response
    {
        $user = $request->user();
        if (!$user || !$user->is_active || !$user->current_workspace_id) {
            return response()->json(['error' => 'No active workspace is assigned to this account.'], 403);
        }
        $member = $user->workspaces()->where('workspaces.id', $user->current_workspace_id)->exists();
        if (!$member) {
            return response()->json(['error' => 'Workspace access could not be verified.'], 403);
        }
        return $next($request);
    }
}
