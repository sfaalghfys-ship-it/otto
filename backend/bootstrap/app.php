<?php

use Illuminate\Foundation\Application;
use Illuminate\Foundation\Configuration\Exceptions;
use Illuminate\Foundation\Configuration\Middleware;
use App\Http\Middleware\EnsureWorkspaceRole;

return Application::configure(basePath: dirname(__DIR__))
    ->withRouting(
        web: __DIR__.'/../routes/web.php',
        api: __DIR__.'/../routes/api.php',
        commands: __DIR__.'/../routes/console.php',
        health: '/up',
    )
    ->withMiddleware(function (Middleware $middleware): void {
        $middleware->alias(['workspace-role' => EnsureWorkspaceRole::class]);
    })
    ->withExceptions(function (Exceptions $exceptions): void {
        // API exceptions are rendered as JSON by Laravel when the request expects JSON.
    })
    ->create();
