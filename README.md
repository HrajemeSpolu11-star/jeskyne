# jeskyne

**Jeskyně • 0.1.0 | Zával / Cave-in**

Česká survival hra z první osoby. Za zády máš zával, před sebou jedinou štolu. Najdi pojistku a obnov přívod vzduchu. První hratelná kapitola trvá desítky sekund až dvě minuty.

[Česká dokumentace](docs/cs/README.md) · [English documentation](docs/en/README.md) · [Návod](docs/help/cs/getting-started.md) · [Stav vývoje](docs/memory/STATUS.md)

## Spuštění / Launch

Use Node.js 22+ and npm in the repository root. V kořenové složce spusť postupně tyto příkazy.

```sh
npm ci
npm test
npm run build
```

Otevři **dist/Jeskyne-0.1.0.html** v Chrome nebo Edge s WebGL 2. Samotný soubor index.html je šablona. Hotovou hru lze přenést samostatně a hrát offline.

Open the built HTML file in a WebGL 2 browser. The interface is Czech. Recover the fuse, crouch under the rock and restart ventilation before air runs out. [Controls](docs/help/en/getting-started.md).

**WASD** pohyb / move · **C** dřep / crouch · **E** použít / use · **F** světlo / light · **P** pauza / pause · **G** grafika / graphics · **I** výkon / stats

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Aktuální vývojová verze 0.2.0: trasa 67,6 m, dóm, ventilace, karta a výtah. `npm ci && npm test && npm run build` vytvoří `dist/index.html` pro Cloudflare Workers Static Assets i `dist/Jeskyne-0.2.0.html` pro offline hraní. R mění režim svítilny. Starší výše uvedený návod platí pro 0.1.0.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

Nové tři nezávislé procedurální mapy: prachová podlaha s vyšlapaným středem a mokrými fleky, vrstvené stěny s geologickými zónami, chladný vlhký strop. Váhy materiálu jsou atributem geometrie; dno je zploštělé, strop má výčnělky mimo nízké průlezy. Suť je členěna do prostorových segmentů. Jemný režim G přidává částice prachu a kapek; zvuk kapání v mokrých úsecích je syntetický. Předchozí herní pravidla zůstávají. Mokré plochy jsou shaderový efekt, nikoli fyzická voda nebo skutečné odrazy. Výstup: dist/index.html nebo dist/Jeskyne-0.3.0.html.

ChatGPT · 2026-12-29 · 0.3.0


## 0.4.0 — 2026-12-29

0.4.0: fotografické CC0 mapy Poly Haven rock_ground, rock_face_03 a dark_rock, šest JPG 1K (barva a OpenGL normála pro každou zónu). Build stahuje a kontroluje soubory, vypisuje SHA256 a vkládá je přímo do samostatného HTML. Žádné externí požadavky při hraní. Hra čeká na všech šest map; selhání je zobrazeno a nespouští neotexturovanou scénu. T přepíná nezastíněný diagnostický pohled; indikátor 6/6 potvrzuje dekódování, nikoli kvalitu obrazu. Vizuální ověření GPU zůstává nutné.

ChatGPT · 2026-12-29 · 0.4.0
