<?php

use App\Http\Controllers\Public\AdmissionController;
use App\Http\Controllers\Public\ArticleController;
use App\Http\Controllers\Public\ContactController;
use App\Http\Controllers\Public\HomeController;
use App\Http\Controllers\Public\ProgramController;
use Illuminate\Support\Facades\Route;

Route::get('/', [HomeController::class, 'index'])->name('public.home');
Route::get('/tentang', [HomeController::class, 'about'])->name('public.about');

Route::get('/program-studi', [ProgramController::class, 'index'])->name('public.programs.index');
Route::get('/program-studi/{slug}', [ProgramController::class, 'show'])->name('public.programs.show');

Route::get('/pmb', AdmissionController::class)->name('public.admission');

Route::get('/artikel', [ArticleController::class, 'index'])->name('public.articles.index');
Route::get('/artikel/{slug}', [ArticleController::class, 'show'])->name('public.articles.show');

Route::get('/kontak', [ContactController::class, 'index'])->name('public.contact');
Route::post('/kontak', [ContactController::class, 'store'])
    ->middleware('throttle:5,10')
    ->name('public.contact.store');
