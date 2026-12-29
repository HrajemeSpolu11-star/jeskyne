# Architektura

[← Index](README.md)

src/main.js řídí vstup, čas, pohled, zvuk a HUD. src/rules.js drží čistá pravidla bez WebGL. src/world.js sestavuje průřezy v kroku 0,1 m po 84 bodech, kamení a vybavení. src/rock.js vytváří periodickou mapu 512 × 512 s výškou a dvěma derivacemi. Shader ji promítá ze tří os. Kužel světla počítá přímo z polohy kamery bez stínové mapy.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Verze 0.2.0 nahrazuje původní krátkou trasu: dóm kolem 43 m, průlezy 14–18 a 53–57 m, ventilace u 29 m, karta u 44 m, výtah u 68 m. Pohyb má tlumené zrychlení, výdrž a kruhové kolize velkých objektů; drobná suť zůstává dekorací. R přepíná široký/dálkový kužel; svítilna slábne s baterií. Skály jsou rozdělené do segmentů a mají výraznější praskliny. Nejde o fyzikální stíny ani plnou simulaci terénu.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

0.3.0: podlaha, stěny a strop mají oddělené procedurální mapy a interpolované materiálové váhy přímo na vrcholech. Podlaha je zploštělá, s prachem, vyšlapaným středem a lesklými mokrými plochami. Stěny mění geologický charakter podél trasy; strop má chladnější mapu a lokální výčnělky mimo nízké průlezy. Suť je po prostorových segmentech; režim G zapíná částice. Kapání je syntetické. Nejde o fyzikální vodu, reálné odrazy ani plnou kolizi dekorací.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0 nahrazuje dominantní procedurální vzhled fotografickými mapami Poly Haven (CC0): rock_ground, rock_face_03 a dark_rock, každá barva + OpenGL normála 1024 px. Triplanární mapování bez závislosti na UV; procedurální složka slouží pouze k lokálnímu tónování. Build stahuje a kontroluje šest JPEG, balí je do samostatného HTML a při chybě zastaví sestavení. Hra vyžaduje všech šest dekódovaných map, T zapíná nezastíněný diagnostický pohled; indikátor 6/6 neprokazuje kvalitu GPU obrazu.

ChatGPT · 2026-12-29 · 0.4.0
