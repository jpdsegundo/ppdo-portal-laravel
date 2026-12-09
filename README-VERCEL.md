# Test deployment on Vercel

This runs Phase 1 on Vercel for **testing and review**. The live site should still go on Hostinger (see `README-HOSTINGER.md`).

How it works:
- **The app:** Laravel runs as one serverless function on the community `vercel-php` runtime (PHP 8.4) in Vercel's **Singapore** region.
- **Static files:** the React build, images, fonts and CSS are served directly by Vercel.
- **The database:** Vercel has no MySQL, so the data lives in a free **TiDB Cloud Starter** database, which is MySQL-compatible and also in Singapore.
- **Each deploy:** migrations and starting content are applied automatically. This is safe to repeat.

The project is already prepared for this:
- `vercel.json`, `api/index.php` and `bootstrap/vercel.php` send every write to `/tmp`.
- Sessions and cache are kept in the database.
- Logs go to the Vercel dashboard.

---

## Preview mode (no database yet)

If no database settings are present, each build creates a SQLite copy of the seeded content, and the site runs from it. That is enough to review the design and click through everything, including staff sign-in. Messages sent through the contact form are kept only until that function instance is recycled. Add a real database (below) when you want data to stay. The next deploy switches over automatically.

## 1. Create the database (about 5 minutes)

1. Sign up at **tidbcloud.com** and create a **Starter** instance. Choose **AWS / Singapore (ap-southeast-1)**.
2. Open the instance, click **Connect**, and choose **General** under *Connect With*. Click **Generate password** and copy these:
   - **Host**, such as `gateway01.ap-southeast-1.prod.aws.tidbcloud.com`
   - **Port**: `4000`
   - **User**, such as `3AbCdEf.root`
   - **Password**
3. Open the **SQL Editor** and run `CREATE DATABASE ppdo;`

## 2. Put the code on Vercel

Choose one of these.

**A. Through GitHub (no tools needed on your computer)**
1. Create a new **private** repository on GitHub and upload this folder. GitHub Desktop works: *File → Add local repository*, then *Publish*.
2. In Vercel, click **Add New… → Project**, import the repository, and leave *Framework Preset* as **Other**.

**B. With the Vercel command line (needs Node.js)**
```bash
cd ppdo
npx vercel@latest          # answer the prompts and accept the defaults
```

## 3. Add the settings (Vercel → Project → Settings → Environment Variables)

| Name | Value |
|---|---|
| `APP_KEY` | A value starting with `base64:` (Claude provided one, or run `php artisan key:generate --show`) |
| `APP_URL` | Your Vercel address, such as `https://ppdo-portal.vercel.app` |
| `DB_HOST` | TiDB host (or skip all `DB_*` and connect a Neon Postgres store from Vercel → Storage; its `POSTGRES_URL` is picked up automatically) |
| `DB_PORT` | `4000` |
| `DB_DATABASE` | `ppdo` |
| `DB_USERNAME` | TiDB user (with the prefix, such as `3AbCdEf.root`) |
| `DB_PASSWORD` | TiDB password |
| `ADMIN_EMAIL` | Your email for the first staff account |
| `ADMIN_PASSWORD` | At least 12 characters |

Optional: to send real emails from the contact form, add `MAIL_MAILER=smtp` and `MAIL_HOST`, `MAIL_PORT`, `MAIL_SCHEME`, `MAIL_USERNAME`, `MAIL_PASSWORD`, `MAIL_FROM_ADDRESS`. Without them, the emails are written to the Vercel logs instead.

Apply the settings to **Production** and **Preview**, then go to **Deployments → ⋯ → Redeploy**. The build log should show the migrations running and `Created administrator …`.

## 4. Test

- Open the site and check the hero, map, gallery, counters, library tabs and search (Ctrl+K).
- Send a message through **Contact us**. You should get a reference number. With no mail settings, the two emails appear under **Vercel → Logs**.
- Sign in at `/login`, then turn on two-factor authentication under **Settings → Security**.
- After you sign in, delete `ADMIN_PASSWORD` from the Vercel settings.

## Differences from Hostinger

| | Vercel test | Hostinger |
|---|---|---|
| First page view after an idle period | About 1 to 2 seconds (cold start) | Fast |
| Daily data-retention purge | Not scheduled | Runs from cron |
| Uploaded files (Phase 2 publications) | Not kept, because the disk is temporary | Kept in `storage/` |
| Database | TiDB Cloud (MySQL-compatible) | Hostinger MySQL |

## If something goes wrong

| What you see | What to check |
|---|---|
| Build fails at `migrate` | The `DB_*` values are wrong, or the `ppdo` database was not created |
| 500 error with "No application encryption key" | `APP_KEY` is missing, or it lacks the `base64:` prefix |
| 419 "Page expired" when signing in or sending a message | Sessions are kept in the database: check that the build log shows the migrations ran, then reload the page |
| Anything else | Vercel → Project → **Logs** shows the Laravel error |

A build error that mentions a stale cache can usually be fixed by adding `VERCEL_FORCE_NO_BUILD_CACHE=1` and redeploying.
