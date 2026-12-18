"""Host-aware polite HTTP fetch for DropWallet crawlers.

1. Ceiling: never exceed 10 requests/second (we stay far below).
2. Pace: >=60s between any outbound requests + >=60s same-host + jitter.
3. One in-flight request per host; robots.txt cached + rate-gated.
4. Conditional GET via If-None-Match; HTTP 304 is a first-class outcome.
"""

from __future__ import annotations

import random
import threading
import time
from dataclasses import dataclass
from urllib.parse import urlparse

import httpx

from compliance import can_fetch, polite_headers
from crawl_policy import (
    EFFECTIVE_GLOBAL_INTERVAL_SEC,
    EFFECTIVE_HOST_DELAY_SEC,
    HOST_JITTER_SEC,
    MIN_ANY_REQUEST_INTERVAL_SEC,
    policy_summary,
)

DEFAULT_TIMEOUT = 25.0
MAX_BODY_CHARS = 250_000


@dataclass
class FetchResult:
    url: str
    status: int
    body: str
    etag: str | None
    skipped: bool = False
    failed: bool = False
    reason: str | None = None
    content_type: str | None = None

    @property
    def not_modified(self) -> bool:
        return self.status == 304

    @property
    def ok(self) -> bool:
        return not self.failed and not self.skipped and 200 <= self.status < 300

    # Aliases kept for parity with the GrantDeck bot naming.
    @property
    def status_code(self) -> int:
        return self.status

    @property
    def text(self) -> str:
        return self.body


class PoliteFetcher:
    """Process-wide rate gate for all outbound HTTP used by DropWallet bots."""

    _shared_global_lock = threading.Lock()
    _shared_last_any: float = 0.0

    def __init__(
        self,
        *,
        base_delay: float | None = None,
        jitter: float | None = None,
        timeout: float = DEFAULT_TIMEOUT,
        global_min_interval: float | None = None,
    ) -> None:
        self.base_delay = max(
            float(base_delay if base_delay is not None else EFFECTIVE_HOST_DELAY_SEC),
            MIN_ANY_REQUEST_INTERVAL_SEC,
        )
        self.jitter = max(
            float(jitter if jitter is not None else HOST_JITTER_SEC),
            0.0,
        )
        self.global_min_interval = max(
            float(
                global_min_interval
                if global_min_interval is not None
                else EFFECTIVE_GLOBAL_INTERVAL_SEC
            ),
            MIN_ANY_REQUEST_INTERVAL_SEC,
        )
        self.timeout = timeout
        self._locks: dict[str, threading.Lock] = {}
        self._last_hit: dict[str, float] = {}
        self._hosts_lock = threading.Lock()
        print(f"[polite_fetch] policy: {policy_summary()}")

    @staticmethod
    def _host(url: str) -> str:
        return (urlparse(url).hostname or "unknown").lower()

    def _lock_for(self, host: str) -> threading.Lock:
        with self._hosts_lock:
            if host not in self._locks:
                self._locks[host] = threading.Lock()
            return self._locks[host]

    def _wait_global(self) -> None:
        """Space all outbound traffic across every host."""
        with PoliteFetcher._shared_global_lock:
            last = PoliteFetcher._shared_last_any
            need = self.global_min_interval
            elapsed = time.monotonic() - last
            if last > 0 and elapsed < need:
                time.sleep(need - elapsed)
            PoliteFetcher._shared_last_any = time.monotonic()

    def _wait_host(self, host: str) -> None:
        last = self._last_hit.get(host, 0.0)
        need = self.base_delay + random.uniform(0, self.jitter)
        elapsed = time.monotonic() - last
        if last > 0 and elapsed < need:
            time.sleep(need - elapsed)

    def _gate_before_outbound(self, host: str) -> None:
        # Same-host gap first, then global spacing, then mark the slot.
        self._wait_host(host)
        self._wait_global()
        self._last_hit[host] = time.monotonic()

    def fetch(self, url: str, *, etag: str | None = None) -> FetchResult:
        host = self._host(url)
        lock = self._lock_for(host)
        with lock:
            if not can_fetch(url, wait_fn=lambda: self._gate_before_outbound(host)):
                return FetchResult(
                    url=url,
                    status=0,
                    body="",
                    etag=None,
                    skipped=True,
                    failed=True,
                    reason="robots_disallow",
                )
            # The page GET also consumes rate budget (robots may have just used it).
            self._gate_before_outbound(host)
            headers = polite_headers(etag)
            try:
                with httpx.Client(
                    timeout=self.timeout, follow_redirects=True
                ) as client:
                    res = client.get(url, headers=headers)
            except Exception as exc:  # noqa: BLE001
                self._last_hit[host] = time.monotonic()
                return FetchResult(
                    url=url,
                    status=0,
                    body="",
                    etag=None,
                    skipped=True,
                    failed=True,
                    reason=str(exc)[:240],
                )
            self._last_hit[host] = time.monotonic()
            # 404 is treated as "gone" content, not a transport failure.
            failed = res.status_code >= 400 and res.status_code != 404
            if res.status_code == 304:
                body = ""
                # Servers may omit ETag on 304; keep the one we sent.
                resp_etag = res.headers.get("ETag") or etag
            else:
                body = res.text[:MAX_BODY_CHARS]
                resp_etag = res.headers.get("ETag")
            return FetchResult(
                url=str(res.url),
                status=res.status_code,
                body=body,
                etag=resp_etag,
                skipped=False,
                failed=failed,
                reason=f"http_{res.status_code}" if failed else None,
                content_type=res.headers.get("Content-Type"),
            )
