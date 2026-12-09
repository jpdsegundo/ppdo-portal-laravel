<?php

namespace Database\Seeders;

use App\Models\User;
use Illuminate\Database\Seeder;

class DatabaseSeeder extends Seeder
{
    /**
     * `php artisan migrate --seed` loads the website content and, on a fresh
     * install, the first administrator from ADMIN_EMAIL / ADMIN_PASSWORD in .env.
     */
    public function run(): void
    {
        $this->call(SiteContentSeeder::class);

        $email = (string) env('ADMIN_EMAIL', '');
        $password = (string) env('ADMIN_PASSWORD', '');
        if (User::query()->doesntExist() && $email !== '' && strlen($password) >= 12) {
            User::query()->forceCreate([
                'name' => (string) env('ADMIN_NAME', 'PPDO Administrator'),
                'email' => $email,
                'password' => $password,          // hashed by the model cast
                'role' => 'admin',
                'active' => true,
                'email_verified_at' => now(),
            ]);
            $this->command?->info("Created administrator {$email}. Now remove ADMIN_PASSWORD from the environment settings (.env or the Vercel project).");
        }
    }
}
