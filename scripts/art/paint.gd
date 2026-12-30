extends RefCounted
## Repeatable, original procedural brush textures; no external image assets.
var textures: Dictionary = {}
var materials: Dictionary = {}

func texture(style: String) -> ImageTexture:
	if textures.has(style):
		return textures[style]
	var size: int = 128
	var img := Image.create(size, size, false, Image.FORMAT_RGBA8)
	for y in range(size):
		for x in range(size):
			var u: float = float(x) / size
			var v: float = float(y) / size
			var coarse: float = sin(TAU * (u * 3.0 + v * 2.0)) * sin(TAU * (v * 5.0 - u * 2.0))
			var fleck: float = sin(TAU * (u * 19.0 + v * 13.0)) * cos(TAU * (v * 17.0 - u * 7.0))
			var shade: float = 0.84 + coarse * 0.10 + fleck * 0.025
			match style:
				"wood":
					var grain: float = sin(TAU * (u * 11.0 + 0.20 * sin(TAU * v * 2.0)))
					shade = 0.80 + grain * 0.11 + coarse * 0.06 + fleck * 0.02
				"leaf":
					shade = 0.83 + sin(TAU * (u * 7.0 + v * 5.0)) * 0.08 + coarse * 0.07
				"stone":
					shade = 0.86 + coarse * 0.12 + fleck * 0.035
				"cloth":
					shade = 0.90 + fleck * 0.025 + coarse * 0.035
				_:
					pass
			shade = clampf(shade, 0.0, 1.0)
			img.set_pixel(x, y, Color(shade, shade, shade, 1.0))
	img.generate_mipmaps()
	var tex := ImageTexture.create_from_image(img)
	textures[style] = tex
	return tex

func material(tint: Color, style: String = "") -> StandardMaterial3D:
	var key: String = tint.to_html() + ":" + style
	if materials.has(key):
		return materials[key]
	var mat := StandardMaterial3D.new()
	mat.albedo_color = tint
	mat.roughness = 0.94
	if not style.is_empty():
		mat.albedo_texture = texture(style)
		mat.texture_filter = BaseMaterial3D.TEXTURE_FILTER_LINEAR_WITH_MIPMAPS
	materials[key] = mat
	return mat

func piece(parent: Node3D, shape: Mesh, mat: Material, at: Vector3,
		scale_value: Vector3 = Vector3.ONE, angle: Vector3 = Vector3.ZERO) -> MeshInstance3D:
	var node := MeshInstance3D.new()
	node.mesh = shape
	node.material_override = mat
	node.position = at
	node.scale = scale_value
	node.rotation_degrees = angle
	parent.add_child(node)
	return node

func box(parent: Node3D, size: Vector3, at: Vector3, mat: Material,
		angle: Vector3 = Vector3.ZERO) -> MeshInstance3D:
	var shape := BoxMesh.new()
	shape.size = size
	return piece(parent, shape, mat, at, Vector3.ONE, angle)

func cone(parent: Node3D, bottom: float, top: float, height: float, at: Vector3,
		mat: Material, sides: int = 7) -> MeshInstance3D:
	var shape := CylinderMesh.new()
	shape.bottom_radius = bottom
	shape.top_radius = top
	shape.height = height
	shape.radial_segments = sides
	shape.rings = 1
	return piece(parent, shape, mat, at)

func stone(parent: Node3D, at: Vector3, size: Vector3, mat: Material,
		angle: Vector3 = Vector3.ZERO) -> MeshInstance3D:
	var shape := SphereMesh.new()
	shape.radius = 1.0
	shape.height = 2.0
	shape.radial_segments = 6
	shape.rings = 3
	return piece(parent, shape, mat, at, size, angle)
