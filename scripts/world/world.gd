extends Node3D
## Deterministic bounded prototype; no online services or imported assets.
const Paint = preload("res://scripts/art/paint.gd")
const WATER = preload("res://shaders/water.gdshader")
const WORLD_SEED: int = 72616
const CABIN := Vector3(5.5, 0, -10.5)
const GATHER_RADIUS: float = 2.8
var rng := RandomNumberGenerator.new()
var paint = Paint.new()
var resources: Array[Dictionary] = []
var campfires: Array[Vector3] = []
var wood: int = 0
var stones: int = 0
var message: String = "Prozkoumej údolí a nasbírej dřevo a kámen."
var message_time: float = 6.0
@onready var terrain: Node3D = $Terrain
@onready var scenery: Node3D = $Scenery
@onready var player = $Player
@onready var hud = $HUD

static func river_x(z: float) -> float:
	return -20.0 + 2.1 * sin(z * 0.13)

static func path_x(z: float) -> float:
	return 2.0 + 2.4 * sin(-z * 0.11)

static func height_at(x: float, z: float) -> float:
	var hills: float = 0.42 + sin(x * 0.13) * cos(z * 0.15) * 0.44 + sin(z * 0.24 + x * 0.08) * 0.16
	var river_cut: float = 1.65 * (1.0 - smoothstep(1.8, 4.1, absf(x - river_x(z))))
	return hills - river_cut

func _ready() -> void:
	rng.seed = WORLD_SEED
	_build_lighting()
	_build_terrain()
	_build_river()
	_build_cabin()
	_build_cave_landmark()
	_build_forest()
	_build_grass()
	_build_mountains()
	player.spawn_point = Vector3(0, height_at(0, 12) + 0.16, 12)
	player.global_position = player.spawn_point
	player.interact_requested.connect(_on_interact)
	player.craft_requested.connect(_on_craft)

func _process(delta: float) -> void:
	message_time = maxf(0.0, message_time - delta)
	var index: int = nearest_resource(player.global_position)
	var prompt: String = ""
	if index >= 0:
		var item: Dictionary = resources[index]
		prompt = "E — sesbírat " + ("dřevo" if item["kind"] == "wood" else "kámen")
	hud.update_status(wood, stones, prompt, message if message_time > 0.0 else "")

func _build_lighting() -> void:
	var sky_material := ProceduralSkyMaterial.new()
	sky_material.sky_top_color = Color("#6699c7")
	sky_material.sky_horizon_color = Color("#d0d5c6")
	sky_material.ground_bottom_color = Color("#5d6651")
	sky_material.ground_horizon_color = Color("#c4c9b5")
	var sky := Sky.new()
	sky.sky_material = sky_material
	var env := Environment.new()
	env.background_mode = Environment.BG_SKY
	env.sky = sky
	env.ambient_light_source = Environment.AMBIENT_SOURCE_COLOR
	env.ambient_light_color = Color("#cad4dd")
	env.ambient_light_energy = 0.55
	var world_env := WorldEnvironment.new()
	world_env.environment = env
	add_child(world_env)
	var sun := DirectionalLight3D.new()
	sun.rotation_degrees = Vector3(-55, -34, 0)
	sun.light_color = Color("#ffdfae")
	sun.light_energy = 1.15
	sun.shadow_enabled = true
	add_child(sun)

func _ground_color(x: float, z: float) -> Color:
	var green := Color("#82964e").lerp(Color("#b3b56a"), 0.5 + 0.5 * sin(x * 0.41 + z * 0.28))
	var distance: float = absf(x - path_x(z))
	var trail: float = 1.0 - smoothstep(0.9, 2.05, distance)
	var shore: float = 1.0 - smoothstep(2.6, 4.0, absf(x - river_x(z)))
	return green.lerp(Color("#b58a58"), maxf(trail, shore))

func _ground_vertex(st: SurfaceTool, x: float, z: float) -> void:
	st.set_color(_ground_color(x, z))
	st.set_uv(Vector2(x, z) * 0.29)
	st.add_vertex(Vector3(x, height_at(x, z), z))

