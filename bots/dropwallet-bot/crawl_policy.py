"""DropWallet crawl / API politeness policy.

Same politeness model as GrantDeck (long per-host gaps, tiny batches, a
universal <=10 req/s ceiling) with DROPWALLET_ environment prefixes.

Hard rules:
1. Never hammer official sites - long per-host gaps, tiny batches.
2. Apply a universal ceiling of <=10 requests/second on ALL hosts
   (our defaults are far slower: >=60s same-host + global spacing).
3. On collection failure: retry at most 6 times / UTC day, >=1 hour apart.
4. Unsplash API: hard cap of 40 live calls / rolling hour (shared hub budget).
5. Never touch tables owned by other apps (events, grants, ...).
"""

from __future__ import annotations

import os
from datetime import datetime, timedelta, timezone

# Identity used for shared hub rows (crawl_logs.target_app, app_scope, ...).
TARGET_APP = "dropwallet"

# --- Official site rate ceilings ---------------------------------------------
MAX_REQUESTS_PER_SEC = float(os.environ.get("DROPWALLET_MAX_REQ_PER_SEC", "10"))
MIN_ANY_REQUEST_INTERVAL_SEC = max(1.0 / max(MAX_REQUESTS_PER_SEC, 0.1), 0.1)

# Same-host gap (orders of magnitude under 10/sec).
HOST_BASE_DELAY_SEC = float(os.environ.get("DROPWALLET_HOST_DELAY_SEC", "60"))
HOST_JITTER_SEC = float(os.environ.get("DROPWALLET_HOST_JITTER_SEC", "90"))

# Absolute floor: never faster than the 10/sec ceiling, even if env sets a
# tiny HOST delay by mistake.
EFFECTIVE_HOST_DELAY_SEC = max(HOST_BASE_DELAY_SEC, MIN_ANY_REQUEST_INTERVAL_SEC)

# Spacing between ANY outbound request (all hosts).
GLOBAL_INTERVAL_SEC = float(
    os.environ.get("DROPWALLET_GLOBAL_INTERVAL_SEC", str(EFFECTIVE_HOST_DELAY_SEC))
)
EFFECTIVE_GLOBAL_INTERVAL_SEC = max(
    GLOBAL_INTERVAL_SEC,
    EFFECTIVE_HOST_DELAY_SEC,
    MIN_ANY_REQUEST_INTERVAL_SEC,
)

# Stock poller gap between drop URL checks (also >= host / global pace).
STOCK_GAP_SEC = float(os.environ.get("DROPWALLET_STOCK_GAP_SEC", "60"))
EFFECTIVE_STOCK_GAP_SEC = max(STOCK_GAP_SEC, EFFECTIVE_GLOBAL_INTERVAL_SEC)

# robots.txt cache TTL - avoid re-hitting /robots.txt on every page.
ROBOTS_CACHE_TTL_SEC = float(os.environ.get("DROPWALLET_ROBOTS_CACHE_TTL_SEC", "3600"))

# Tiny batches - work is spread across the day on purpose.
MAX_SOURCES_PER_RUN = int(os.environ.get("DROPWALLET_CRAWL_MAX_SOURCES", "2"))
MAX_LINKS_PER_SOURCE = int(os.environ.get("DROPWALLET_CRAWL_MAX_LINKS", "6"))
MAX_NEW_DROPS_PER_SOURCE = int(os.environ.get("DROPWALLET_CRAWL_MAX_NEW_DROPS", "4"))
MAX_STOCK_DROPS_PER_RUN = int(os.environ.get("DROPWALLET_STOCK_MAX_DROPS", "10"))

# Success cadence (hours). Drops are "hot", so shorter than GrantDeck, but the
# floor still matches the 2-hour cron so we never double-fetch within a run.
DEFAULT_SUCCESS_INTERVAL_HOURS = int(
    os.environ.get("DROPWALLET_SUCCESS_INTERVAL_HOURS", "6")
)
MIN_SUCCESS_INTERVAL_HOURS = int(
    os.environ.get("DROPWALLET_MIN_SUCCESS_INTERVAL_HOURS", "2")
)

