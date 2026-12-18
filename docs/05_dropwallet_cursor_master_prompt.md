# DropWallet Japan — Cursor 개발 진행 마스터 프롬프트

> **사용 방법:** Cursor Agent 모드에서 아래 프롬프트를 **`Step 1 → Step 2A → Step 2B → Step 2C → Step 3`** 순서대로 입력합니다. 각 단계의 `CHECKPOINT`를 통과한 뒤 다음 단계로 진행하세요.
>
> **핵심 아키텍처 요약:**
> - **비주얼 바이브:** Tokyo Street-Pop Metallic & Kinetic Ticket Booth (화이트 데이라이트 `#FAF7F2`, 홀로그램 메탈릭 포일, 경쾌하고 탄력 있는 아케이드 스프링 물리)
> - **언어 순환:** `日本語 (ja, Default) → English (en) → 한국어 (ko) → 日本語 (ja)` (0ms 즉시 전환)
> - **공용 DB 허브:** `Pick-N-Go Tokyo` 및 `GrantDeck Japan`과 단일 Supabase 프로젝트(`Japan Quest Hub`) 공유
> - **이미지 전략:** Pexels 미사용, **Unsplash 무료 API(시간당 50회 한도)**를 24시간 이상 분산 수집(GrantDeck과 30분 어긋난 `30 */2 * * *` 크론)하여 공용 `unsplash_photo_cache`에서 핫링크 서빙

---

## [사전 준비] 공용 Supabase Unsplash 캐시 테이블 SQL (1회 실행)

> GrantDeck 세팅 시 이미 공용 Supabase에 `unsplash_photo_cache` 테이블을 생성했다면 이 단계는 건너뛰세요.

```sql
CREATE TABLE IF NOT EXISTS public.unsplash_photo_cache (
    id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
    app_scope VARCHAR(20) NOT NULL CHECK (app_scope IN ('shared', 'grantdeck', 'dropwallet', 'pickngo')),
    query_key VARCHAR(120) NOT NULL,
    orientation VARCHAR(20) NOT NULL DEFAULT 'landscape' CHECK (orientation IN ('landscape', 'portrait', 'squarish')),
    photo_id VARCHAR(64) NOT NULL,
    regular_url TEXT NOT NULL,
    small_url TEXT NOT NULL,
    blur_hash VARCHAR(100),
    avg_color VARCHAR(16),
    alt_text TEXT,
    photographer_name VARCHAR(120) NOT NULL,
    photographer_url TEXT NOT NULL,
    unsplash_url TEXT NOT NULL,
    download_location TEXT,
    fetched_at TIMESTAMPTZ NOT NULL DEFAULT NOW(),
    UNIQUE (query_key, orientation, photo_id)
);

CREATE INDEX IF NOT EXISTS idx_unsplash_cache_lookup
    ON public.unsplash_photo_cache (query_key, orientation, fetched_at DESC);

ALTER TABLE public.unsplash_photo_cache ENABLE ROW LEVEL SECURITY;
DROP POLICY IF EXISTS "public_read_unsplash_cache" ON public.unsplash_photo_cache;
CREATE POLICY "public_read_unsplash_cache" ON public.unsplash_photo_cache FOR SELECT USING (true);
```

---

## [Step 1] 프로젝트 세팅, 공용 Supabase 규칙, Unsplash 분산 캐시, 전역 표준

