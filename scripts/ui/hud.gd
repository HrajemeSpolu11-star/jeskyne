extends CanvasLayer

var inventory_label: Label
var prompt_label: Label
var message_label: Label

func _panel(parent: Control, anchor: Control.LayoutPreset, position_offset: Vector2) -> VBoxContainer:
	var panel := PanelContainer.new()
	panel.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(panel)
	panel.set_anchors_and_offsets_preset(anchor)
	panel.position += position_offset
	var style := StyleBoxFlat.new()
	style.bg_color = Color(0.12,0.13,0.105,0.88)
	style.border_color = Color("#b5a479")
	style.set_border_width_all(1)
	style.set_corner_radius_all(8)
	style.content_margin_left = 16
	style.content_margin_right = 16
	style.content_margin_top = 10
	style.content_margin_bottom = 10
	panel.add_theme_stylebox_override("panel",style)
	var box := VBoxContainer.new()
	box.mouse_filter = Control.MOUSE_FILTER_IGNORE
	panel.add_child(box)
	return box

func _label(parent: Control, value: String, size: int, color: Color) -> Label:
	var label := Label.new()
	label.text = value
	label.add_theme_font_size_override("font_size",size)
	label.add_theme_color_override("font_color",color)
	label.mouse_filter = Control.MOUSE_FILTER_IGNORE
	parent.add_child(label)
	return label

func _ready() -> void:
	var root := Control.new()
	root.mouse_filter = Control.MOUSE_FILTER_IGNORE
	add_child(root)
	root.set_anchors_and_offsets_preset(Control.PRESET_FULL_RECT)
	var top := _panel(root,Control.PRESET_TOP_LEFT,Vector2(18,18))
	_label(top,"JESKYNĚ  /  LESNÍ ÚDOLÍ",18,Color("#f1d7a0"))
	inventory_label = _label(top,"Dřevo  0    Kámen  0",17,Color("#f2eee0"))
	_label(top,"C — ohniště: 3 dřeva + 2 kameny",14,Color("#c8c4ac"))
	var bottom := _panel(root,Control.PRESET_TOP_LEFT,Vector2(18,112))
	_label(bottom,"WASD pohyb  •  Myš kamera  •  Shift běh  •  Mezerník skok",14,Color("#e2ddce"))
	_label(bottom,"E sběr  •  C výroba  •  Esc uvolnění myši  •  Kliknutí návrat",14,Color("#c8c4ac"))
	prompt_label = _label(bottom,"",17,Color("#f1d7a0"))
	message_label = _label(bottom,"",15,Color("#e2ddce"))

func update_status(wood: int, stones: int, prompt: String, message: String) -> void:
	inventory_label.text = "Dřevo  %d    Kámen  %d" % [wood,stones]
	prompt_label.text = prompt
	message_label.text = message
