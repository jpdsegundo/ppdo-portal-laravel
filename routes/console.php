<?php

use App\Models\AuditLog;
use App\Models\Inquiry;
use Illuminate\Support\Facades\Artisan;
use Illuminate\Support\Facades\Schedule;

/*
| Data Privacy Act housekeeping: delete resolved inquiries after the retention
| period (INQUIRY_RETENTION_DAYS, default 365) and audit entries after 3 years.
*/
Artisan::command('ppdo:purge', function () {
    $days = (int) config('app.inquiry_retention_days', 365);
    $inquiries = Inquiry::query()
        ->where('status', 'resolved')
        ->where('updated_at', '<', now()->subDays($days))
        ->delete();
    $logs = AuditLog::query()->where('created_at', '<', now()->subYears(3))->delete();
    $this->info("Removed {$inquiries} resolved inquiries older than {$days} days and {$logs} old audit entries.");
})->purpose('Apply the data retention policy');

Schedule::command('ppdo:purge')->dailyAt('02:00');

// Shared hosting has no always-on queue worker: process queued jobs (e.g. emails) every minute from cron.
Schedule::command('queue:work --stop-when-empty --max-time=50')->everyMinute()->withoutOverlapping();
