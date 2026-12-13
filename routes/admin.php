<?php

use Illuminate\Support\Facades\Route;
use Inertia\Inertia;

Route::prefix('admin')
    ->name('admin.')
    ->middleware(['auth', 'active', 'password.changed', 'no_cache', 'role:Admin'])
    ->group(function () {
        Route::get('/dashboard', fn () => Inertia::render('Dashboard', ['roleLabel' => 'Admin Universitas']))
            ->name('dashboard');
    });
