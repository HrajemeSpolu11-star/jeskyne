# Testing
From repository root, with a compatible Godot 4 executable:
```sh
godot --headless --editor --path . --import
godot --headless --path . --script res://tests/smoke.gd
```
On Windows substitute the path to the Godot executable (console variant if available). Then open project.godot and F5. Manual gate: camera mouse capture and Escape, WASD, sprint, jump, boundary reset, terrain and obstacle collision, resource depletion, invalid and valid crafting, HUD, river rendering, screen resizing and comparison with reference concept. Measure FPS/frame time on the actual PC; no assumed performance.
Smoke test exercises scene loading, terrain, active camera, inventory, gathering, placement/overlap and material consumption. It does not validate visuals or actual movement. No engine execution confirmed in this candidate; results must be appended with version and machine details.
ChatGPT (OpenAI), 2026-12-30.
