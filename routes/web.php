<?php

use App\Http\Controllers\HomeController;
use App\Http\Controllers\InquiryController;
use App\Http\Controllers\ResourceDownloadController;
use Illuminate\Support\Facades\Route;

// Public website
Route::get('/', HomeController::class)->name('home');
Route::post('/inquiries', [InquiryController::class, 'store'])
    ->middleware('throttle:inquiries')
    ->name('inquiries.store');
Route::get('/resources/{resource}/download', ResourceDownloadController::class)
    ->name('resources.download');

// Staff area (admin panel is Phase 2)
Route::middleware(['auth', 'verified'])->group(function () {
    Route::inertia('dashboard', 'dashboard')->name('dashboard');
});

require __DIR__.'/settings.php';
