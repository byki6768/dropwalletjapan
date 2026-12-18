# Motion Coverage Matrix

Target: Animation Lab must cover 100% of rows below.

| ID | Motion | Screen / Component | Physics |
| --- | --- | --- | --- |
| M01 | Intro fade / kinetic fallback | S00 Intro | arcadeSpring |
| M02 | Language pill cycle | TopHud | 0ms state swap |
| M03 | Badge bounce (Drop Bag) | TopHud | spring 400/20 |
| M04 | Edge-snapping FAB | FloatingMenu | drag + spring snap |
| M05 | Metallic card tilt / foil sheen | Lobby cards | pointer rotateX/Y |
| M06 | Card reorder | Lobby Reorder / dnd-kit | arcadeSpring |
| M07 | Reset order snap-back | Lobby | spring |
| M08 | Lucky Drop gacha wheel | GachaModal | delay `45 + p^3 * 260`, spring 430/20 |
| M09 | Auth shake | Login / Sign-up | horizontal shake |
| M10 | Hunter 3D flip | hunterFlip | preserve-3d rotateY |
| M11 | Hype liquid dial | hypeDial | SVG wave + path morph |
| M12 | Timeframe chip ripple | hypeDial | scale + ripple |
| M13 | AI shimmer scan | aiLoading | warm shimmer |
| M14 | Tinder swipe stamps | swipeDeck | x → rotate −15..+15 |
| M15 | Hero layoutId to dossier | swipe → dossier | shared layout |
| M16 | Parallax header | dropDossier | scroll parallax |
| M17 | Sold-out XP float | dropDossier | +20 XP float text |
| M18 | Tear-to-start ticket | dropDossier | ≥92% drag tear |
| M19 | Rubber stamp slam | tear success | scale 2.4→1, rotate −22→−6 |
| M20 | Confetti + XP count-up | tear success | canvas-confetti |
| M21 | Reward box unbox | Easter eggs | spring unbox |
| M22 | prefers-reduced-motion | global | CSS + hook |

Status legend for Lab: `todo` until Step 2C implements replay cards.
