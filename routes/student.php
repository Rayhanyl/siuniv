<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('student')
    ->name('student.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Student'])
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Dashboard', ['roleLabel' => 'Mahasiswa']))
            ->name('dashboard');
    });