# --- Failure retry (<=6 / day, >=1h apart) ------------------------------------
MAX_FAIL_RETRIES_PER_DAY = int(os.environ.get("DROPWALLET_MAX_FAIL_RETRIES_DAY", "6"))
MIN_FAIL_RETRY_HOURS = float(os.environ.get("DROPWALLET_MIN_FAIL_RETRY_HOURS", "1"))

# --- Unsplash API (hard <=40 / rolling hour) ----------------------------------
UNSPLASH_HARD_CAP_CEILING = 40
UNSPLASH_HOURLY_HARD_CAP = min(
    int(os.environ.get("UNSPLASH_HOURLY_HARD_CAP", str(UNSPLASH_HARD_CAP_CEILING))),
    UNSPLASH_HARD_CAP_CEILING,
)
UNSPLASH_REMAINING_ABORT = int(os.environ.get("UNSPLASH_REMAINING_ABORT", "5"))
UNSPLASH_HARVEST_PER_RUN = int(os.environ.get("UNSPLASH_HARVEST_PER_RUN", "6"))
UNSPLASH_INTER_REQUEST_SEC = float(os.environ.get("UNSPLASH_INTER_REQUEST_SEC", "8"))


def utc_now() -> datetime:
    return datetime.now(timezone.utc)


def start_of_utc_day(moment: datetime | None = None) -> datetime:
    m = moment or utc_now()
    return datetime(m.year, m.month, m.day, tzinfo=timezone.utc)


def next_utc_midnight(moment: datetime | None = None) -> datetime:
    return start_of_utc_day(moment) + timedelta(days=1)


def reset_fail_window_if_needed(
    fail_window_start: str | None,
    fail_count_day: int | None,
    *,
    now: datetime | None = None,
) -> tuple[datetime, int]:
    """Return (window_start, count) reset when the UTC day rolls."""
    moment = now or utc_now()
    day_start = start_of_utc_day(moment)
    if not fail_window_start:
        return day_start, 0
    try:
        window = datetime.fromisoformat(fail_window_start.replace("Z", "+00:00"))
    except ValueError:
        return day_start, 0
    if window < day_start:
        return day_start, 0
    return window, int(fail_count_day or 0)


def schedule_after_failure(
    fail_window_start: str | None,
    fail_count_day: int | None,
    *,
    now: datetime | None = None,
) -> tuple[datetime, datetime, int, bool]:
    """Compute next_crawl_at after a failed fetch.

    Returns:
      next_crawl_at, new_fail_window_start, new_fail_count, allowed
      If allowed is False, the daily budget is exhausted (scheduled for the
      next UTC day).
    """
    moment = now or utc_now()
    window, count = reset_fail_window_if_needed(
        fail_window_start, fail_count_day, now=moment
    )
    next_count = count + 1
    if next_count > MAX_FAIL_RETRIES_PER_DAY:
        nxt = next_utc_midnight(moment) + timedelta(minutes=15)
        return nxt, window, count, False

    delay_h = max(MIN_FAIL_RETRY_HOURS, 1.0)
    nxt = moment + timedelta(hours=delay_h)
    return nxt, window, next_count, True


def schedule_after_success(
    interval_hours: int | None,
    *,
    now: datetime | None = None,
) -> datetime:
    moment = now or utc_now()
    hours = max(
        int(interval_hours or DEFAULT_SUCCESS_INTERVAL_HOURS),
        MIN_SUCCESS_INTERVAL_HOURS,
    )
    return moment + timedelta(hours=hours)


def policy_summary() -> str:
    return (
        f"ceiling<={MAX_REQUESTS_PER_SEC:g}/s "
        f"(floor {MIN_ANY_REQUEST_INTERVAL_SEC:.2f}s), "
        f"any-host>={EFFECTIVE_GLOBAL_INTERVAL_SEC:g}s, "
        f"same-host>={EFFECTIVE_HOST_DELAY_SEC:g}s+jitter<={HOST_JITTER_SEC:g}s, "
        f"batch<={MAX_SOURCES_PER_RUN} sources / <={MAX_LINKS_PER_SOURCE} links / "
        f"<={MAX_NEW_DROPS_PER_SOURCE} new drops, "
        f"fail<={MAX_FAIL_RETRIES_PER_DAY}/day"
    )
