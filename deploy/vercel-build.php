<?php

/*
| Runs during each Vercel build (composer script "vercel"): applies database
| migrations and fills in starting content. The seeders only add what is
| missing, so this is safe to run on every deploy. Skipped until the
| database settings have been added to the Vercel project.
*/

require __DIR__.'/../bootstrap/vercel.php';

if (getenv('DB_HOST') === false || getenv('DB_HOST') === '') {
    fwrite(STDOUT, "[ppdo] DB_HOST is not set in the Vercel project: skipping migrations.\n");
    exit(0);
}

$artisan = escapeshellarg(dirname(__DIR__).'/artisan');
passthru(PHP_BINARY." {$artisan} migrate --force --seed --no-interaction", $code);
exit($code);
