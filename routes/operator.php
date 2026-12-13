<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('operator')
    ->name('operator.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Operator'])
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Dashboard', ['roleLabel' => 'Operator Fakultas / Prodi']))
            ->name('dashboard');
    });
