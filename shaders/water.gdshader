shader_type spatial;
render_mode cull_disabled;
uniform vec4 deep_color : source_color = vec4(0.18, 0.39, 0.48, 1.0);
uniform vec4 light_color : source_color = vec4(0.40, 0.66, 0.68, 1.0);
void fragment() {
	float ribbon = sin(UV.y * 8.0 + sin(UV.x * 4.0) * 1.5 - TIME * 1.1);
	float fine = sin(UV.x * 17.0 + UV.y * 7.0 + TIME * 0.4);
	float amount = smoothstep(0.45, 0.92, ribbon) * 0.36 + fine * 0.035;
	ALBEDO = mix(deep_color.rgb, light_color.rgb, clamp(amount, 0.0, 1.0));
	ROUGHNESS = 0.78;
	SPECULAR = 0.25;
}
