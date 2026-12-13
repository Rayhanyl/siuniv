<?php

use App\Http\Controllers\DashboardRedirectController;
use App\Http\Controllers\ProfileController;
use Illuminate\Support\Facades\Route;

require __DIR__.'/public.php';
require __DIR__.'/auth.php';
require __DIR__.'/webhook.php';

Route::middleware(['auth', 'verified', 'active', 'password.changed', 'no_cache'])->group(function () {
    Route::get('/dashboard', DashboardRedirectController::class)->name('dashboard');
});

Route::middleware(['auth', 'active', 'password.changed', 'no_cache'])->group(function () {
    Route::get('/profile', [ProfileController::class, 'edit'])->name('profile.edit');
    Route::patch('/profile', [ProfileController::class, 'update'])->name('profile.update');
});

require __DIR__.'/admin.php';
require __DIR__.'/operator.php';
require __DIR__.'/teacher.php';
require __DIR__.'/student.php';