```text
You are a Senior Full-Stack & Motion UX Engineer.
We are building "DropWallet Japan", a commercial-grade bright energetic PWA built with Next.js (latest, App Router, TypeScript), Tailwind CSS, Framer Motion, Zustand, Lucide React, Leaflet/OpenStreetMap (Zero-cost hybrid map), Supabase (shared DB), and Vercel.
This app tracks Japanese limited-edition drops, Tokyo pop-up stores (Shibuya/Harajuku/Shinjuku & 49 Tokyo areas), character collabs, and convenience store exclusives—clearly parsing Japan's entry rules (`事前抽選` Raffle, `先着順` FCFS, `整理券` Numbered Ticket, `自由入場` Walk-in), live stock status, and multi-stop AI pop-up routes.

0. PROJECT MEMORY & SHARED SUPABASE GUARDRAILS (do this first)
- Create `AGENTS.md` and `.cursor/rules/dropwallet-standards.mdc` (alwaysApply: true) permanently encoding:
  1) SHARED SUPABASE HUB ("Japan Quest Hub"): Shares ONE Supabase PostgreSQL project with "Pick-N-Go Tokyo" and "GrantDeck Japan".
     - Shared tables (READ/USE carefully, NEVER drop or alter breakingly): `public.tokyo_areas`, `public.app_users` (SSO, unified `xp_total`, `level`, `badges`, `profile_traits`, 72h guest auto-delete), `public.crawl_sources` (filtered by `'dropwallet' = ANY(target_apps)`), `public.crawl_logs` (filtered by `target_app = 'dropwallet'`), `public.unsplash_photo_cache`, and RPC `public.award_user_xp`.
     - DropWallet-owned tables & RPC ONLY: `public.drops`, `public.drop_user_reports` (trigger auto-marks `sold_out` at 3+ reports), `public.user_drop_passports`, RPC `public.get_drops_within_radius`, plus member-only `public.user_my_info_vault` (`app_name = 'dropwallet'`).
     - NEVER touch, drop, or migrate `events`, `saved_routes`, `grants`, `grant_revisions`, or `user_grant_passports`.
  2) 100% ENGLISH CODEBASE: All files, folders, identifiers, SQL, comments, and commits in English. Non-English drafts only in `docs/` or `src/legacy_non_english/`.
  3) INSTANT 3-LANGUAGE i18n CYCLE: `src/i18n/ja.json` (DEFAULT), `en.json`, `ko.json` with strict key parity (`npm run check:i18n`). Toggle cycles strictly `ja -> en -> ko -> ja` with 0ms reload via Zustand.
  4) 3 SEPARATED LAYOUTS: `src/layouts/mobile_portrait/` (default), `mobile_landscape/` (40% preview / 60% deck), `desktop/` (fixed left sidebar + 3-column grid). Presentation ONLY in layout folders; all logic in `src/hooks/` and `src/lib/`.
  5) UNSPLASH FREE-TIER STAGGERED STRATEGY (50 req/hr): NEVER use Pexels. Read from shared `public.unsplash_photo_cache` first (pre-populated slowly over 24h+ via GitHub Actions). Hotlink `images.unsplash.com` URLs only and display mandatory Unsplash attribution (`?utm_source=dropwallet_japan&utm_medium=referral`).
  6) ZERO-COST HYBRID MAP: Render interactive maps & 10km radius circles with FREE OpenStreetMap (`leaflet` / `react-leaflet`); launch FREE Google Maps official URL schemes (`https://www.google.com/maps/dir/?api=1&...`) for turn-by-turn & multi-waypoint pop-up routes. NEVER add billed Google Maps SDKs.
  7) MANDATORY HUD & ACCESS RULES:
     - S00 Intro (6s video): top-left small Sound On/Off icon (default OFF), bottom-right `Skip` button ALWAYS in English `"Skip"` across all 3 languages.
     - Top-right small Logout icon on EVERY screen EXCEPT S00 Intro, Sign-Up, and Login.
     - "My Info": strictly for logged-in members (blocked for Guest), gated by PASSWORD RE-CONFIRMATION. Stores personal/raffle profile & documents, explored brand/store history, and drop/raffle release schedule calendar with alarms.
     - "My Page": view/edit registration info, view login ID & change password, view/edit nickname.
  8) WORKFLOW: Mock-first self-test -> localhost check -> ALWAYS ask me which GitHub ID/email to use before every git commit.

1. DISTINCT VIBE & MOTION SIGNATURE (Tokyo Street-Pop Metallic x Kinetic Ticket Booth)
- Completely different from GrantDeck's calm editorial feel. Energetic, playful, glossy collectible energy:
  - Canvas `#FAF7F2`, Holographic Coral Glow `#FFE4E6`, Cyber Mint Glow `#CCFBF1`, Pure Surface `#FFFFFF` with crisp 1px metallic borders and vibrant shadows, Primary Ink `#0F172A`.
  - Motion physics: snappy, bouncy arcade-tactile spring (`stiffness: 360-440, damping: 18-22`), holographic pointer-tilt sheen (`rotateX/rotateY` + iridescent glare), live countdown ticking pulses, micro feedback `0.12-0.18s`. Respect `prefers-reduced-motion`. Touch targets >= 44px.