func _build_terrain() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	st.set_smooth_group(-1)
	for z in range(-35, 35):
		for x in range(-35, 35):
			_ground_vertex(st, x, z)
			_ground_vertex(st, x+1, z)
			_ground_vertex(st, x+1, z+1)
			_ground_vertex(st, x, z)
			_ground_vertex(st, x+1, z+1)
			_ground_vertex(st, x, z+1)
	st.generate_normals()
	var mesh := st.commit()
	var mat := paint.material(Color.WHITE, "ground").duplicate() as StandardMaterial3D
	mat.vertex_color_use_as_albedo = true
	var view := paint.piece(terrain, mesh, mat, Vector3.ZERO)
	view.name = "GroundMesh"
	var body := StaticBody3D.new()
	var shape := CollisionShape3D.new()
	shape.shape = mesh.create_trimesh_shape()
	body.add_child(shape)
	terrain.add_child(body)

func _build_river() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for z in range(-35,35):
		var a := Vector3(river_x(z)-2.5, -0.26, z)
		var b := Vector3(river_x(z)+2.5, -0.26, z)
		var c := Vector3(river_x(z+1)+2.5, -0.26, z+1)
		var d := Vector3(river_x(z+1)-2.5, -0.26, z+1)
		for p in [a,b,c,a,c,d]:
			st.set_uv(Vector2(p.x, p.z) * 0.30)
			st.add_vertex(p)
	st.generate_normals()
	var mat := ShaderMaterial.new()
	mat.shader = WATER
	paint.piece(terrain, st.commit(), mat, Vector3.ZERO)

func _collider(parent: Node3D, size: Vector3, at: Vector3) -> void:
	var body := StaticBody3D.new()
	body.position = at
	var shape := CollisionShape3D.new()
	var box := BoxShape3D.new()
	box.size = size
	shape.shape = box
	body.add_child(shape)
	parent.add_child(body)

func _on_ground(x: float, z: float) -> Vector3:
	return Vector3(x, height_at(x,z), z)

func _build_cabin() -> void:
	var cabin := Node3D.new()
	cabin.name = "CabinExterior"
	cabin.position = _on_ground(CABIN.x, CABIN.z)
	scenery.add_child(cabin)
	var planks = paint.material(Color("#89613e"), "wood")
	var beam = paint.material(Color("#513520"), "wood")
	var roof = paint.material(Color("#53616a"), "stone")
	var glass = paint.material(Color("#ffc36b")).duplicate() as StandardMaterial3D
	glass.emission_enabled = true
	glass.emission = Color("#ffa34c")
	glass.emission_energy_multiplier = 0.35
	var foundation = paint.material(Color("#77766b"), "stone")
	paint.box(cabin, Vector3(5.8,0.42,5.1), Vector3(0,0.1,0), foundation)
	paint.box(cabin, Vector3(5.4,2.7,4.6), Vector3(0,1.53,0), planks)
	_collider(cabin, Vector3(5.6,3.0,4.8), Vector3(0,1.4,0))
	for x in range(-5,6):
		paint.box(cabin, Vector3(0.035,2.62,0.045), Vector3(float(x)*0.47,1.53,2.325), beam)
	for x in [-2.64,2.64]:
		paint.box(cabin,Vector3(0.18,2.9,0.22),Vector3(x,1.55,2.35),beam)
	paint.box(cabin,Vector3(1.03,1.9,0.14),Vector3(0,1.16,2.38),beam)
	paint.box(cabin,Vector3(0.82,1.72,0.12),Vector3(0,1.16,2.46),planks)
	paint.stone(cabin,Vector3(0.31,1.08,2.56),Vector3(0.045,0.045,0.045),beam)
	for x in [-1.76,1.76]:
		paint.box(cabin,Vector3(0.96,1.04,0.14),Vector3(x,1.62,2.38),beam)
		paint.box(cabin,Vector3(0.77,0.83,0.15),Vector3(x,1.62,2.46),glass)
		paint.box(cabin,Vector3(0.075,0.89,0.18),Vector3(x,1.62,2.51),beam)
		paint.box(cabin,Vector3(0.86,0.075,0.18),Vector3(x,1.62,2.51),beam)
	# Chunky sloped roof panels and simple gable silhouette.
	paint.box(cabin,Vector3(3.2,0.26,5.6),Vector3(-1.36,3.49,0),roof,Vector3(0,0,28))
	paint.box(cabin,Vector3(3.2,0.26,5.6),Vector3(1.36,3.49,0),roof,Vector3(0,0,-28))
	paint.box(cabin,Vector3(0.24,0.27,5.7),Vector3(0,4.20,0),beam)
	var gable := PrismMesh.new()
	gable.size = Vector3(5.4,1.42,4.5)
	paint.piece(cabin,gable,planks,Vector3(0,3.38,0))
	paint.box(cabin,Vector3(0.8,1.3,0.8),Vector3(1.6,4.05,-1.15),foundation)
	paint.box(cabin,Vector3(0.98,0.20,0.98),Vector3(1.6,4.77,-1.15),roof)
	# Porch and timber stack.
	paint.box(cabin,Vector3(3.15,0.25,1.2),Vector3(0,0.14,2.95),planks)
	paint.box(cabin,Vector3(3.4,0.18,1.6),Vector3(0,2.61,2.85),roof,Vector3(8,0,0))
	for x in [-1.45,1.45]:
		paint.box(cabin,Vector3(0.15,2.43,0.15),Vector3(x,1.35,3.44),beam)
	for i in range(5):
		paint.box(cabin,Vector3(0.85,0.19,0.20),Vector3(3.08,0.14+i*0.19,1.0),planks)

