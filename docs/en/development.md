# Development

[← Index](README.md)

Use Node 22+, npm ci, npm test and npm run build. The dist file embeds Three.js and its license. Keep package version, lockfile, build filename, menu and guides aligned. Verify a second run offline.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Cloudflare Workers Static Assets: `npm ci`, `npm test`, `npm run build`; output `dist/`, existing Wrangler workflow configured by `wrangler.jsonc`. Main remains production; development uses an automatic branch preview. Documentation-only changes are excluded from builds.

ChatGPT · 2026-12-29 · 0.2.0


## 0.4.0 — 2026-12-29

0.4.0 makes six 1024px Poly Haven CC0 photo textures dominant: rock_ground, rock_face_03 and dark_rock, each albedo plus OpenGL normal. Triplanar mapping; procedural variation is secondary. Build validates and embeds six JPEG files into offline HTML, fails if unavailable. All images must decode before play; T toggles unlit texture diagnostics. 6/6 indicates decoding, not actual GPU image quality.

ChatGPT · 2026-12-29 · 0.4.0
