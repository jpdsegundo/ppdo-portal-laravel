<?php

/*
|--------------------------------------------------------------------------
| Vercel environment defaults
|--------------------------------------------------------------------------
| Vercel functions can only write to /tmp, have no .env file and no shared
| disk. Before Laravel boots, point every write location at /tmp and choose
| drivers that keep state in the database. Values set in the Vercel project
| settings always win over these defaults.
*/

$tmp = '/tmp/laravel';

foreach (['framework/cache/data', 'framework/views', 'framework/sessions', 'logs', 'app/private', 'app/public'] as $dir) {
    if (! is_dir("{$tmp}/storage/{$dir}")) {
        @mkdir("{$tmp}/storage/{$dir}", 0755, true);
    }
}

$defaults = [
    'LARAVEL_STORAGE_PATH' => "{$tmp}/storage",
    'APP_CONFIG_CACHE' => "{$tmp}/config.php",
    'APP_EVENTS_CACHE' => "{$tmp}/events.php",
    'APP_PACKAGES_CACHE' => "{$tmp}/packages.php",
    'APP_ROUTES_CACHE' => "{$tmp}/routes.php",
    'APP_SERVICES_CACHE' => "{$tmp}/services.php",
    'VIEW_COMPILED_PATH' => "{$tmp}/storage/framework/views",
    'APP_NAME' => 'PPDO Northern Samar',
    // Vercel's own production address, unless APP_URL is set (for example to a custom domain).
    'APP_URL' => ($host = getenv('VERCEL_PROJECT_PRODUCTION_URL')) ? "https://{$host}" : 'http://localhost',
    'APP_ENV' => 'production',
    'APP_DEBUG' => 'false',
    'LOG_CHANNEL' => 'stderr',
    'DB_CONNECTION' => 'mysql',
    'SESSION_DRIVER' => 'database',
    'SESSION_SECURE_COOKIE' => 'true',
    'CACHE_STORE' => 'database',
    'QUEUE_CONNECTION' => 'sync',
    'MAIL_MAILER' => 'log',
    // Cloud MySQL services (TiDB Cloud, PlanetScale, Aiven…) require TLS. This is the
    // system CA bundle on Vercel's Amazon Linux images. Set it to "" to turn TLS off.
    'MYSQL_ATTR_SSL_CA' => '/etc/pki/tls/certs/ca-bundle.crt',
];

/*
| Database: use DB_HOST / DB_URL when set (MySQL such as TiDB Cloud), or a Postgres URL from
| a Vercel Marketplace store (Neon, Supabase). With neither, run in preview mode on a
| SQLite copy of the seeded database made during the build: good for review, but
| changes live only in one function instance and vanish on the next deploy.
*/
$has = fn (string $k): bool => ($v = getenv($k)) !== false && $v !== '';
$previewDb = dirname(__DIR__).'/database/vercel-preview.sqlite';

if ($has('DB_HOST') || $has('DB_URL')) {
    define('PPDO_DB_MODE', 'external');
} elseif ($has('POSTGRES_URL') || $has('DATABASE_URL')) {
    define('PPDO_DB_MODE', 'external');
    $defaults['DB_CONNECTION'] = 'pgsql';
    $defaults['DB_URL'] = getenv('POSTGRES_URL') ?: getenv('DATABASE_URL');
} else {
    define('PPDO_DB_MODE', 'preview');
    $defaults['DB_CONNECTION'] = 'sqlite';
    $defaults['DB_DATABASE'] = PHP_SAPI === 'cli' ? $previewDb : "{$tmp}/database.sqlite";
    $defaults['SESSION_DRIVER'] = 'cookie';
    $defaults['CACHE_STORE'] = 'file';
    unset($defaults['MYSQL_ATTR_SSL_CA']);
    if (PHP_SAPI !== 'cli' && ! is_file("{$tmp}/database.sqlite") && is_file($previewDb)) {
        @copy($previewDb, "{$tmp}/database.sqlite");
    }
}

foreach ($defaults as $key => $value) {
    if (getenv($key) === false && ! isset($_ENV[$key]) && ! isset($_SERVER[$key])) {
        putenv("{$key}={$value}");
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;
    }
}
