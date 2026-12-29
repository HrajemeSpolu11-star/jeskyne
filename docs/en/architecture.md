# Architecture

[← Index](README.md)

src/main.js handles input, time, view, audio and HUD. src/rules.js isolates simulation from WebGL. src/world.js sweeps 84-point sections at 0.1 m intervals and adds rubble and props. src/rock.js generates a periodic 512-square height and gradient texture. The shader blends three projections and evaluates the flashlight without a shadow map.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

0.2.0 supersedes the earlier short route: dome near 43 m, two crouch passages at 14–18 and 53–57 m, ventilation at 29 m, access card at 44 m and lift at 68 m. Movement has damped acceleration, stamina and circular collision of major props; small debris is decorative. R switches wide/focused light; low battery dims the beam. Rock geometry is segmented for culling with enhanced surface cracks. No physical shadow simulation.

ChatGPT · 2026-12-29 · 0.2.0
