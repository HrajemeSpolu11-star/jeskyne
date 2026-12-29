# Architecture

[← Index](README.md)

src/main.js handles input, time, view, audio and HUD. src/rules.js isolates simulation from WebGL. src/world.js sweeps 84-point sections at 0.1 m intervals and adds rubble and props. src/rock.js generates a periodic 512-square height and gradient texture. The shader blends three projections and evaluates the flashlight without a shadow map.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0