func _build_cave_landmark() -> void:
	var landmark := Node3D.new()
	landmark.name = "CaveLandmarkDecorative"
	landmark.position = _on_ground(20.0,-17.5)
	scenery.add_child(landmark)
	var rock = paint.material(Color("#767b73"), "stone")
	var shadow = paint.material(Color("#252b29"))
	paint.stone(landmark,Vector3(0,1.65,0),Vector3(3.1,2.35,2.2),rock)
	paint.stone(landmark,Vector3(0,0.95,1.85),Vector3(1.35,1.42,0.48),shadow)
	paint.stone(landmark,Vector3(-1.7,0.8,1.4),Vector3(1.0,1.35,1.0),rock,Vector3(15,35,0))
	paint.stone(landmark,Vector3(1.7,0.9,1.4),Vector3(1.1,1.4,1.2),rock,Vector3(-8,-20,0))
	paint.stone(landmark,Vector3(0,2.75,1.0),Vector3(2.2,0.85,1.4),rock)
	_collider(landmark,Vector3(5.0,3.2,3.6),Vector3(0,1.5,0.5))

func _clear_for_prop(x: float, z: float, radius: float = 1.0) -> bool:
	if absf(x-river_x(z)) < 4.2 or absf(x-path_x(z)) < 2.2:
		return false
	if Vector2(x-CABIN.x,z-CABIN.z).length() < 5.8:
		return false
	if Vector2(x,z-12.0).length() < 4.0 or Vector2(x-20,z+17.5).length() < 4.6:
		return false
	for item in resources:
		var p: Vector3 = item["node"].position
		if Vector2(x-p.x,z-p.z).length() < radius:
			return false
	return true

