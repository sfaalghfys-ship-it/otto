<?php

namespace App\Http\Controllers\Api;

use App\Http\Controllers\Controller;
use Illuminate\Http\Request;
use App\Models\AuditLog;

abstract class ApiController extends Controller
{
    protected function workspaceId(Request $request): string
    {
        return (string) $request->user()->current_workspace_id;
    }

    protected function audit(Request $request, string $action, ?string $type = null, ?string $id = null, array $metadata = []): void
    {
        AuditLog::create([
            'workspace_id' => $this->workspaceId($request),
            'user_id' => $request->user()->id,
            'action' => $action,
            'entity_type' => $type,
            'entity_id' => $id,
            'metadata' => $metadata,
            'ip_address' => $request->ip(),
        ]);
    }
}
