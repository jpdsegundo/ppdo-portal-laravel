<?php

/*
| Runs during each Vercel build (composer script "vercel"): applies database
| migrations and fills in starting content. The seeders only add what is
| missing, so this is safe to run on every deploy. Without database
| settings it builds a seeded SQLite file for preview mode instead.
*/

require __DIR__.'/../bootstrap/vercel.php';

$artisan = escapeshellarg(dirname(__DIR__).'/artisan');

if (PPDO_DB_MODE === 'preview') {
    // No database configured: build a seeded SQLite file that ships with the function.
    $file = dirname(__DIR__).'/database/vercel-preview.sqlite';
    @unlink($file);
    touch($file);
    fwrite(STDOUT, "[ppdo] No database settings found: building the preview SQLite database.\n");
}

passthru(PHP_BINARY." {$artisan} migrate --force --seed --no-interaction", $code);
exit($code);
