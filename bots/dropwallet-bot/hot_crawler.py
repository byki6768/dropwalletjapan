"""DropWallet hot crawler.

Loads active crawl_sources targeting DropWallet, fetches each listing through
PoliteFetcher (conditional GET), and upserts rows into public.drops.

Rules:
  - Only touches shared hub tables via DropWallet filters
    (crawl_sources.target_apps contains 'dropwallet',
     crawl_logs.target_app = 'dropwallet').
  - ETag lives on the drops row (NOT on crawl_sources).
  - Never reads or writes events / grants / other apps' tables.
  - 304 -> log a skipped_304 note and bump drops.last_checked_at.
  - robots.txt missing/unreachable fails open (see compliance.py).

crawl_logs.status is constrained to SUCCESS / PARTIAL / FAILED by the shared
hub schema, so a 304 is recorded as SUCCESS with error_message
'skipped_304:<source_key>'.
"""

from __future__ import annotations

import re
import time
from html import unescape
from urllib.parse import urljoin, urlparse

from supabase import Client, create_client

from crawl_policy import (
    MAX_FAIL_RETRIES_PER_DAY,
    MAX_LINKS_PER_SOURCE,
    MAX_NEW_DROPS_PER_SOURCE,
    MAX_SOURCES_PER_RUN,
    TARGET_APP,
    policy_summary,
    reset_fail_window_if_needed,
    schedule_after_failure,
    schedule_after_success,
    utc_now,
)
from deduplicator import nfkc, source_url_hash, title_key
from polite_fetch import FetchResult, PoliteFetcher
from supabase_env import missing_supabase_message, supabase_credentials

# Hints that an anchor/feed title describes a drop (Japanese site vocabulary).
DROP_HINTS = (
    "限定",
    "発売",
    "抽選",
    "先着",
    "予約",
    "整理券",
    "ポップアップ",
    "POP UP",
    "POPUP",
    "POP-UP",
    "コラボ",
    "先行",
    "新作",
    "販売",
    "開催",
    "ガチャ",
    "スニーカー",
    "ノベルティ",
)

LINK_RE = re.compile(
    r'<a[^>]+href=["\']([^"\']+)["\'][^>]*>(.*?)</a>',
    re.IGNORECASE | re.DOTALL,
)
TAG_RE = re.compile(r"<[^>]+>")
SCRIPT_STYLE_RE = re.compile(
    r"<(script|style|noscript)\b[^>]*>.*?</\1>", re.IGNORECASE | re.DOTALL
)
TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)
H1_RE = re.compile(r"<h1[^>]*>(.*?)</h1>", re.IGNORECASE | re.DOTALL)
META_RE = re.compile(r"<meta\b[^>]*>", re.IGNORECASE)
ATTR_RE = re.compile(r'([a-zA-Z:_-]+)\s*=\s*["\']([^"\']*)["\']')
RSS_ITEM_RE = re.compile(
    r"<(item|entry)\b[^>]*>(.*?)</\1>", re.IGNORECASE | re.DOTALL
)
RSS_TITLE_RE = re.compile(r"<title[^>]*>(.*?)</title>", re.IGNORECASE | re.DOTALL)
RSS_LINK_TEXT_RE = re.compile(r"<link[^>]*>([^<]+)</link>", re.IGNORECASE)
RSS_LINK_HREF_RE = re.compile(r'<link[^>]+href=["\']([^"\']+)["\']', re.IGNORECASE)
CDATA_RE = re.compile(r"<!\[CDATA\[(.*?)\]\]>", re.DOTALL)


def strip_html(value: str) -> str:
    text = TAG_RE.sub(" ", unescape(value or ""))
    return re.sub(r"\s+", " ", text).strip()


def _clean_text(value: str) -> str:
    value = CDATA_RE.sub(r"\1", value or "")
    return nfkc(strip_html(value))


def same_host(base: str, candidate: str) -> bool:
    return (urlparse(base).hostname or "").lower() == (
        urlparse(candidate).hostname or ""
    ).lower()


