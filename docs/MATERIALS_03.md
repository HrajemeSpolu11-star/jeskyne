# Materiály 0.3.0 — 2026-12-31
Autor integrace: ChatGPT.

Deset skutečných CC0 materiálů, barva a OpenGL normála, z Poly Haven přes připnutý mirror The Lost Storm (commit b4c23648723b07ea745545d5d6b9ba3b50126346). Zdrojový manifest je `assets/materials.json`. Mapy se stáhnou během sestavení; ověřuje se WebP kontejner a velikost. Hra je poté servíruje lokálně, bez externího runtime CDN. Výchozí fototextury jsou v prohlížeči výtvarně zjemněny a barevně sjednoceny; nejsou to původně ručně malované textury. Původní kreslené materiály StylizedTextures.com byly dostupné v Google Drive složkách, nikoli ověřenými přímými soubory; nebyly integrovány. Žádné procedurální imitace dlažby v hlavních materiálech.

- wet_rock — Dimitrios Savva, [Poly Haven](https://polyhaven.com/a/seaside_rock), CC0 1.0
- dark_stone — Amal Kumar, [Poly Haven](https://polyhaven.com/a/dark_rock_02), CC0 1.0
- lichen_rock — Rico Cilliers, [Poly Haven](https://polyhaven.com/a/lichen_rock), CC0 1.0
- moss_rock — Rob Tuytel, [Poly Haven](https://polyhaven.com/a/mossy_rock), CC0 1.0
- cave_mud — eye-candy.xyz, [Poly Haven](https://polyhaven.com/a/mud_forest), CC0 1.0
- grit — Amal Kumar, [Poly Haven](https://polyhaven.com/a/gravel_stones), CC0 1.0
- pebbles — Amal Kumar, [Poly Haven](https://polyhaven.com/a/dry_river_pebbles), CC0 1.0
- dirt — Rob Tuytel, [Poly Haven](https://polyhaven.com/a/brown_mud_rocks_01), CC0 1.0
- mud — Rob Tuytel, [Poly Haven](https://polyhaven.com/a/brown_mud_03), CC0 1.0
- trail — Amal Kumar, [Poly Haven](https://polyhaven.com/a/rocky_trail_02), CC0 1.0

Plynulé analytické normály profilu, triplanární prolínání barev, normálové mapy v UV, méně přečnívajících balvanů. Normal mapy zatím nejsou triplanární. Výtvarný výsledek a GPU shader vyžadují browser test. Původní dokumentace zachována.
