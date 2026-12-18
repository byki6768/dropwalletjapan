"""NFKC-based URL / title deduplication for drop records."""

from __future__ import annotations

import hashlib
import re
import unicodedata


def nfkc(value: str) -> str:
    return unicodedata.normalize("NFKC", value or "").strip()


def normalize_url(url: str) -> str:
    """NFKC + lowercase, drop query/fragment and trailing slashes."""
    cleaned = nfkc(url).lower()
    cleaned = re.sub(r"[?#].*$", "", cleaned)
    return cleaned.rstrip("/")


def source_url_hash(url: str) -> str:
    return hashlib.sha256(normalize_url(url).encode("utf-8")).hexdigest()


def title_key(title: str) -> str:
    value = nfkc(title).lower()
    return re.sub(r"\s+", " ", value)
