extends SceneTree
## Run: godot --headless --path . --script res://tests/smoke.gd
var failures: int = 0
func _initialize() -> void:
	call_deferred("_run")

func check(condition: bool, label: String) -> void:
	if not condition:
		push_error("FAIL: "+label)
		failures += 1
	else:
		print("PASS: "+label)

func _run() -> void:
	var packed = load("res://scenes/main.tscn")
	if packed == null:
		push_error("Main scene did not load")
		quit(1)
		return
	var world = packed.instantiate()
	root.add_child(world)
	await process_frame
	check(world.resources.size() >= 30,"seeded resources")
	check(world.get_node("Terrain/GroundMesh").mesh != null,"terrain geometry")
	check(world.get_node("Player/CameraYaw/Pitch/SpringArm3D/Camera3D").current,"active camera")
	check(world.wood == 0 and world.stones == 0,"initial inventory")
	check(not world.gather_at(Vector3(100,0,100)),"out-of-range gather rejected")
	check(not world.build_campfire(Vector3(0,0,8)),"crafting rejects insufficient resources")
	if not world.resources.is_empty():
		var item: Dictionary = world.resources[0]
		var point: Vector3 = item["node"].global_position
		check(world.gather_at(point),"nearby gathering succeeds")
		check(world.wood + world.stones == 1,"gather increments exactly one item")
	world.wood = 3
	world.stones = 2
	check(world.build_campfire(Vector3(0,0,12)),"valid campfire placement")
	check(world.wood == 0 and world.stones == 0,"craft consumes materials")
	check(world.campfires.size() == 1,"one placed campfire")
	world.wood = 3
	world.stones = 2
	check(not world.build_campfire(Vector3(0,0,12)),"overlap rejected")
	world.queue_free()
	await process_frame
	quit(1 if failures else 0)
