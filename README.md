# DropWallet Japan

Tokyo street-pop PWA for hunting limited drops, pop-up stores, character collabs, and konbini exclusives.

Shares the **Japan Quest Hub** Supabase project with Pick-N-Go Tokyo and GrantDeck Japan.

## Stack

Next.js (App Router) · TypeScript · Tailwind CSS · Framer Motion · Zustand · Lucide · Leaflet/OSM · Supabase · Serwist PWA · Vercel

## Local development

```bash
cp .env.example .env.local
npm install
npm run dev
```

Useful scripts:

- `npm run build` — production build
- `npm run check:i18n` — ja/en/ko key parity
- `npm run test:e2e` — Playwright (390×780 / 760×450 / 1160×760)

## Shared Supabase guardrails

- DropWallet owns: `drops`, `drop_user_reports`, `user_drop_passports`, `get_drops_within_radius`
- Never touch: `events`, `saved_routes`, `grants`, `grant_revisions`, `user_grant_passports`
- Unsplash only (no Pexels); harvester cron offset `30 */2 * * *`

See `AGENTS.md` and `docs/07_GrantDeck_Japan_completion_whitepaper_for_DropWallet.md`.

## Design vibe

**Tokyo Street-Pop Metallic & Kinetic Ticket Booth** — canvas `#FAF7F2`, holographic coral/mint glows, arcade springs (stiffness 360–440, damping 18–22). Distinct from GrantDeck’s editorial stationery tone.

## Status

Step 1 scaffold in progress: intro, lobby wallet, HUD/FAB, i18n, three layouts, gacha modal, mock-first state machine.
