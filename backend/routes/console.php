<?php

use Illuminate\Support\Facades\Artisan;

Artisan::command('otto:about', function () {
    $this->info('OTTO Marketing Intelligence API is ready.');
})->purpose('Display OTTO API status');
