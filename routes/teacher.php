<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('teacher')
    ->name('teacher.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Teacher'])
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Dashboard', ['roleLabel' => 'Dosen Pengampu']))
            ->name('dashboard');
    });
