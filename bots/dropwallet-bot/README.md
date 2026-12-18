# DropWallet Bot

Polite crawler + stock poller for DropWallet Japan. It shares the Japan Quest Hub
Supabase project (`tkbgiirndrzozjyhszmg`) with Pick-N-Go Tokyo and GrantDeck Japan.

## Tables touched

| Table | Access |
| --- | --- |
| `crawl_sources` | read rows where `'dropwallet' = ANY(target_apps)` and `is_active`; update scheduling columns only (`next_crawl_at`, `last_success_at`, `fail_count_day`, `fail_window_start`, `host`) |
| `crawl_logs` | insert with `target_app = 'dropwallet'` |
| `drops` | upsert / update (ETag lives here, **not** on `crawl_sources`) |

Never touched: `events`, `saved_routes`, `grants`, `grant_revisions`, `user_grant_passports`.

`crawl_logs.status` only allows `SUCCESS | PARTIAL | FAILED`, so an HTTP 304 is logged as
`SUCCESS` with `error_message = 'skipped_304:<source_key>'`.

## Setup

```powershell
cd bots/dropwallet-bot
python -m venv .venv
.venv\Scripts\Activate.ps1
pip install -r requirements.txt
```

Env (from `.env`, repo-root `.env.local`, or GitHub Actions secrets):

- `SUPABASE_URL` or `NEXT_PUBLIC_SUPABASE_URL`
- `SUPABASE_SERVICE_ROLE_KEY`

Missing env makes every script exit `0` with a warning (safe for scheduled runs).

## Run

```powershell
python hot_crawler.py     # listing sources -> drops (conditional GET, 304 aware)
python stock_poller.py    # live drops -> sold_out detection
python ../../scripts/unsplash_staggered_harvester.py   # needs UNSPLASH_ACCESS_KEY
```

## Politeness (defaults, override via `DROPWALLET_*` env)

- UA `DropWalletBot/1.0`; `robots.txt` cached 1h; missing/unreachable robots fails **open**.
- >=60s same-host gap (+ up to 90s jitter) and >=60s between any two outbound requests;
  hard ceiling of 10 req/s.
- Tiny batches: 2 sources, 6 links, 4 new drops per source per run; 10 drops per stock poll.
- Failures retry <=6 times per UTC day, >=1h apart.
- Unsplash: hard cap 40 API calls per rolling hour.

## Schedule (GitHub Actions)

| Workflow | Cron (UTC) |
| --- | --- |
| `drop_hot_crawler.yml` | `0 */2 * * *` |
| `drop_stock_poller.yml` | `15 */2 * * *` |
| `unsplash_harvester.yml` | `30 */2 * * *` (30 min offset from GrantDeck) |