def is_feed(result: FetchResult, adapter_type: str | None) -> bool:
    if (adapter_type or "").lower() == "rss":
        return True
    ctype = (result.content_type or "").lower()
    if "rss" in ctype or "atom" in ctype:
        return True
    head = result.body[:600].lower()
    return "<rss" in head or "<feed" in head


def extract_page_title(html: str) -> str | None:
    """Best-effort page title: og:title -> <title> -> first <h1>."""
    for tag in META_RE.findall(html):
        attrs = {k.lower(): v for k, v in ATTR_RE.findall(tag)}
        if attrs.get("property", "").lower() == "og:title" and attrs.get("content"):
            title = _clean_text(attrs["content"])
            if title:
                return title
    match = TITLE_RE.search(html)
    if match:
        title = _clean_text(match.group(1))
        if title:
            return title
    match = H1_RE.search(html)
    if match:
        title = _clean_text(match.group(1))
        if title:
            return title
    return None


def extract_og_image(html: str) -> str | None:
    for tag in META_RE.findall(html):
        attrs = {k.lower(): v for k, v in ATTR_RE.findall(tag)}
        if attrs.get("property", "").lower() == "og:image" and attrs.get("content"):
            url = attrs["content"].strip()
            if url.startswith("https://"):
                return url
    return None


def extract_feed_items(feed_url: str, xml: str) -> list[tuple[str, str]]:
    """Regex-based RSS/Atom item extraction (no XML entity expansion)."""
    items: list[tuple[str, str]] = []
    seen: set[str] = set()
    for _, inner in RSS_ITEM_RE.findall(xml):
        title_match = RSS_TITLE_RE.search(inner)
        link_match = RSS_LINK_TEXT_RE.search(inner) or RSS_LINK_HREF_RE.search(inner)
        if not title_match or not link_match:
            continue
        title = _clean_text(title_match.group(1))
        link = urljoin(feed_url, CDATA_RE.sub(r"\1", link_match.group(1)).strip())
        if not title or not link.startswith(("http://", "https://")):
            continue
        key = source_url_hash(link)
        if key in seen:
            continue
        seen.add(key)
        items.append((link, title))
        if len(items) >= MAX_LINKS_PER_SOURCE:
            break
    return items


def extract_html_links(listing_url: str, html: str) -> list[tuple[str, str]]:
    found: list[tuple[str, str]] = []
    seen: set[str] = set()
    for href, inner in LINK_RE.findall(html):
        title = _clean_text(inner)
        if len(title) < 6 or len(title) > 140:
            continue
        upper = title.upper()
        if not any(hint.upper() in upper for hint in DROP_HINTS):
            continue
        absolute = urljoin(listing_url, href.strip())
        if not absolute.startswith(("http://", "https://")):
            continue
        if not same_host(listing_url, absolute):
            continue
        key = source_url_hash(absolute)
        if key in seen:
            continue
        seen.add(key)
        found.append((absolute, title))
        if len(found) >= MAX_LINKS_PER_SOURCE:
            break
    return found


def guess_category(title: str) -> str:
    if any(w in title for w in ("スニーカー", "シューズ", "Nike", "adidas", "NIKE")):
        return "sneakers"
    if any(
        w in title
        for w in ("ローソン", "セブン", "ファミリーマート", "ファミマ", "コンビニ")
    ):
        return "konbini"
    if any(w in title for w in ("コスメ", "ビューティ", "美容", "LOFT")):
        return "beauty"
    if any(
        w in title
        for w in ("コラボ", "キャラクター", "サンリオ", "ちいかわ", "ガチャ")
    ):
        return "character_collabs"
    if any(w in title for w in ("無料", "展覧会", "展示")):
        return "free_exhibitions"
    return "tokyo_popups"


def guess_entry_method(text: str) -> str:
    if "抽選" in text:
        return "raffle"
    if "整理券" in text:
        return "numbered_ticket"
    if "先着" in text:
        return "fcfs"
    if "予約" in text:
        return "booking"
    return "walk_in"


