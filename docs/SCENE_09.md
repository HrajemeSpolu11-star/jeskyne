# 0.9.0 — komponovaná hororová scéna — 2026-12-31
Autor: ChatGPT. Předchozí dokumenty zůstávají.
61 komponovaných skalních masivů, z toho 45 napojených na stěny, 8 kořenových závěsů s pěti větvemi, 40 krápníkových útvarů a 448 kusů lokální suti. Dvě mokré plochy respektují podlahu. Masivy používají dvě původní malované materiálové rodiny a UV ve světovém měřítku; skupiny podle desetimetrových úseků, sloučená geometrie místo velkého počtu draw calls. 54 kolizních obálek; střední trasa 84 m ověřena. Konzervativní AABB nejsou přesná mesh fyzika. Scéna stále tvoří souvislou trasu s komorami, ne větvené bludiště. Upravené barevné podání, osvětlení a dosah. Původní zvuk a hlavní mechaniky zachovány. Přidán browser smoke test ve SwiftShader s šesti snímky z produkční scény; snímky se ukládají do CI artefaktu. Softwarové vykreslení není benchmark RTX 4070; výsledek workflow je nutné ověřit samostatně.

## Oprava testovacího prostředí 0.9.1
První GitHub běh: 11/11 Node testů a build prošly. Instalace Chromia na ubuntu-latest (26.04) selhala. QA přepnuto na ubuntu-24.04 a Playwright 1.56.1. Jde o vývojovou závislost pouze v CI. Herní geometrie beze změny. ChatGPT, 2026-12-31.