2. INSTALL & CONFIGURE
`framer-motion`, `zustand`, `lucide-react`, `zod`, `canvas-confetti`, `@dnd-kit/core`, `@dnd-kit/sortable`, `@dnd-kit/utilities`, `@supabase/supabase-js`, `@google/genai`, `leaflet`, `@types/leaflet`, `@serwist/next`, `serwist`; dev: `@playwright/test`.
Configure `next.config` with `images.remotePatterns` allowing `images.unsplash.com` (and external brand OG images safely with fallback). Create `public/manifest.json` and `.env.example`.

3. CREATE CORE SCAFFOLD
- `src/store/useAppStore.ts` (lang default `'ja'` cycling `ja->en->ko->ja`, layoutMode, single-page screen state machine: `intro -> lobby -> login | signup | guestGate -> hunterFlip -> hypeDial -> aiLoading -> swipeDeck -> dropDossier -> routePlanner -> myInfoGate -> myInfo | myPage | collectorPassport | badges | systemStatus | animationLab`, user session, xp, level, badges, savedDrops, routeCandidates[1..5], reorderCount).
- `src/i18n/ja.json`, `en.json`, `ko.json` + `scripts/check-i18n.mjs`, `src/lib/motion/presets.ts`, `docs/screen_flow.md`, `docs/motion_coverage_matrix.md`.

CHECKPOINT: `npm run build` and `npm run check:i18n` pass. Ask me which GitHub ID/email to use before committing.
```

---

## [Step 2A] 6초 인트로, 메탈릭 홀로그램 카드 지갑 로비, 럭키 드롭 가챠, 플로팅 메뉴

```text
Implement S00 Intro, Global Persistent HUD, and S01 DropWallet Lobby across all 3 separated layouts (`mobile_portrait`, `mobile_landscape`, `desktop`).

1. S00 INTRO SCREEN (6-second kinetic Tokyo street-pop intro)
- High-energy 6-second drop-ticket & holographic card-fan intro (supports `<video>` asset with vibrant Framer Motion fallback).
- Top-left: small Sound On/Off icon (strictly default OFF / muted).
- Bottom-right: `Skip` button ALWAYS in English `"Skip"` across JA/EN/KO. Auto-advances to S01 Lobby at 6.0s.
- NO Logout icon on S00.

2. GLOBAL PERSISTENT HUD & EDGE-SNAPPING FLOATING MENU
- Top bar (shown on ALL screens EXCEPT S00 Intro, Login, Sign-Up):
  - Language cycle pill (`日 -> EN -> 한 -> 日`), XP bar + Level (Count Up), Drop Bag counter (Badge Bounce), and strictly at TOP-RIGHT: small Logout icon button.
- Draggable Edge-Snapping Floating Menu (6px tap vs drag threshold, snappy spring snap to left/right edge):
  - Staggered actions: Language Toggle, Layout Switch, Collector Passport, Badges, My Info (member-only lock), My Page, System Status, Animation Lab, Reset Card Order.

3. S01 LOBBY — 7 HOLOGRAPHIC REVOLUT-STYLE DROP CARDS + LIVE TICKER
- Subtle horizontal live ticker bar at top of lobby showing upcoming JST drop countdowns (e.g., `"LIVE · Shibuya PARCO Pop-up"`, `"D-0 02:14:09 · Limited Collab"`).
- 7 glossy metallic cards with EMV chip, contactless icon, live-drop pill badge, 3D hover tilt, and iridescent pointer-tracking foil sheen:
  - 01 `#FF5E6C -> #FF7A2F`: Today's Lucky Drop (Gacha Slot)
  - 02 `#EC4899 -> #8B5CF6`: Tokyo Pop-up Stores (Shibuya/Harajuku/Shinjuku)
  - 03 `#F59E0B -> #EF4444`: Character & Anime Collabs (Sanrio/Chiikawa/Ghibli)
  - 04 `#2563EB -> #06B6D4`: Sneakers & Streetwear Drops
  - 05 `#10B981 -> #059669`: Convenience Store & F&B Exclusives (7-11/Lawson/Starbucks JP)
  - 06 `#F472B6 -> #FB7185`: Beauty & Lifestyle Limited (Loft/Department Stores)
  - 07 `#6366F1 -> #3B82F6`: Free Exhibitions & Walk-in Events
