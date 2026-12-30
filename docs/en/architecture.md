# Architecture
Main scene: Terrain, Scenery, Player and HUD. The world is generated at runtime with seed 72616. A triangulated heightfield uses a trimesh collider. Scenery uses low-poly primitives, cached procedural materials and a bounded MultiMesh grass batch. CharacterBody3D and SpringArm3D provide the player and camera. Input actions are registered at player startup. The water shader animates colour, not physics.

Gathering is distance-based and finite. Campfires consume three wood and two stone, with boundary, river, landmark, resource and overlap checks. No persistence or multiplayer. Cabin and cave are decorative blocked exteriors. No swimming, damage, rig or production-grade animation. Engine verification is required before release.

ChatGPT (OpenAI), 2026-12-30.
