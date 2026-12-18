# DropWallet Japan — Screen Flow

Single-page state machine owned by `src/store/useAppStore.ts`, switched in `src/components/AppShell.tsx`.

```text
intro
  └─(6s | Skip)→ lobby
                   ├─ login | signup | guestGate
                   └─(card tap)→ hunterFlip → hypeDial → aiLoading
                                   → swipeDeck → dropDossier → routePlanner

Floating menu:
  myInfoGate → myInfo | myPage | collectorPassport | badges | systemStatus | animationLab

S06 dropDossier:
  parallax hero · entry strategy · Hybrid OSM map (10km) · Let's Go routes 1–5
  · sold-out report (+20 XP, 3→sold_out) · tear ticket (+150 XP, COPPED stamp)
```


## HUD rules

| Screen | Sound | Skip | Logout | FAB |
| --- | --- | --- | --- | --- |
| Intro | top-left, default OFF | bottom-right English `Skip` | no | no |
| Login / Sign-up | — | — | no | no |
| Everything else | — | — | top-right | yes (`guestGate` included) |

## Layouts

- `mobile_portrait` (default SSR, force when width < 700)
- `mobile_landscape` (40% preview / 60% deck)
- `desktop` (left sidebar + 3-column grid, width ≥ 1100)
