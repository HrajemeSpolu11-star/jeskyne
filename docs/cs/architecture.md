# Architektura

[← Index](README.md)

src/main.js řídí vstup, čas, pohled, zvuk a HUD. src/rules.js drží čistá pravidla bez WebGL. src/world.js sestavuje průřezy v kroku 0,1 m po 84 bodech, kamení a vybavení. src/rock.js vytváří periodickou mapu 512 × 512 s výškou a dvěma derivacemi. Shader ji promítá ze tří os. Kužel světla počítá přímo z polohy kamery bez stínové mapy.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0
