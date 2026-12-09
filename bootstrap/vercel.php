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

foreach ($defaults as $key => $value) {
    if (getenv($key) === false && ! isset($_ENV[$key]) && ! isset($_SERVER[$key])) {
        putenv("{$key}={$value}");
        $_ENV[$key] = $value;
        $_SERVER[$key] = $value;
    }
}
