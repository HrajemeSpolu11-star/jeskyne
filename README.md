# jeskyne

## Prototyp 0.1.0 — Pod kamenem

Kreslená low-poly průzkumná hra z první osoby v Three.js. Probudíš se v jeskyni, za tebou je zavalený průchod, před tebou jediný tunel. Najdi zářící minerál.

Vyžaduje Node.js 20+ (pouze příprava projektu), moderní desktopový prohlížeč s WebGL 2, klávesnici a myš.

```sh
npm install
npm test
npm run build
npm start
```

Otevři http://127.0.0.1:4173. Pro statický hosting použij složku dist po sestavení; není potřeba aplikační server ani účet. Three.js je lokální součást sestavení.

WASD pohyb, myš rozhlížení, Shift běh, F světlo, E interakce, Esc pauza. Po nalezení minerálu lze kapitolu restartovat.

[Technická dokumentace a stav ověření](docs/PROTOTYPE.md).

2026-12-31 — ChatGPT: první webový prototyp.

## Verze 0.2.0 — geologie a výtvarný průchod

Přepracované asymetrické průřezy, tři procedurální malované materiály, skalní vrstvy, instancované balvany, nové krápníky a krystaly. Hratelná kapitola i ovládání zachovány. Online: https://jeskyne.pages.dev

2026-12-31 — ChatGPT. Podrobnosti: [vizuální průchod](docs/VISUAL_PASS_02.md).

## Verze 0.3.0 — skutečné materiály

Deset materiálů Poly Haven CC0, 20 map, lokální WebP distribuce, triplanární barevné mapování a plynulé normály. Materiály se při sestavení stáhnou z připnutého zdroje. [Původ a licence](docs/MATERIALS_03.md).

## Verze 0.4.0 — geologický reliéf

Souvislý členitý skalní plášť, kolize odvozené z průřezů, plynulé prolínání podlahy, ukotvené dekorace. [Dokumentace](docs/GEOMETRY_04.md).

## Verze 0.5.0 — jedna komponovaná scéna

31 m přírodní vápencové jeskyně inspirované fotografiemi. Ručně určené průřezy, hranatá suť, skutečné stíny baterky, jediný průchod. [Dokumentace](docs/SCENE_05.md).

## Verze 0.6.0 — rozsah a výkon

84 m průzkumu, velké komory, kolizní pilíře, optimalizované vykreslování a měření FPS. [Dokumentace](docs/PERFORMANCE_06.md).

## Verze 0.7.0 — hororová atmosféra

Skutečné GLB assety, zvuk, scénické události a původní 84m průzkum. [Licence a dokumentace](docs/HORROR_07.md).

## 0.7.1 — oprava mapování a objektů

Triplanární mapování ve světových souřadnicích, neutrální barevnost, kontrolované umístění předmětů. [Záznam](docs/REPAIR_071.md).

## 0.8.0 — prostorová geologie

Skály, kořeny, krápníky a suť. [Záznam](docs/GEOLOGY_08.md).

## 0.9.0 — komponovaná hororová scéna

Skalní masivy, kořenové závěsy, krápníky, skutečné materiály a WebGL ověření. [Dokumentace](docs/SCENE_09.md).
