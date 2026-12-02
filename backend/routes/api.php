<?php

use App\Http\Controllers\Api\AiController;
use App\Http\Controllers\Api\AiConversationController;
use App\Http\Controllers\Api\ApprovalController;
use App\Http\Controllers\Api\AssetController;
use App\Http\Controllers\Api\AuthController;
use App\Http\Controllers\Api\ClientController;
use App\Http\Controllers\Api\DashboardController;
use App\Http\Controllers\Api\PortalController;
use App\Http\Controllers\Api\SaasController;
use App\Http\Controllers\Api\ProjectController;
use App\Http\Controllers\Api\SubscriptionController;
use App\Http\Controllers\Api\TeamController;
use App\Http\Controllers\Api\WorkspaceRecordController;
use App\Http\Middleware\EnsureWorkspaceContext;
use Illuminate\Support\Facades\Route;

Route::get('/health', fn () => response()->json(['status' => 'ok', 'service' => 'otto-api', 'version' => '1.2.0']));

Route::prefix('saas')->group(function () {
    Route::get('/plans', [SaasController::class, 'plans']);
    Route::post('/register', [SaasController::class, 'register'])->middleware('throttle:5,1');
});

Route::prefix('auth')->group(function () {
    Route::post('/login', [AuthController::class, 'login'])->middleware('throttle:8,1');
    Route::middleware('auth:sanctum')->group(function () {
        Route::get('/me', [AuthController::class, 'me']);
        Route::post('/logout', [AuthController::class, 'logout']);
    });
});

Route::middleware(['auth:sanctum', EnsureWorkspaceContext::class])->group(function () {
    Route::get('/workspace', fn (\Illuminate\Http\Request $request) => response()->json(['data' => $request->user()->currentWorkspace]));

    // Client accounts receive only the read/review endpoints scoped to their assigned client.
    Route::middleware('workspace-role:client,owner,admin,manager')->prefix('portal')->group(function () {
        Route::get('/overview', [PortalController::class, 'overview']);
        Route::get('/approvals', [PortalController::class, 'approvals']);
        Route::get('/files', [PortalController::class, 'files']);
        Route::get('/files/{asset}/download', [PortalController::class, 'downloadFile']);
    });
    Route::middleware('workspace-role:client')->prefix('portal')->group(function () {
        Route::patch('/approvals/{approval}', [PortalController::class, 'respondToApproval']);
    });

    // Internal agency roles only. Client logins cannot access the agency CRM, team, files, or AI workspace APIs.
    Route::middleware('workspace-role:owner,admin,manager,marketing,designer,analyst')->group(function () {
        Route::get('/dashboard', [DashboardController::class, 'summary']);
        Route::get('/subscription', [SubscriptionController::class, 'show']);
        Route::middleware('workspace-role:owner,admin,manager')->get('/team', [TeamController::class, 'index']);
        Route::get('/clients/analyze/status', [ClientController::class, 'analysisStatus']);
        Route::post('/clients/analyze', [ClientController::class, 'analyze'])->middleware('throttle:10,1');
        Route::apiResource('/clients', ClientController::class);
        Route::get('/clients/{client}/memory', [ClientController::class, 'memory']);
        Route::put('/clients/{client}/memory', [ClientController::class, 'saveMemory']);

        Route::get('/my/tasks', [ProjectController::class, 'myTasks']);
        Route::apiResource('/projects', ProjectController::class);
        Route::get('/projects/{project}/tasks', [ProjectController::class, 'tasks']);
        Route::post('/projects/{project}/tasks', [ProjectController::class, 'createTask']);
        Route::patch('/projects/{project}/tasks/{task}', [ProjectController::class, 'updateTask']);
        Route::post('/projects/{project}/tasks/{task}/submit', [ProjectController::class, 'submitTask']);
        Route::patch('/projects/{project}/tasks/{task}/review', [ProjectController::class, 'reviewTask'])->middleware('workspace-role:owner,admin,manager');
        Route::get('/projects/{project}/tasks/{task}/submission', [ProjectController::class, 'taskSubmissionDownload']);
        Route::delete('/projects/{project}/tasks/{task}', [ProjectController::class, 'destroyTask']);

        Route::get('/records/{module}', [WorkspaceRecordController::class, 'index']);
        Route::post('/records/{module}', [WorkspaceRecordController::class, 'store']);
        Route::put('/records/{module}/{record}', [WorkspaceRecordController::class, 'update']);
        Route::delete('/records/{module}/{record}', [WorkspaceRecordController::class, 'destroy']);

        Route::get('/approvals', [ApprovalController::class, 'index']);
        Route::post('/approvals', [ApprovalController::class, 'store']);
        Route::patch('/approvals/{approval}', [ApprovalController::class, 'updateStatus']);

        Route::get('/files', [AssetController::class, 'index']);
        Route::post('/files', [AssetController::class, 'store']);
        Route::get('/files/{asset}/download', [AssetController::class, 'download']);
        Route::delete('/files/{asset}', [AssetController::class, 'destroy']);

        Route::get('/ai/status', [AiController::class, 'status']);
        Route::post('/ai/assist', [AiController::class, 'assist'])->middleware('throttle:30,1');
        Route::get('/ai/usage', [AiController::class, 'usage']);
        Route::apiResource('/ai/conversations', AiConversationController::class)->only(['index', 'store', 'show', 'destroy']);
    });

    Route::middleware('workspace-role:owner,admin,manager')->post('/team', [TeamController::class, 'store']);
    Route::middleware('workspace-role:owner,admin')->group(function () {
        Route::put('/team/{userId}', [TeamController::class, 'update']);
        Route::delete('/team/{userId}', [TeamController::class, 'destroy']);
    });
});
