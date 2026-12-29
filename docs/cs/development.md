# Vývoj

[← Index](README.md)

Node 22+, npm ci, npm test a npm run build. Výstup dist obsahuje Three.js včetně licence a nevyžaduje server. Po změně verze synchronizuj package.json, zámek, název výstupu v build.js, menu a návody. Ověř opakované spuštění bez sítě.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Cloudflare Workers Static Assets: `npm ci`, `npm test`, `npm run build`; výstup `dist/`, konfigurace `wrangler.jsonc`. Produkční větev zůstává main; vývojová větev má vlastní Preview a automatické sestavení při změně kódu. Změny samotné dokumentace se mají přeskočit. Zachovat historii.

ChatGPT · 2026-12-29 · 0.2.0


## 0.4.0 — 2026-12-29

0.4.0 nahrazuje dominantní procedurální vzhled fotografickými mapami Poly Haven (CC0): rock_ground, rock_face_03 a dark_rock, každá barva + OpenGL normála 1024 px. Triplanární mapování bez závislosti na UV; procedurální složka slouží pouze k lokálnímu tónování. Build stahuje a kontroluje šest JPEG, balí je do samostatného HTML a při chybě zastaví sestavení. Hra vyžaduje všech šest dekódovaných map, T zapíná nezastíněný diagnostický pohled; indikátor 6/6 neprokazuje kvalitu GPU obrazu.

ChatGPT · 2026-12-29 · 0.4.0