- Drag-reorder shared hook across all 3 layouts (`Reorder.Group` for portrait/landscape, `@dnd-kit/sortable` for desktop 3-col grid) + `[Reset Order]` spring snap-back.
- FEATURE 1 (Lucky Drop Gacha Slot): Clicking Card 01 launches a rapid kinetic slot-wheel modal (`delay = 45 + progress^3 * 260`), explosive spring bounce (`stiffness: 430, damping: 20`) + sparkle burst selecting a category 02–07, unlocking "Drop Hunter" badge.

CHECKPOINT: Distinct street-pop metallic aesthetic clearly different from GrantDeck; S00 sound OFF + English `Skip`; Logout icon placement verified; `ja->en->ko->ja` cycle verified; build + i18n + Playwright (3 viewports) pass.
```

---

## [Step 2B] 인증, 3D 헌터 성향 플립, 예산·지름신 다이얼, 캘린더, 드롭 스와이프

```text
Implement S02–S05 with kinetic shopping/hunting UX across all 3 layouts.

1. AUTH FLOW (Login / Sign-Up / Guest Gate)
- Email, Phone (ID-only option), Google OAuth, and Guest (mandatory nickname, 72h auto-expiry).
- NO Logout icon on Login and Sign-Up screens. Horizontal `Shake` on invalid input.

2. S02 3D HUNTER TRAIT FLIP CARDS
- 4 glossy 3D CSS Flip Cards (`preserve-3d`, `rotateY(180deg)`) storing hunting preferences in `app_users.profile_traits`:
  1) Offline Pop-ups (`現地ポップアップ`) <-> Online / Proxy (`オンライン`)
  2) Open-Run / Queue OK (`早朝・行列OK`) <-> Reservation / Relaxed (`予約・ゆったり`)
  3) Value / Cute Goods (`コスパ・雑貨`) <-> Hype / High-End (`限定・ハイエンド`)
  4) Tokyo 23 Wards (`東京23区中心`) <-> 26 Cities / Suburbs (`郊外エリア含む`)

3. S03 BUDGET & HYPE ENERGY LIQUID DIAL + GOOGLE SCHEDULE PICKER (Feature 2)
- Animated SVG Liquid Wave Dial (`10%–100%`) with morphing excited face (`motion.path`) and dynamic pastel neon glow:
  - 10–30%: Free walk-in pop-ups & convenience store treats (`¥0–¥2,000`)
  - 40–70%: Character collabs & lifestyle goods (`¥2,000–¥15,000`)
  - 80–100%: High-hype sneakers, full-day multi-spot open-runs (`¥15,000+`)
- 6 Timeframe Chips (Scale Down + Ripple): `AI's Pick` (Breathing Halo), `Right Now (Live)`, `This Weekend`, `Trip Dates (Google Schedule Range Picker)`, `Upcoming (D-7)`, `Ending Soon`.
- Tokyo 49-Area quick picker (All / 23 Wards / 26 Cities, localized in `ja/en/ko`, triggers PostGIS 10km radius scope).

4. S04 AI SCAN SHIMMER & S05 KINETIC SWIPE MATCH DECK (Feature 4)
- S04: Warm neon-tinted Skeleton cards with fast Shimmer sweep + rotating radar/ticket icon.
- S05: One-hand Tinder swipe deck (`useMotionValue(x)` + `useTransform` rotate `-15..+15 deg`, `SKIP` / `COP!` stamp interpolation) + accessible Skip/Cop buttons.
- Every card highlights:
  - Color-coded Japanese Entry Rule badge: `事前抽選 (Raffle)`, `先着順 (FCFS)`, `整理券 (Numbered Ticket)`, `事前予約 (Booking)`, `自由入場 (Walk-in)`.
  - Real-time Stock pill (`LIVE`, `UPCOMING`, `LOW STOCK`, `SOLD OUT`).
  - Brand name, Price range (`¥`), JST/KST open time, and distance (`e.g., 1.4km from Shibuya-ku`).
