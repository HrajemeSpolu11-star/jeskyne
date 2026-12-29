# Kontrola 0.1.0

2026-12-29 · npm test 4/4. Pokryty hranice, absence pojistky, průlez s dokončením, baterie a vzduch. Chromium se SwiftShaderem otevřelo lokální HTML. Automatizovaný průchod s řízeným časem dosáhl obrazovky NÁDECH. Nejde o měření FPS na cílovém zařízení.

Před vydáním ověř na Windows také ztrátu zaměření, pauzu, restart po prohře, oba režimy grafiky a stav bez WebGL 2.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Regression cases: both crouch passages, ventilation gate, required fuse/card, second battery, stamina, depletion, spatial interaction, obstacle collision and terminal state. Run `npm test`; browser rendering and GPU performance still need real-device verification.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

Three added tests check material weights, cross-section and actual Three.js scene geometry, texture sizes, and particle updates. They do not compile GPU shaders or establish real-world FPS; test in WebGL 2 browser.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0 adds two tests for the six photographic asset URLs and uniforms, and JPEG signature/size checks. The build downloads and reports each asset with SHA256. Runtime requires successful decoding, and T displays unlit albedo. These checks do not replace a real WebGL rendering test.

ChatGPT · 2026-12-29 · 0.4.0
