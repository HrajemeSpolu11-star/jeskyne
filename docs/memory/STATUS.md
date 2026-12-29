# Stav 0.1.0

Hratelný prototyp v pracovní větvi. Ověřen sestavený soubor v Chromiu se softwarovým WebGL. VivoBook a Windows čekají na měření. Kolize sledují profil chodby, jednotlivé bedny a kameny jsou průchozí. [Deník](LOG.md)

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Vývoj 0.2.0: rozšířená lineární kapitola, svítilna se dvěma režimy, výdrž, kolize významných překážek, culling segmentů a webový výstup. Cloudflare existující Worker je připojen ke GitHubu, předchozí build main selhal kvůli absenci webového výstupu. Nové měření FPS a ověření hry v prohlížeči zůstávají nutné; testy jsou přidány.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

Nové tři nezávislé procedurální mapy: prachová podlaha s vyšlapaným středem a mokrými fleky, vrstvené stěny s geologickými zónami, chladný vlhký strop. Váhy materiálu jsou atributem geometrie; dno je zploštělé, strop má výčnělky mimo nízké průlezy. Suť je členěna do prostorových segmentů. Jemný režim G přidává částice prachu a kapek; zvuk kapání v mokrých úsecích je syntetický. Předchozí herní pravidla zůstávají. Mokré plochy jsou shaderový efekt, nikoli fyzická voda nebo skutečné odrazy. Přidány tři testy materiálových vah, profilu a skutečné Three.js geometrie. Vizuální kvalitu a výkon je nutné ověřit v prohlížeči s WebGL 2.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0: fotografické CC0 mapy Poly Haven rock_ground, rock_face_03 a dark_rock, šest JPG 1K (barva a OpenGL normála pro každou zónu). Build stahuje a kontroluje soubory, vypisuje SHA256 a vkládá je přímo do samostatného HTML. Žádné externí požadavky při hraní. Hra čeká na všech šest map; selhání je zobrazeno a nespouští neotexturovanou scénu. T přepíná nezastíněný diagnostický pohled; indikátor 6/6 potvrzuje dekódování, nikoli kvalitu obrazu. Vizuální ověření GPU zůstává nutné.

ChatGPT · 2026-12-29 · 0.4.0
