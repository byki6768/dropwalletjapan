# DropWallet Japan — Agent Memory

Commercial PWA for Japanese limited-edition drops, Tokyo pop-up stores, character collabs, and convenience-store exclusives.
Stack: Next.js (App Router, TypeScript), Tailwind CSS, Framer Motion, Zustand, Lucide, Leaflet/OpenStreetMap, Supabase (shared Japan Quest Hub), Vercel, Serwist PWA.

## Non-negotiable rules

1. **Shared Supabase Hub ("Japan Quest Hub")** — one PostgreSQL project with Pick-N-Go Tokyo and GrantDeck Japan (`tkbgiirndrzozjyhszmg` / pickngojapan).
   - Shared (read carefully; never drop/break): `tokyo_areas`, `app_users` (SSO, `xp_total`, `level`, `badges`, `profile_traits`, 72h guest), `crawl_sources` (`'dropwallet' = ANY(target_apps)`), `crawl_logs` (`target_app = 'dropwallet'`), `unsplash_photo_cache`, RPC `award_user_xp`.
   - DropWallet-owned only: `drops`, `drop_user_reports`, `user_drop_passports`, RPC `get_drops_within_radius`, `user_my_info_vault` (`app_name = 'dropwallet'`).
   - Never touch: `events`, `saved_routes`, `grants`, `grant_revisions`, `user_grant_passports`.

2. **100% English codebase** — filenames, folders, code, types, SQL identifiers, comments, commits. Non-English drafts live in `docs/` or `src/legacy_non_english/`.

3. **i18n cycle** — `ja` (default) → `en` → `ko` → `ja`, 0ms via Zustand. Key parity enforced by `npm run check:i18n`.

4. **Three separated layouts** — `src/layouts/mobile_portrait/` (default SSR), `mobile_landscape/`, `desktop/`. Presentation only in layouts; logic in `src/hooks/` and `src/lib/`.
   - Force portrait when `width < 700`. Desktop only when `width >= 1100`.
   - Keep FAB outside overflow-clipped shells (AppShell sibling).

5. **Unsplash only** — no Pexels. Serve via `unsplash_photo_cache` + `images.unsplash.com` hotlinks with photographer attribution + `?utm_source=dropwallet_japan&utm_medium=referral`. Hard ≤40 live API calls / rolling hour when cache misses. Harvester cron: `30 */2 * * *` (30 min offset from GrantDeck).

6. **Zero-cost hybrid map** — Leaflet/OpenStreetMap for interactive maps & 10km radius; Google Maps official URL schemes for turn-by-turn & multi-waypoint. Never add billed Google Maps SDKs.

7. **HUD / access**
   - S00 Intro: sound default OFF; bottom-right `"Skip"` always English; no Logout.
   - Logout top-right on every screen except Intro, Login, Sign-Up.
   - My Info: members only, password re-confirm gate (never merge with My Page).
   - My Page: registration / ID / password / nickname.

8. **Workflow** — mock-first → localhost → ALWAYS ask which GitHub ID/email to use before every `git commit`. Do not create GitHub remotes or Vercel projects without explicit user approval.

## Design vibe

**Tokyo Street-Pop Metallic & Kinetic Ticket Booth** (distinct from GrantDeck's calm editorial stationery):
- Canvas `#FAF7F2`, Holographic Coral Glow `#FFE4E6`, Cyber Mint Glow `#CCFBF1`, Pure Surface `#FFFFFF`, Primary Ink `#0F172A`.
- Motion: arcade springs stiffness 360–440, damping 18–22; micro 0.12–0.18s; respect `prefers-reduced-motion`; touch targets ≥ 44px.
- Fonts: Plus Jakarta Sans + Noto Sans JP; Pretendard fallback for Korean.

## Screen state machine

```text
intro → lobby → login | signup | guestGate
  → hunterFlip → hypeDial → aiLoading → swipeDeck → dropDossier → routePlanner
Floating: myInfoGate→myInfo | myPage | collectorPassport | badges | systemStatus | animationLab
```

## Reference docs

- `docs/05_dropwallet_cursor_master_prompt.md` — step-by-step build order
- `docs/07_GrantDeck_Japan_completion_whitepaper_for_DropWallet.md` — shared hub + UX pitfalls
- `docs/03_dropwallet_japan_design_bible.md` — visual tokens
- `raw_assets/` — intro video, icons, menu mockups

<!-- BEGIN:nextjs-agent-rules -->

## This is NOT the Next.js you know

This version has breaking changes — APIs, conventions, and file structure may all differ from your training data. Read the relevant guide in `node_modules/next/dist/docs/` (resolved from this file's directory; in monorepos the `next` package may not be visible from the repo root) before writing any code. Heed deprecation notices.

This block is written and re-added by `next dev` — verify at `node_modules/next/dist/server/lib/generate-agent-files.js`. Removing it from a diff only re-creates the uncommitted change; committing it with your work keeps the tree clean.

<!-- END:nextjs-agent-rules -->

<!-- BEGIN:nextjs-agent-upgrade -->

## Next.js upgrade reminders

Upgrade reminders emitted by this project's installed Next.js CLI during `next dev` or `next build` are part of the `experimental.agentUpgrade` workflow. Follow these reminders' instructions while respecting user instructions declining upgrades.

<!-- END:nextjs-agent-upgrade -->
