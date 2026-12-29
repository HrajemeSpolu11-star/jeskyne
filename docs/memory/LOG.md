# Deník

2026-12-29 · ChatGPT (Codex) — Průzkum projektů, vlastní geometrie a shader, herní smyčka, optimalizace suti, testy a offline sestavení. Rozhodnutí o nepřátelích zůstává otevřené.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Rozšíření kapitoly na 67,6 m; dóm, dva průlezy, ventilace jako mezicíl, karta, výtah, druhá baterie, výdrž a režimy svítilny. Přidán výstup dist/index.html, konfigurace existujícího Wrangler workflow a regresní testy. Main nezměněn.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

Nové tři nezávislé procedurální mapy: prachová podlaha s vyšlapaným středem a mokrými fleky, vrstvené stěny s geologickými zónami, chladný vlhký strop. Váhy materiálu jsou atributem geometrie; dno je zploštělé, strop má výčnělky mimo nízké průlezy. Suť je členěna do prostorových segmentů. Jemný režim G přidává částice prachu a kapek; zvuk kapání v mokrých úsecích je syntetický. Předchozí herní pravidla zůstávají. Mokré plochy jsou shaderový efekt, nikoli fyzická voda nebo skutečné odrazy. Cloudflare používá existující preview; main beze změny.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0: fotografické CC0 mapy Poly Haven rock_ground, rock_face_03 a dark_rock, šest JPG 1K (barva a OpenGL normála pro každou zónu). Build stahuje a kontroluje soubory, vypisuje SHA256 a vkládá je přímo do samostatného HTML. Žádné externí požadavky při hraní. Hra čeká na všech šest map; selhání je zobrazeno a nespouští neotexturovanou scénu. T přepíná nezastíněný diagnostický pohled; indikátor 6/6 potvrzuje dekódování, nikoli kvalitu obrazu. Vizuální ověření GPU zůstává nutné.

ChatGPT · 2026-12-29 · 0.4.0
