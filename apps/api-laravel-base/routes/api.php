<?php

use App\Http\Controllers\AttendanceController;
use App\Http\Controllers\DashboardController;
use App\Http\Controllers\AuthController;
use App\Http\Controllers\IncidentController;
use App\Http\Controllers\JournalController;
use App\Http\Controllers\MaterialController;
use App\Http\Controllers\MilestoneController;
use App\Http\Controllers\PhotoController;
use App\Http\Controllers\ReportController;
use Illuminate\Support\Facades\Route;

// ─── Auth (public) ────────────────────────────────────────────────────────────
Route::post('/login', [AuthController::class, 'login']);

// ─── Authentifié ─────────────────────────────────────────────────────────────
Route::middleware(['auth:sanctum', 'tenant'])->group(function () {

    Route::post('/logout', [AuthController::class, 'logout']);
    Route::get('/me', [AuthController::class, 'me']);

    // Dashboard direction
    Route::get('/dashboard', [DashboardController::class, 'summary']);

    // Journal du jour
    Route::get('/chantiers/{chantier}/journals/today', [JournalController::class, 'today']);
    Route::post('/chantiers/{chantier}/journals/open', [JournalController::class, 'open']);

    // Journal (lecture + clôture)
    Route::get('/journals/{journal}', [JournalController::class, 'show']);
    Route::post('/journals/{journal}/close', [JournalController::class, 'close']);

    // Attendance
    Route::get('/journals/{journal}/attendance', [AttendanceController::class, 'index']);
    Route::post('/journals/{journal}/attendance', [AttendanceController::class, 'store']);

    // Photos
    Route::get('/journals/{journal}/photos', [PhotoController::class, 'index']);
    Route::post('/journals/{journal}/photos', [PhotoController::class, 'store']);

    // Incidents
    Route::get('/journals/{journal}/incidents', [IncidentController::class, 'index']);
    Route::post('/journals/{journal}/incidents', [IncidentController::class, 'store']);
    Route::patch('/incidents/{incident}', [IncidentController::class, 'update']);

    // Matériaux
    Route::get('/journals/{journal}/materials', [MaterialController::class, 'index']);
    Route::post('/journals/{journal}/materials', [MaterialController::class, 'store']);

    // Milestones
    Route::post('/journals/{journal}/milestones', [MilestoneController::class, 'store']);

    // Timeline
    Route::get('/journals/{journal}/timeline', [JournalController::class, 'timeline']);

    // Rapport (JSON + PDF download)
    Route::get('/journals/{journal}/report', [ReportController::class, 'show']);
    Route::get('/journals/{journal}/report/pdf', [ReportController::class, 'download']);
});
