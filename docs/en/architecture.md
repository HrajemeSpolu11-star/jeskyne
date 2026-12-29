# Architecture

[← Index](README.md)

src/main.js handles input, time, view, audio and HUD. src/rules.js isolates simulation from WebGL. src/world.js sweeps 84-point sections at 0.1 m intervals and adds rubble and props. src/rock.js generates a periodic 512-square height and gradient texture. The shader blends three projections and evaluates the flashlight without a shadow map.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

0.2.0 supersedes the earlier short route: dome near 43 m, two crouch passages at 14–18 and 53–57 m, ventilation at 29 m, access card at 44 m and lift at 68 m. Movement has damped acceleration, stamina and circular collision of major props; small debris is decorative. R switches wide/focused light; low battery dims the beam. Rock geometry is segmented for culling with enhanced surface cracks. No physical shadow simulation.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

0.3.0: floor, walls and ceiling use independent procedural maps and smoothly interpolated per-vertex material weights. The flattened sediment floor includes worn paths and glossy wet patches. Wall geology varies along the route, the cool ceiling has local deposits outside low passages. Debris is chunked; G toggles dust and drip particles in fine mode. Drip audio is synthesized. Wet patches are shader effects, not physical water or true reflections; decorative geometry has no full collision.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0 makes six 1024px Poly Haven CC0 photo textures dominant: rock_ground, rock_face_03 and dark_rock, each albedo plus OpenGL normal. Triplanar mapping; procedural variation is secondary. Build validates and embeds six JPEG files into offline HTML, fails if unavailable. All images must decode before play; T toggles unlit texture diagnostics. 6/6 indicates decoding, not actual GPU image quality.

ChatGPT · 2026-12-29 · 0.4.0
