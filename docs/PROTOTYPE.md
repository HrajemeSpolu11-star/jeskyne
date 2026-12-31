# Prototyp 0.1.0 — 2026-12-31
Autor implementace: ChatGPT.

## Rozsah
Hra pro desktopový webový prohlížeč s WebGL 2. Hráč se probouzí před zavalenou cestou, projde jediným organickým tunelem a interaguje s krystalem. Jde o první samostatnou kapitolu, nikoli hotovou hru. Délka modelované jeskyně 84 m, průchozí úsek přibližně 78 m.

## Architektura
- world.js: deterministický průřez, střednice, podlaha, omezení pohybu, seed.
- art.js: triangulovaná síť, procedurální malované textury na Canvas 2D, dekorace, osvětlení.
- main.js: WebGL, vstup, pohyb, kamera, pauza, konec kapitoly.
- Statická distribuce v dist; Three.js se kopíruje lokálně včetně licence, žádné runtime CDN.
- Kolize jsou konzervativní koridorové omezení, nikoli plná fyzika. Dekorace jsou převážně mimo koridor; nemají individuální kolizní tělesa.
- Nepřebíráme kód ani assety z externích jeskynních projektů. Three.js MIT, ostatní geometrie a textury vytvořeny pro prototyp.

## Ověření
npm test ověřuje matematiku světa, hranice, průchodnost a determinismus. npm run build připraví distribuci. Ručně ověřit v Chrome/Firefox/Edge: start, rozhlížení, WASD, zával, stěny, Shift, F, Escape, E u minerálu, restart, změna rozlišení. Grafická kvalita, FPS a funkčnost GPU vyžadují reálný browser test; v této změně nejsou doložené.

## Další etapa
Ruční výtvarný atlas, detailnější geologie, audio, plné kolize, další místnosti, přístupnost a výkonové měření. Bez změny main do výslovného schválení.