def log_crawl(
    sb: Client,
    *,
    status: str,
    started_at: str,
    fetched: int = 0,
    inserted: int = 0,
    merged: int = 0,
    duration_ms: int = 0,
    note: str | None = None,
    source_id: str | None = None,
) -> None:
    """Insert a crawl_logs row for DropWallet. Never raises."""
    row = {
        "target_app": TARGET_APP,
        "status": status,
        "started_at": started_at,
        "finished_at": utc_now().isoformat(),
        "fetched_count": fetched,
        "inserted_count": inserted,
        "merged_count": merged,
        "duration_ms": duration_ms,
        "error_message": note[:400] if note else None,
    }
    if source_id:
        row["source_id"] = source_id
    try:
        sb.table("crawl_logs").insert(row).execute()
    except Exception as exc:  # noqa: BLE001 - logging must not crash the Action
        print(f"[hot_crawler] warn: crawl_logs insert failed ({exc})")


def lookup_listing_etag(sb: Client, source: dict, listing_url: str) -> str | None:
    """ETag for the listing page, stored on drops (never on crawl_sources).

    1. A drop row whose own source_url is the listing page (single-page source).
    2. Otherwise metadata.listing_etag on drops that came from this listing.
    """
    own = (
        sb.table("drops")
        .select("etag")
        .eq("source_url_hash", source_url_hash(listing_url))
        .limit(1)
        .execute()
        .data
        or []
    )
    if own and own[0].get("etag"):
        return own[0]["etag"]

    children = (
        sb.table("drops")
        .select("metadata")
        .eq("source_id", source["id"])
        .eq("official_portal_url", listing_url)
        .order("last_checked_at", desc=True)
        .limit(1)
        .execute()
        .data
        or []
    )
    if children:
        meta = children[0].get("metadata") or {}
        etag = meta.get("listing_etag")
        if isinstance(etag, str) and etag:
            return etag
    return None


def bump_drops_checked(sb: Client, source: dict, listing_url: str, now_iso: str) -> int:
    """On 304: bump last_checked_at on drops matching this listing."""
    bumped = 0
    by_url = (
        sb.table("drops")
        .update({"last_checked_at": now_iso})
        .eq("source_id", source["id"])
        .eq("official_portal_url", listing_url)
        .execute()
        .data
        or []
    )
    bumped += len(by_url)
    own = (
        sb.table("drops")
        .update({"last_checked_at": now_iso})
        .eq("source_url_hash", source_url_hash(listing_url))
        .execute()
        .data
        or []
    )
    bumped += len(own)
    return bumped


def upsert_drop(
    sb: Client,
    *,
    source: dict,
    listing_url: str,
    page_url: str,
    title: str,
    row_etag: str | None,
    listing_etag: str | None,
    image_url: str | None,
    now_iso: str,
) -> str:
    """Insert a new drop or refresh an existing one. Returns 'inserted'/'merged'.

    Existing rows keep curated fields (translations, stock_status, venue, ...).
    """
    url_hash = source_url_hash(page_url)
    existing = (
        sb.table("drops")
        .select("id,metadata")
        .eq("source_url_hash", url_hash)
        .limit(1)
        .execute()
        .data
        or []
    )
    metadata_patch = {
        "ingest": "hot_crawler",
        "source_key": source["source_key"],
        "listing_url": listing_url,
    }
    if listing_etag:
        metadata_patch["listing_etag"] = listing_etag

    if existing:
        merged_meta = {**(existing[0].get("metadata") or {}), **metadata_patch}
        patch: dict = {
            "last_checked_at": now_iso,
            "metadata": merged_meta,
        }
        if row_etag:
            patch["etag"] = row_etag
        sb.table("drops").update(patch).eq("id", existing[0]["id"]).execute()
        return "merged"

    row = {
        "source_id": source["id"],
        "source_url": page_url,
        "source_url_hash": url_hash,
        "external_id": f"{source['source_key']}:{title_key(title)[:48]}",
        "title_ja": title[:180],
        "title_en": None,
        "title_ko": None,
        "summary_ja": f"{source['name']} official notice",
        "brand_ja": source.get("name"),
        "category_key": guess_category(title),
        "tokyo_area_code": source.get("tokyo_area_code"),
        "entry_method": guess_entry_method(title),
        # Crawled rows are published pages; stock_poller flips them to sold_out.
        "stock_status": "live",
        "official_image_url": image_url,
        "official_portal_url": listing_url,
        "last_checked_at": now_iso,
        "collected_at": now_iso,
        "updated_at": now_iso,
        "etag": row_etag,
        "metadata": metadata_patch,
    }
    sb.table("drops").insert(row).execute()
    return "inserted"


