"""Gentle ETag / keyword poller for DropWallet stock status.

Selects live drops with a source_url, re-fetches them via PoliteFetcher using
the drop row's own etag (If-None-Match), and flips stock_status to 'sold_out'
when sold-out wording is detected. Only public.drops and crawl_logs
(target_app = 'dropwallet') are written.
"""

from __future__ import annotations

import re
import time

from supabase import create_client

from crawl_policy import (
    EFFECTIVE_STOCK_GAP_SEC,
    MAX_STOCK_DROPS_PER_RUN,
    TARGET_APP,
    policy_summary,
    utc_now,
)
from polite_fetch import PoliteFetcher
from supabase_env import missing_supabase_message, supabase_credentials

# Sold-out wording on Japanese retail / pop-up pages.
SOLD_OUT_KEYWORDS = (
    "完売",
    "売り切れ",
    "売切れ",
    "在庫切れ",
    "予約終了",
    "整理券配布終了",
)

SCRIPT_STYLE_RE = re.compile(
    r"<(script|style|noscript)\b[^>]*>.*?</\1>|<!--.*?-->",
    re.IGNORECASE | re.DOTALL,
)


def detect_sold_out(body: str) -> list[str]:
    """Return matched sold-out keywords (scripts/styles/comments ignored)."""
    visible = SCRIPT_STYLE_RE.sub(" ", body or "")
    return [word for word in SOLD_OUT_KEYWORDS if word in visible]


def log_crawl(
    sb,
    *,
    status: str,
    started_at: str,
    fetched: int,
    merged: int,
    duration_ms: int,
    note: str | None = None,
) -> None:
    try:
        sb.table("crawl_logs").insert(
            {
                "target_app": TARGET_APP,
                "status": status,
                "started_at": started_at,
                "finished_at": utc_now().isoformat(),
                "fetched_count": fetched,
                "inserted_count": 0,
                "merged_count": merged,
                "duration_ms": duration_ms,
                "error_message": note[:400] if note else None,
            }
        ).execute()
    except Exception as exc:  # noqa: BLE001 - logging must not crash the Action
        print(f"[stock_poller] warn: crawl_logs insert failed ({exc})")


def main() -> int:
    creds = supabase_credentials()
    if not creds:
        print(missing_supabase_message("stock_poller"))
        return 0

    url, key = creds
    sb = create_client(url, key)

    drops = (
        sb.table("drops")
        .select("id,source_url,stock_status,etag,metadata")
        .in_("stock_status", ["live", "low_stock"])
        .not_.is_("source_url", "null")
        .order("last_checked_at", desc=False, nullsfirst=True)
        .limit(MAX_STOCK_DROPS_PER_RUN)
        .execute()
        .data
        or []
    )
    if not drops:
        print("[stock_poller] no live drops to check")
        return 0

    started = time.time()
    started_iso = utc_now().isoformat()
    print(f"[stock_poller] {policy_summary()}")
    fetcher = PoliteFetcher(global_min_interval=EFFECTIVE_STOCK_GAP_SEC)

    checked = 0
    changed = 0
    errors: list[str] = []

    for drop in drops:
        target = (drop.get("source_url") or "").strip()
        if not target:
            continue
        try:
            result = fetcher.fetch(target, etag=drop.get("etag"))
            now_iso = utc_now().isoformat()

            if result.reason == "robots_disallow":
                # Policy block: remember the check so we rotate to other drops.
                sb.table("drops").update({"last_checked_at": now_iso}).eq(
                    "id", drop["id"]
                ).execute()
                errors.append(f"{drop['id']}:robots_disallow")
                continue

            if result.failed or result.skipped or result.status == 0:
                errors.append(f"{drop['id']}:{result.reason or 'fetch_failed'}")
                continue

            checked += 1

            if result.not_modified:
                sb.table("drops").update({"last_checked_at": now_iso}).eq(
                    "id", drop["id"]
                ).execute()
                continue

            patch: dict = {"last_checked_at": now_iso}
            if result.etag:
                patch["etag"] = result.etag

            hits = detect_sold_out(result.body) if result.status == 200 else []
            if hits and drop.get("stock_status") != "sold_out":
                patch["stock_status"] = "sold_out"
                patch["updated_at"] = now_iso
                patch["metadata"] = {
                    **(drop.get("metadata") or {}),
                    "stock_detected_keywords": hits,
                    "stock_detected_at": now_iso,
                    "stock_detected_by": "stock_poller",
                }
                changed += 1

            sb.table("drops").update(patch).eq("id", drop["id"]).execute()
        except Exception as exc:  # noqa: BLE001 - one bad drop must not abort the run
            errors.append(f"{drop.get('id')}:{str(exc)[:80]}")
            print(f"[stock_poller] error on {drop.get('id')}: {exc}")

    log_crawl(
        sb,
        status="SUCCESS" if checked and not errors else "PARTIAL",
        started_at=started_iso,
        fetched=checked,
        merged=changed,
        duration_ms=int((time.time() - started) * 1000),
        note="; ".join(errors) if errors else None,
    )
    print(f"[stock_poller] checked={checked} sold_out={changed} errors={len(errors)}")
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # noqa: BLE001 - never crash the scheduled Action
        print(f"[stock_poller] fatal: {exc}")
        raise SystemExit(0) from exc