- Right swipe adds to Drop Bag with spring Badge Bounce. `[Inspect & Map]` opens S06 with Hero (`layoutId`) transition.

CHECKPOINT: Full flow S00->S05 works smoothly with realistic Tokyo mock drops (Shibuya PARCO, Harajuku pop-ups, Lawson exclusives); all animations verified at 3 viewports; build + i18n + Playwright pass.
```

---

## [Step 2C] 드롭 도시에 & 하이브리드 지도(1~5 동선), 품절 제보, 티켓 찢기, 마이 정보/마이 페이지, 관제, Lab

```text
Implement S06 Drop Dossier, Hybrid Map & 1–5 AI Pop-up Route Planner, Crowd Sold-Out Reporting, Tear-to-Start Ticket, Member-Only "My Info" (Password-Gated), "My Page", "System Status", and Animation Lab.

1. S06 PARALLAX DROP DOSSIER, HYBRID MAP & CROWD REPORTING
- Full-bleed Parallax header image (using official drop image or Unsplash cached photo with `avgColor`/`blurHash` blur-up + mandatory `"Photo by [Name] on Unsplash"` credit).
- Entry Strategy Card: clear step-by-step Korean/English/Japanese guide explaining how to win the raffle / grab a numbered ticket (`整理券`), official reservation URL, and JST/KST open time.
- ZERO-COST HYBRID MAP (`src/components/map/HybridDropMap.tsx`):
  - Interactive OpenStreetMap (`leaflet`, dynamic client-only import for Next.js SSR safety) showing the selected Tokyo area's 10km radius circle and color-coded drop pins.
  - Clicking a pin shows a bottom sheet with FREE Google Maps official URL directions (`https://www.google.com/maps/dir/?api=1&destination=...&travelmode=transit`).
- AI POP-UP ROUTE PLANNER (`Let's Go` Candidates 1 to 5):
  - From Drop Bag / S06, user sets mandatory date range + transport (`transit`/`walking`/`driving` or AI Choice) and taps `[Let's Go]` to generate Candidate (1) through Candidate (5) multi-stop pop-up routes with travel minutes, stay duration, and ONE-TAP Google Maps Multi-Waypoint URL launch.
- CROWD-SOURCED SOLD-OUT REPORT (+20 XP):
  - Prominent `[Report Sold Out / Ticket Ended (+20 XP)]` button. Clicking awards `+20 XP` Floating Text + Toast and inserts into `drop_user_reports` (DB trigger auto-flips status to `sold_out` at 3+ reports).
- TEAR-TO-START COLLECTOR TICKET (Feature 3):
  - Perforated shiny stub slider (>= 92% tear) -> Rubber Stamp Slam (`"COPPED! / VISITED"`, scale `2.4->1`, rotate `-22->-6 deg`) -> `canvas-confetti` -> `+150 XP` Count Up -> saved to Collector Passport! Unlocks "Tokyo Collector" badge.

2. MEMBER-ONLY "MY INFO" SCREEN (STRICT PASSWORD RE-CONFIRMATION GATE)
- Logged-in members ONLY (Guests see Sign-Up lock modal).
- Entering ALWAYS requires Password Re-Verification Modal (horizontal Shake on wrong password).
- Inside My Info (3 tabs):
  1) **Personal & Raffle/Resume Profile Vault:** manage personal info, documents/resumes, shoe/apparel size & Japanese raffle entry notes.
  2) **Brand & Store Exploration History:** timeline of explored drops, pop-up venues, brands, and institutions.
  3) **Drop & Raffle Alarm Calendar:** interactive calendar plotting saved drops by exact JST release/raffle time with alarm toggles (1 day, 1 hour, 10 min before drop).

3. "MY PAGE" SCREEN
- View/edit registration info, view Login ID & Change Password, view/edit Nickname (syncs to `app_users`).

