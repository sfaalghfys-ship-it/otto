<?php

$frontendOrigins = array_filter(array_map('trim', explode(',', (string) env('CORS_ALLOWED_ORIGINS', 'https://sfaalghfys-ship-it.github.io'))));
$frontendOrigins = array_values(array_unique(array_merge($frontendOrigins, [
    'https://sfaalghfys-ship-it.github.io',
])));

return [
    'paths' => ['api/*', 'sanctum/csrf-cookie'],
    'allowed_methods' => ['*'],
    'allowed_origins' => $frontendOrigins,
    'allowed_origins_patterns' => [],
    'allowed_headers' => ['*'],
    'exposed_headers' => [],
    'max_age' => 0,
    'supports_credentials' => false,
];
