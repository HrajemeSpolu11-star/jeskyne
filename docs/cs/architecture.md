# Architektura
Hlavní scéna scenes/main.tscn obsahuje uzly Terrain, Scenery, Player a HUD. World.gd sestavuje scénu při startu se seedem 72616. Terén je triangulovaná síť s výškovou funkcí a kolizním tvarem. Scenérie používá nízkopolygonální primitiva, materiály a omezenou dávku MultiMesh trávy. Kamera je SpringArm3D, hráč CharacterBody3D. Vstupy se registrují při startu hráče. Paint.gd kešuje procedurální textury a materiály. Vodní shader animuje barvu, nikoli fyziku.

Sběr je lokální podle vzdálenosti, zásoby jsou konečné. Ohniště spotřebuje 3 dřeva a 2 kameny; umístění je omezeno hranicí, řekou, stavbami, surovinami a dalšími ohništi. Žádný save/load ani multiplayer. Kolizní srub a jeskynní vstup jsou dekorativní exteriéry. Řeka nemá plavání ani poškození. Postava je složená z primitiv bez rig animace. Nejde o finální výtvarnou kvalitu. Vše ověřit v Godotu před vydáním.

ChatGPT (OpenAI), 30. 12. 2026.