func _build_forest() -> void:
	var trunk = paint.material(Color("#785337"), "wood")
	var leaf_colors: Array[Color] = [Color("#48683b"),Color("#638344"),Color("#77944b")]
	var stone_colors: Array[Color] = [Color("#84847a"),Color("#747c7c"),Color("#99958a")]
	var count: int = 0
	for attempt in range(400):
		if count >= 55:
			break
		var x: float = rng.randf_range(-32.0,32.0)
		var z: float = rng.randf_range(-32.0,32.0)
		if not _clear_for_prop(x,z,2.6):
			continue
		var root := Node3D.new()
		root.name = "Pine"
		root.position = _on_ground(x,z)
		scenery.add_child(root)
		var s: float = rng.randf_range(0.72,1.36)
		paint.cone(root,0.34*s,0.20*s,3.0*s,Vector3(0,1.5*s,0),trunk,7)
		for i in range(3):
			var size: float = (1.78-float(i)*0.38)*s
			var mat = paint.material(leaf_colors[i], "leaf")
			var tier = paint.cone(root,size,0.07*s,2.3*s,Vector3(0,(2.3+float(i)*1.0)*s,0),mat,7)
			tier.rotation.y = rng.randf_range(0,TAU)
		_collider(root,Vector3(0.70*s,3.0*s,0.70*s),Vector3(0,1.5*s,0))
		resources.append({"node":root,"kind":"wood","remaining":3})
		count += 1
	count = 0
	for attempt in range(160):
		if count >= 23:
			break
		var x: float = rng.randf_range(-32,32)
		var z: float = rng.randf_range(-32,32)
		if not _clear_for_prop(x,z,2.0):
			continue
		var root := Node3D.new()
		root.name = "Boulder"
		root.position = _on_ground(x,z)
		scenery.add_child(root)
		var s: float = rng.randf_range(0.55,1.15)
		var mat = paint.material(stone_colors[count%stone_colors.size()], "stone")
		paint.stone(root,Vector3(0,s*0.55,0),Vector3(s,s*0.72,s*0.82),mat,Vector3(15,rng.randf_range(0,360),12))
		paint.stone(root,Vector3(-s*0.20,s*0.98,-s*0.13),Vector3(s*0.58,s*0.14,s*0.45),paint.material(Color("#75884d"),"leaf"))
		_collider(root,Vector3(s*1.35,s*1.15,s*1.20),Vector3(0,s*0.55,0))
		resources.append({"node":root,"kind":"stone","remaining":2})
		count += 1

func _build_grass() -> void:
	var st := SurfaceTool.new()
	st.begin(Mesh.PRIMITIVE_TRIANGLES)
	for i in range(3):
		var angle: float = float(i) * PI / 3.0
		var axis := Vector3(cos(angle),0,sin(angle))
		st.set_color(Color("#586e36"))
		st.add_vertex(axis * -0.10)
		st.set_color(Color("#586e36"))
		st.add_vertex(axis * 0.10)
		st.set_color(Color("#b2bc64"))
		st.add_vertex(Vector3(0.045,0.32+float(i)*0.06,0.03))
	st.generate_normals()
	var grass := st.commit()
	var mat := StandardMaterial3D.new()
	mat.vertex_color_use_as_albedo = true
	mat.cull_mode = BaseMaterial3D.CULL_DISABLED
	mat.roughness = 1.0
	var positions: Array[Vector3] = []
	for attempt in range(2300):
		if positions.size() >= 1050:
			break
		var x: float = rng.randf_range(-33,33)
		var z: float = rng.randf_range(-33,33)
		if absf(x-path_x(z)) < 1.45 or absf(x-river_x(z)) < 3.3:
			continue
		if Vector2(x-CABIN.x,z-CABIN.z).length() < 4.3:
			continue
		positions.append(_on_ground(x,z))
	var batch := MultiMesh.new()
	batch.transform_format = MultiMesh.TRANSFORM_3D
	batch.mesh = grass
	batch.instance_count = positions.size()
	for i in range(positions.size()):
		var scale_value: float = rng.randf_range(0.65,1.50)
		var basis := Basis(Vector3.UP,rng.randf_range(0,TAU)).scaled(Vector3.ONE*scale_value)
		batch.set_instance_transform(i,Transform3D(basis,positions[i]))
	var view := MultiMeshInstance3D.new()
	view.name = "GrassBatch"
	view.multimesh = batch
	view.material_override = mat
	view.cast_shadow = GeometryInstance3D.SHADOW_CASTING_SETTING_OFF
	scenery.add_child(view)

