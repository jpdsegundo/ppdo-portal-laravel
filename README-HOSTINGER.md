# PPDO Northern Samar portal: deploying to Hostinger (Business plan)

Laravel 13 + Inertia + React 19 (TypeScript) + MySQL.
Phase 1 delivers the public site, the contact form, publication downloads, staff sign-in (with two-factor and passkeys) and data-retention housekeeping. The React admin panel comes in Phase 2.

The React front end is **already built** (`public/build/`), so the server does not need Node.js. You only need Node if you change files in `resources/js/`.

---

## 1. Before you start (hPanel)

| Where in hPanel | What to do |
|---|---|
| Websites → Dashboard → **PHP Configuration** | Choose **PHP 8.3** or newer. Make sure these extensions are on: `pdo_mysql`, `mbstring`, `openssl`, `tokenizer`, `xml`, `ctype`, `fileinfo`, `bcmath`, `intl`. |
| Databases → **MySQL Databases** | Create a database and a user. Write down the database name, user name and password (they start with `u123456789_`). |
| Advanced → **SSH Access** | Turn SSH on and note the host, port (usually 65002) and user name. |
| Emails | Create a mailbox such as `noreply@yourdomain`. The site sends contact-form notices from it. |
| Security → **SSL** | Install the free SSL certificate. The site forces HTTPS in production. |

## 2. Upload the project

Upload the project folder so that it sits **next to** `public_html`, not inside it:

```
/home/u123456789/domains/yourdomain/
├── ppdo/            ← this project (app/, config/, public/, vendor/ …)
└── public_html/     ← what the web server shows
```

You can use hPanel → File Manager (upload the zip, then Extract) or `scp` over SSH.

## 3. Point the website at `ppdo/public`

Pick **one** option.

**A. Symlink (recommended).** Over SSH:

```bash
cd ~/domains/yourdomain
mv public_html public_html_old
ln -s ppdo/public public_html
```

**B. Cannot replace public_html?** Upload the whole project *into* `public_html/`, then copy `deploy/public_html.htaccess` to `public_html/.htaccess`. It sends every request into `public/`, so `.env`, `storage/` and `vendor/` can never be downloaded.

## 4. Install and configure (SSH)

```bash
cd ~/domains/yourdomain/ppdo

composer install --no-dev --optimize-autoloader

cp .env.example .env
nano .env        # fill in APP_URL, DB_*, MAIL_*, ADMIN_EMAIL, ADMIN_PASSWORD

php artisan key:generate
php artisan migrate --seed --force   # creates the tables, the starting content and the first admin

php artisan config:cache
php artisan route:cache
php artisan view:cache

chmod -R 775 storage bootstrap/cache
```

After the first sign-in at `/login`, remove `ADMIN_EMAIL` and `ADMIN_PASSWORD` from `.env` and run `php artisan config:cache` again.

> **Important:** keep `APP_DEBUG=false` and `APP_ENV=production` on the live site. Production mode turns on the strict security headers (Content-Security-Policy and HSTS).

## 5. Cron job (hPanel → Advanced → Cron Jobs)

Add one job that runs **every minute**:

```
/usr/bin/php /home/u123456789/domains/yourdomain/ppdo/artisan schedule:run >> /dev/null 2>&1
```

This runs two things:

- `ppdo:purge` every day at 2:00 AM (Manila time). It deletes resolved inquiries older than `INQUIRY_RETENTION_DAYS` (default 365) and audit entries older than 3 years.
- A short queue worker for any background jobs. Shared hosting has no always-on worker.

## 6. Check that it works

1. Open the site. The hero, map, gallery and counters should animate, and nothing should show as unstyled.
2. Send a test message through **Contact us**. You should see a reference number like `PPDO-20261210-AB12CD`, the office mailbox should receive a notice, and the sender should receive a receipt.
3. Sign in at `/login` with the admin account, then turn on two-factor authentication under **Settings → Security**.

If a page shows "500 Server Error", look at `storage/logs/laravel-YYYY-MM-DD.log`.

---

## Updating the site later

```bash
cd ~/domains/yourdomain/ppdo
php artisan down
# upload the changed files (keep your .env and storage/)
composer install --no-dev --optimize-autoloader
php artisan migrate --force
php artisan optimize:clear && php artisan config:cache && php artisan route:cache && php artisan view:cache
php artisan up
```

If you changed anything in `resources/js/`, rebuild on your own computer first (`npm install && npm run build`) and upload the new `public/build/` folder.

## Backups

- hPanel → Files → **Backups** keeps daily copies of files and databases. Download one after every major content update.
- Uploaded publications live in `storage/app/private/`. Back up that folder together with the database.

## Working on it locally

```bash
composer install && npm install
cp .env.example .env      # set APP_ENV=local, APP_DEBUG=true, MAIL_MAILER=log and a local MySQL
php artisan key:generate && php artisan migrate --seed
composer run dev          # Laravel + Vite with hot reload at http://localhost:8000
php artisan test          # 56 automated tests
```

## What is where

| Path | Contents |
|---|---|
| `resources/js/pages/home.tsx` | The public landing page, made from the components in `resources/js/components/site/` |
| `resources/js/data/province.ts` | Map shapes for the 24 municipalities, town notes and photo credits |
| `public/css/site.css`, `public/fonts/`, `public/img/` | Site styles, self-hosted fonts and photos (no third-party requests) |
| `app/Http/Controllers/` | Home page, contact form (`InquiryController`) and downloads |
| `database/migrations/`, `database/seeders/` | Tables and starting content |
| `app/Http/Middleware/SecurityHeaders.php` | Security headers and Content-Security-Policy |
| `routes/console.php` | Retention purge and scheduler |

## Security notes

- The contact form has server-side validation, a hidden honeypot field, a limit of 5 messages per hour per network, and required Data Privacy Act consent. Visitor IP addresses are stored only as a keyed hash.
- Publication files are kept outside the web folder and served only through `/resources/{id}/download`.
- Public self-registration is off. Administrators create staff accounts (Phase 2 admin panel).
- Staff sign-in includes rate limiting, two-factor authentication and passkeys.
