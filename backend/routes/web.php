<?php

use Illuminate\Support\Facades\Route;

Route::get('/', fn () => response()->json([
    'app' => 'OTTO API',
    'status' => 'ok',
    'api' => '/api',
]));
