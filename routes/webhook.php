<?php

use Illuminate\Support\Facades\Route;

Route::post('/webhooks/midtrans', function () {
    return response()->json([
        'message' => 'Webhook endpoint siap untuk implementasi Sprint 2.',
    ], 200);
})->name('webhooks.midtrans');