def load_due_sources(sb: Client, now_iso: str) -> list[dict]:
    return (
        sb.table("crawl_sources")
        .select("*")
        .contains("target_apps", [TARGET_APP])
        .eq("is_active", True)
        .or_(f"next_crawl_at.is.null,next_crawl_at.lte.{now_iso}")
        .order("priority", desc=False)
        .limit(MAX_SOURCES_PER_RUN)
        .execute()
        .data
        or []
    )


def process_source(
    sb: Client,
    fetcher: PoliteFetcher,
    source: dict,
    now,
) -> dict[str, int | str | None]:
    """Crawl one source. Returns counters + an optional error string."""
    started = time.time()
    now_iso = now.isoformat()
    listing_url = source["target_url"]
    interval_h = source.get("crawl_interval_hours")
    counters: dict[str, int | str | None] = {
        "fetched": 0,
        "inserted": 0,
        "merged": 0,
        "error": None,
    }

    # Respect today's failure budget (<=6 / UTC day).
    window, fail_count = reset_fail_window_if_needed(
        source.get("fail_window_start"), source.get("fail_count_day"), now=now
    )
    if fail_count >= MAX_FAIL_RETRIES_PER_DAY:
        nxt, window, fail_count, _ = schedule_after_failure(
            window.isoformat(), fail_count, now=now
        )
        sb.table("crawl_sources").update(
            {
                "next_crawl_at": nxt.isoformat(),
                "fail_window_start": window.isoformat(),
                "fail_count_day": fail_count,
                "updated_at": now_iso,
            }
        ).eq("id", source["id"]).execute()
        counters["error"] = f"{source['source_key']}:fail_budget_exhausted"
        print(f"[hot_crawler] skip {source['source_key']} - fail budget exhausted")
        return counters

    etag = lookup_listing_etag(sb, source, listing_url)
    result = fetcher.fetch(listing_url, etag=etag)
    counters["fetched"] = 1

    # robots disallow is policy, not a transient failure: defer gently and do
    # NOT burn the failure budget.
    if result.reason == "robots_disallow":
        nxt = schedule_after_success(interval_h, now=now)
        sb.table("crawl_sources").update(
            {"next_crawl_at": nxt.isoformat(), "updated_at": now_iso}
        ).eq("id", source["id"]).execute()
        counters["error"] = f"{source['source_key']}:robots_disallow"
        print(f"[hot_crawler] robots disallow {source['source_key']} - deferred")
        return counters

    if result.not_modified:
        bumped = bump_drops_checked(sb, source, listing_url, now_iso)
        nxt = schedule_after_success(interval_h, now=now)
        sb.table("crawl_sources").update(
            {
                "next_crawl_at": nxt.isoformat(),
                "last_success_at": now_iso,
                "updated_at": now_iso,
            }
        ).eq("id", source["id"]).execute()
        log_crawl(
            sb,
            status="SUCCESS",
            started_at=now_iso,
            fetched=1,
            merged=bumped,
            duration_ms=int((time.time() - started) * 1000),
            note=f"skipped_304:{source['source_key']}",
            source_id=source["id"],
        )
        print(f"[hot_crawler] 304 {source['source_key']} - bumped {bumped} drops")
        return counters

    if result.failed or result.skipped or result.status >= 400:
        nxt, window, fail_count, allowed = schedule_after_failure(
            source.get("fail_window_start"), source.get("fail_count_day"), now=now
        )
        sb.table("crawl_sources").update(
            {
                "next_crawl_at": nxt.isoformat(),
                "fail_window_start": window.isoformat(),
                "fail_count_day": fail_count,
                "updated_at": now_iso,
            }
        ).eq("id", source["id"]).execute()
        counters["error"] = (
            f"{source['source_key']}:{result.reason or result.status}"
        )
        if not allowed:
            print(f"[hot_crawler] fail budget exhausted for {source['source_key']}")
        return counters

    # --- Extract candidates --------------------------------------------------
    body = result.body
    listing_etag = result.etag
    if is_feed(result, source.get("adapter_type")):
        candidates = extract_feed_items(listing_url, body)
        single_page = False
    else:
        candidates = extract_html_links(listing_url, SCRIPT_STYLE_RE.sub(" ", body))
        single_page = not candidates

    if single_page:
        # No child links: the listing page itself is the drop announcement.
        title = extract_page_title(body) or source.get("name") or source["source_key"]
        outcome = upsert_drop(
            sb,
            source=source,
            listing_url=listing_url,
            page_url=listing_url,
            title=title,
            row_etag=listing_etag,
            listing_etag=listing_etag,
            image_url=extract_og_image(body),
            now_iso=now_iso,
        )
        counters[outcome] = int(counters[outcome] or 0) + 1
    else:
        new_for_source = 0
        for page_url, title in candidates:
            # Rows already known are always refreshed; only NEW rows are capped.
            known = (
                sb.table("drops")
                .select("id")
                .eq("source_url_hash", source_url_hash(page_url))
                .limit(1)
                .execute()
                .data
                or []
            )
            if not known and new_for_source >= MAX_NEW_DROPS_PER_SOURCE:
                continue
            outcome = upsert_drop(
                sb,
                source=source,
                listing_url=listing_url,
                page_url=page_url,
                title=title,
                row_etag=None,  # child pages are not fetched here; poller fills etag
                listing_etag=listing_etag,
                image_url=None,
                now_iso=now_iso,
            )
            counters[outcome] = int(counters[outcome] or 0) + 1
            if outcome == "inserted":
                new_for_source += 1

    success_at = schedule_after_success(interval_h, now=now)
    sb.table("crawl_sources").update(
        {
            "next_crawl_at": success_at.isoformat(),
            "last_success_at": now_iso,
            "fail_count_day": 0,
            "fail_window_start": now_iso,
            "host": (urlparse(listing_url).hostname or "").lower(),
            "updated_at": now_iso,
        }
    ).eq("id", source["id"]).execute()
    return counters


