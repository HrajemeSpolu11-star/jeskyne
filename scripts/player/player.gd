extends CharacterBody3D

signal interact_requested
signal craft_requested
const Paint = preload("res://scripts/art/paint.gd")
const WALK_SPEED: float = 4.2
const RUN_SPEED: float = 6.8
const JUMP_SPEED: float = 4.6
const GRAVITY: float = 12.0
var spawn_point := Vector3(0, 1, 12)
var yaw: float = 0.0
var pitch: float = -0.26
var walk_clock: float = 0.0
var paint = Paint.new()
@onready var visual: Node3D = $Visual
@onready var camera_yaw: Node3D = $CameraYaw
@onready var camera_pitch: Node3D = $CameraYaw/Pitch
@onready var arm: SpringArm3D = $CameraYaw/Pitch/SpringArm3D

func _ready() -> void:
	_bind("move_forward", KEY_W)
	_bind("move_back", KEY_S)
	_bind("move_left", KEY_A)
	_bind("move_right", KEY_D)
	_bind("sprint", KEY_SHIFT)
	_bind("jump", KEY_SPACE)
	_bind("interact", KEY_E)
	_bind("craft", KEY_C)
	arm.add_excluded_object(get_rid())
	_build_character()
	if DisplayServer.get_name() != "headless":
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED

func _bind(action: StringName, key: Key) -> void:
	if not InputMap.has_action(action):
		InputMap.add_action(action)
	var ev := InputEventKey.new()
	ev.physical_keycode = key
	if not InputMap.action_has_event(action, ev):
		InputMap.action_add_event(action, ev)

func _unhandled_input(event: InputEvent) -> void:
	if event.is_action_pressed("ui_cancel"):
		Input.mouse_mode = Input.MOUSE_MODE_VISIBLE
		return
	if event is InputEventMouseButton and event.pressed and event.button_index == MOUSE_BUTTON_LEFT:
		Input.mouse_mode = Input.MOUSE_MODE_CAPTURED
	if Input.mouse_mode != Input.MOUSE_MODE_CAPTURED:
		return
	if event is InputEventMouseMotion:
		yaw -= event.relative.x * 0.003
		pitch = clampf(pitch - event.relative.y * 0.003, -0.95, 0.28)
		camera_yaw.rotation.y = yaw
		camera_pitch.rotation.x = pitch
	if event.is_action_pressed("interact") and not event.is_echo():
		interact_requested.emit()
	if event.is_action_pressed("craft") and not event.is_echo():
		craft_requested.emit()

func _physics_process(delta: float) -> void:
	var move := Vector2.ZERO
	if Input.mouse_mode == Input.MOUSE_MODE_CAPTURED:
		move = Input.get_vector("move_left", "move_right", "move_forward", "move_back")
	var direction := Vector3(move.x, 0, move.y).rotated(Vector3.UP, yaw)
	var speed: float = RUN_SPEED if Input.is_action_pressed("sprint") else WALK_SPEED
	velocity.x = move_toward(velocity.x, direction.x * speed, 24.0 * delta)
	velocity.z = move_toward(velocity.z, direction.z * speed, 24.0 * delta)
	if not is_on_floor():
		velocity.y -= GRAVITY * delta
	elif Input.mouse_mode == Input.MOUSE_MODE_CAPTURED and Input.is_action_just_pressed("jump"):
		velocity.y = JUMP_SPEED
	move_and_slide()
	if direction.length_squared() > 0.015:
		visual.rotation.y = lerp_angle(visual.rotation.y, atan2(-direction.x, -direction.z), minf(1.0, delta * 12.0))
		walk_clock += delta * speed * 2.8
		visual.position.y = absf(sin(walk_clock)) * 0.045 if is_on_floor() else 0.0
	else:
		visual.position.y = move_toward(visual.position.y, 0.0, delta)
	if global_position.y < -10.0 or absf(global_position.x) > 34.0 or absf(global_position.z) > 34.0:
		global_position = spawn_point
		velocity = Vector3.ZERO

func facing() -> Vector3:
	return -visual.global_transform.basis.z.normalized()

func _build_character() -> void:
	var tunic = paint.material(Color("#b8a17b"), "cloth")
	var pants = paint.material(Color("#514c3b"), "cloth")
	var boot = paint.material(Color("#49301f"), "wood")
	var skin = paint.material(Color("#d7a375"))
	var hair = paint.material(Color("#57351e"), "wood")
	var pack = paint.material(Color("#875638"), "wood")
	var scarf = paint.material(Color("#a54d35"), "cloth")
	for side in [-1, 1]:
		var x: float = float(side) * 0.14
		paint.box(visual, Vector3(0.20, 0.42, 0.20), Vector3(x, 0.40, 0), pants)
		paint.box(visual, Vector3(0.23, 0.18, 0.34), Vector3(x, 0.11, -0.04), boot)
		paint.box(visual, Vector3(0.17, 0.42, 0.19), Vector3(float(side)*0.32, 0.93, 0), tunic, Vector3(0, 0, float(side)*-8.0))
		paint.stone(visual, Vector3(float(side)*0.35, 0.70, 0), Vector3(0.095, 0.12, 0.09), skin)
	paint.box(visual, Vector3(0.48, 0.49, 0.30), Vector3(0, 0.95, 0), tunic)
	paint.box(visual, Vector3(0.46, 0.12, 0.34), Vector3(0, 0.72, 0), boot)
	paint.stone(visual, Vector3(0, 1.42, 0), Vector3(0.25, 0.27, 0.24), skin)
	paint.stone(visual, Vector3(0, 1.54, 0.045), Vector3(0.27, 0.16, 0.25), hair)
	paint.box(visual, Vector3(0.40, 0.13, 0.36), Vector3(0, 1.23, 0), scarf)
	paint.box(visual, Vector3(0.39, 0.48, 0.23), Vector3(0, 0.98, 0.25), pack)
	paint.box(visual, Vector3(0.44, 0.12, 0.25), Vector3(0, 1.26, 0.25), tunic)
	for side in [-1, 1]:
		paint.box(visual, Vector3(0.055, 0.47, 0.04), Vector3(float(side)*0.16, 0.99, -0.17), pack)
