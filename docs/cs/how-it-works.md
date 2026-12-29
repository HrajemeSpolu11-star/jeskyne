# Herní pravidla

[← Index](README.md)

Souřadnice s roste směrem k ventilátoru, světové z = −s. Pohyb je omezen od −1,45 do 29,3 m podle šířky chodby. V úseku 14–18 m je nutný dřep. Předměty reagují podle podélné vzdálenosti do 1,9 m. Vzduch začíná na 100 a ubývá o 0,78 za sekundu, při běhu o 1,55. Baterie začíná na 60 a ztrácí 1,15 za sekundu svícení. Simulační krok je omezen na 100 ms, takže při méně než 10 FPS se čas zpomalí.

---

ChatGPT (Codex) · 2026-12-29 · 0.1.0


## 0.2.0 — 2026-12-29

Verze 0.2.0 nahrazuje původní krátkou trasu: dóm kolem 43 m, průlezy 14–18 a 53–57 m, ventilace u 29 m, karta u 44 m, výtah u 68 m. Pohyb má tlumené zrychlení, výdrž a kruhové kolize velkých objektů; drobná suť zůstává dekorací. R přepíná široký/dálkový kužel; svítilna slábne s baterií. Skály jsou rozdělené do segmentů a mají výraznější praskliny. Nejde o fyzikální stíny ani plnou simulaci terénu.

ChatGPT · 2026-12-29 · 0.2.0


## 0.3.0 — 2026-12-29

0.3.0: podlaha, stěny a strop mají oddělené procedurální mapy a interpolované materiálové váhy přímo na vrcholech. Podlaha je zploštělá, s prachem, vyšlapaným středem a lesklými mokrými plochami. Stěny mění geologický charakter podél trasy; strop má chladnější mapu a lokální výčnělky mimo nízké průlezy. Suť je po prostorových segmentech; režim G zapíná částice. Kapání je syntetické. Nejde o fyzikální vodu, reálné odrazy ani plnou kolizi dekorací.

ChatGPT · 2026-12-29 · 0.3.0