def main() -> int:
    creds = supabase_credentials()
    if not creds:
        print(missing_supabase_message("hot_crawler"))
        return 0

    url, key = creds
    sb = create_client(url, key)
    now = utc_now()
    now_z = now.strftime("%Y-%m-%dT%H:%M:%SZ")

    due = load_due_sources(sb, now_z)
    if not due:
        print("[hot_crawler] no due dropwallet sources")
        return 0

    print(f"[hot_crawler] {policy_summary()}")
    fetcher = PoliteFetcher()
    started = time.time()
    total_fetched = 0
    total_inserted = 0
    total_merged = 0
    errors: list[str] = []

    for source in due:
        try:
            counters = process_source(sb, fetcher, source, now)
        except Exception as exc:  # noqa: BLE001 - one bad source must not abort the run
            errors.append(f"{source.get('source_key')}:{str(exc)[:80]}")
            print(f"[hot_crawler] error on {source.get('source_key')}: {exc}")
            continue
        total_fetched += int(counters["fetched"] or 0)
        total_inserted += int(counters["inserted"] or 0)
        total_merged += int(counters["merged"] or 0)
        if counters["error"]:
            errors.append(str(counters["error"]))

    log_crawl(
        sb,
        status="SUCCESS" if not errors else "PARTIAL",
        started_at=now.isoformat(),
        fetched=total_fetched,
        inserted=total_inserted,
        merged=total_merged,
        duration_ms=int((time.time() - started) * 1000),
        note="; ".join(errors) if errors else None,
    )
    print(
        f"[hot_crawler] sources={len(due)} fetched={total_fetched} "
        f"inserted={total_inserted} merged={total_merged}"
    )
    return 0


if __name__ == "__main__":
    try:
        raise SystemExit(main())
    except Exception as exc:  # noqa: BLE001 - never crash the scheduled Action
        print(f"[hot_crawler] fatal: {exc}")
        raise SystemExit(0) from exc