4. EASTER EGGS (Feature 5), SYSTEM STATUS & ANIMATION LAB
- Reward Box Spring Unboxing for 4 Easter Eggs: (a) reorder wallet 3+ times -> "Deck Curator", (b) 5 rapid taps on floating menu -> "Secret Scout", (c) Gacha spin -> "Drop Hunter", (d) first torn ticket -> "Tokyo Collector".
- `SystemStatusScreen`: queries shared `crawl_sources` (`'dropwallet' = ANY(target_apps)`) and `crawl_logs` (`target_app = 'dropwallet'`), showing 1–3h hot crawl freshness, HTTP 304 savings, and live sold-out detections.
- `AnimationLab` (`src/components/lab/`): Replay test cards covering 100% of `docs/motion_coverage_matrix.md`.

CHECKPOINT: Hybrid OSM map renders cleanly without SSR errors; Google Maps multi-waypoint URL works; Password gate secures My Info; Sold-Out report awards +20 XP; Animation Lab covers 100% of matrix; build + check:i18n + Playwright pass.
```

---

## [Step 3] 공용 Supabase 연동, Unsplash 24시간 분산 수집기, Gemini 동선 API, 고빈도 Python 봇, 배포

```text
Wire up real integrations safely on the shared Supabase hub and deploy to Vercel.

1. SHARED SUPABASE INTEGRATION (`src/lib/supabase.ts`)
- Connect Supabase Auth & sync `public.app_users` (`origin_app = 'dropwallet'`).
- Query `public.drops`, `public.tokyo_areas`, and spatial RPC `public.get_drops_within_radius` (10km radius).
- Write crowd reports to `public.drop_user_reports`, torn stubs to `public.user_drop_passports`, and award XP via `supabase.rpc('award_user_xp', ...)`.
- Full localStorage/mock fallback when keys are absent.

2. UNSPLASH FREE-TIER 24h+ STAGGERED PHOTO SYSTEM (NO PEXELS)
- Create `src/app/api/photo/route.ts`:
  - Cache-first lookup: in-memory TTL -> shared `public.unsplash_photo_cache` -> live Unsplash API ONLY on cache miss when hourly counter < 40 & `X-Ratelimit-Remaining > 5` -> graceful category fallback or gradient+icon placeholder with zero errors.
  - Hotlink `images.unsplash.com` URLs only; return photographer attribution with `?utm_source=dropwallet_japan&utm_medium=referral`.
- Create `scripts/unsplash_staggered_harvester.py` + `.github/workflows/unsplash_harvester.yml` (`cron: '30 */2 * * *'`, offset 30 min from GrantDeck's harvester so both apps combined NEVER exceed Unsplash's 50 req/hr free limit!): fetches 5–8 street-pop/Tokyo keywords per run ("shibuya neon street", "tokyo cafe dessert", "sneaker store display", "harajuku fashion popup", etc.) over 24+ hours.

3. GEMINI API ROUTES (`src/app/api/quest/route.ts` & `src/app/api/route-planner/route.ts`)
- Validate with `zod`, call `@google/genai` (server-only `GEMINI_API_KEY`) to curate matching `public.drops` and generate non-repeating Pop-up Route Candidates (1–5) using ONLY real coordinates from `public.drops`, factoring in realistic transit/walk times and stay durations. Include per-IP rate limiting + mock fallback.

4. PYTHON HIGH-FREQUENCY DROP CRAWLER (`bots/dropwallet-bot/`)
- Reuse `compliance.py` (`robots.txt`), `deduplicator.py` (NFKC), and free Japan GSI geocoding (`msearch.gsi.go.jp`).
- Add `hot_crawler.py` (GitHub Actions `cron: '0 */2 * * *'` using `If-None-Match` ETag -> logs `skipped_304` to `crawl_logs` when unchanged) and `stock_poller.py` (checks live drops for `完売`, `売り切れ`, `在庫切れ`, `予約終了`, `整理券配布終了` -> flips `stock_status = 'sold_out'`).

5. QA & DEPLOY
- Run `npm run build`, ESLint, TypeScript, `npm run check:i18n`, and Playwright E2E tests at `390x780`, `760x450`, `1160x760`.
- Verify Unsplash rate-limit safety, attribution display, and error-free placeholder fallback when `UNSPLASH_ACCESS_KEY` is unset.
- Update `README.md` with shared Supabase instructions, Vercel env vars, and Unsplash free-tier architecture.
- Ask me which GitHub ID/email to use before committing.
```