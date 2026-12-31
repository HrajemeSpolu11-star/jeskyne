# Opravy 0.7.1 — 2026-12-31
Autor: ChatGPT. Zachována předchozí dokumentace a 84m trasa.

Oprava deformace UV: čtyři vzorky (tři projekce jediného skalního materiálu a samostatná podlaha), skalní textura ve světovém měřítku 0,31 opakování/m. Originální kreslené mapy ponechány, barevně utlumeny; odstraněno chaotické prolínání dvou skalních map. Neutrálnější baterka, nižší expozice, tmavší záhyby. Odstraněny nepodložené stěnové modely, dekorace mají kontrolu devíti bodů půdorysu, maximální rozdíl výšek, světlou výšku a rozestupy; při nevyhovění se objekt nepřidá. Velké nové dekorace mají konzervativní kruhovou kolizi; nejde o přesnou mesh fyziku. Test půdorysů a centrální průchodnosti proveden v JS. GPU výsledek není bez browser testu potvrzen.