func _build_mountains() -> void:
	var rock = paint.material(Color("#6d8280"),"stone")
	var snow = paint.material(Color("#d9ddd5"),"stone")
	for i in range(9):
		var x: float = -54.0 + i*13.0
		var z: float = -51.0-rng.randf_range(0,12)
		var h: float = rng.randf_range(12,24)
		paint.cone(scenery,12.0,0.0,h,Vector3(x,h*0.5-2,z),rock,6)
		paint.cone(scenery,3.9,0.0,h*0.34,Vector3(x,h*0.83-1.95,z),snow,6)

func nearest_resource(origin: Vector3) -> int:
	var best: int = -1
	var closest: float = GATHER_RADIUS
	for i in range(resources.size()):
		var p: Vector3 = resources[i]["node"].global_position
		var dist: float = origin.distance_to(p)
		if dist < closest:
			closest = dist
			best = i
	return best

func gather_at(origin: Vector3) -> bool:
	var index: int = nearest_resource(origin)
	if index < 0:
		return false
	var item: Dictionary = resources[index]
	if item["kind"] == "wood":
		wood += 1
		message = "+1 dřevo"
	else:
		stones += 1
		message = "+1 kámen"
	item["remaining"] = int(item["remaining"])-1
	message_time = 2.0
	if item["remaining"] <= 0:
		var node: Node3D = item["node"]
		resources.remove_at(index)
		node.queue_free()
	return true

func _on_interact() -> void:
	if not gather_at(player.global_position):
		message = "Přibliž se ke stromu nebo kameni."
		message_time = 2.5

func build_campfire(at: Vector3) -> bool:
	if wood < 3 or stones < 2 or campfires.size() >= 12:
		return false
	if absf(at.x)>30 or absf(at.z)>30 or absf(at.x-river_x(at.z))<4.2:
		return false
	if Vector2(at.x-CABIN.x,at.z-CABIN.z).length()<4.3 or Vector2(at.x-20,at.z+17.5).length()<4.0:
		return false
	for item in resources:
		var p: Vector3 = item["node"].global_position
		if Vector2(at.x-p.x,at.z-p.z).length()<1.6:
			return false
	for p in campfires:
		if Vector2(at.x-p.x,at.z-p.z).length()<2.0:
			return false
	var root := Node3D.new()
	root.name = "Campfire"
	root.position = _on_ground(at.x,at.z)
	scenery.add_child(root)
	var rock = paint.material(Color("#77776b"),"stone")
	var log = paint.material(Color("#64432d"),"wood")
	for i in range(8):
		var a: float = float(i)*TAU/8
		paint.stone(root,Vector3(cos(a)*0.48,0.11,sin(a)*0.48),Vector3(0.18,0.15,0.17),rock)
	paint.box(root,Vector3(0.68,0.13,0.14),Vector3(0,0.15,0),log,Vector3(0,35,0))
	paint.box(root,Vector3(0.68,0.13,0.14),Vector3(0,0.21,0),log,Vector3(0,-35,0))
	var flame := StandardMaterial3D.new()
	flame.albedo_color = Color("#ffaf41")
	flame.emission_enabled = true
	flame.emission = Color("#ff7421")
	paint.cone(root,0.22,0.0,0.54,Vector3(0,0.43,0),flame,5)
	var light := OmniLight3D.new()
	light.position.y = 0.72
	light.light_color = Color("#ffad60")
	light.light_energy = 1.5
	light.omni_range = 5.0
	root.add_child(light)
	campfires.append(root.position)
	wood -= 3
	stones -= 2
	return true

func _on_craft() -> void:
	var target: Vector3 = player.global_position + player.facing()*1.8
	if build_campfire(target):
		message = "Ohniště vytvořeno."
	elif wood < 3 or stones < 2:
		message = "Potřebuješ 3 dřeva a 2 kameny."
	else:
		message = "Na tomto místě nelze postavit další ohniště."
	message_time = 3.0
