# Backend

Laravel application. Everything here is server-side: HTTP handling, business logic, persistence, background jobs, and integrations.

## Layout

| Path | Purpose |
|---|---|
| `app/Http/Controllers` | Request handlers, split by area: `Admin/`, `Api/V1/`, `Auth/`, `Client/` (incl. `Client/Crm/`, `Client/Reports/`), `Billing/` |
| `app/Models` | Eloquent models |
| `app/Services` | Business logic that doesn't belong on a controller or model |
| `app/Modules` | Self-contained feature modules |
| `app/Jobs`, `app/Listeners`, `app/Events` | Async work and the event system |
| `app/Mail`, `app/Notifications` | Outbound email / notifications |
| `app/Policies` | Authorization rules |
| `app/Console/Commands` | Artisan commands (billing sync, backups, cron jobs, etc.) |
| `routes/` | `web.php`, `api.php`, `admin.php`, `client.php`, `auth.php`, `webhooks.php`, `channels.php`, `console.php`, `reports.php` |
| `database/` | Migrations, factories, seeders |
| `config/` | Laravel configuration |
| `tests/` | PHPUnit tests |

## Conventions

- API controllers live under `app/Http/Controllers/Api/V1` and are versioned.
- Admin-only and client-facing controllers are kept in separate namespaces (`Admin/` vs `Client/`) rather than mixed together.
- Static analysis via PHPStan (`phpstan.neon`); run with `vendor/bin/phpstan analyse`.
- Tests: `php artisan test` or `vendor/bin/phpunit`.
