<?php

namespace App\Http\Middleware;

use Closure;
use Illuminate\Http\Request;
use Symfony\Component\HttpFoundation\Response;

class EnsureWorkspaceRole
{
    public function handle(Request $request, Closure $next, string ...$roles): Response
    {
        $user=$request->user();
        $membership=$user?->workspaces()->where('workspaces.id',$user->current_workspace_id)->first();
        $role=$membership?->pivot?->role ?? $user?->role;
        if(!$role || !in_array($role,$roles,true))return response()->json(['error'=>'ليست لديك صلاحية لتنفيذ هذه العملية.'],403);
        return $next($request);
    }
}
