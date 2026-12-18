#version 150

in vec2 texCoord;
in vec4 vertexColor;

uniform vec4 ColorModulator;
uniform float GameTime;
uniform vec4 U_GuiRect;

out vec4 fragColor;

void main() {
    vec2 size = max(U_GuiRect.zw, vec2(1.0));
    vec2 px = vec2(texCoord.x, 1.0 - texCoord.y) * size;
    float t = GameTime * 1200.0;

    float sway = sin(t * 0.45) * 0.012 + sin(t * 1.3) * 0.003;
    vec2 lamp = vec2(0.5 + sway, -0.06);
    vec2 d = (px / size - lamp) * vec2(size.x / size.y * 0.55, 1.0);
    float light = exp(-dot(d, d) * 1.45);

    vec2 e = min(px, size - px);
    float rim = (1.0 - smoothstep(0.0, 16.0, min(e.x, e.y))) * 0.28;

    float dark = clamp((1.0 - light) * 0.34 + rim, 0.0, 0.52);
    float warm = light * 0.13;
    float alpha = dark + warm;
    vec3 col = (vec3(0.04, 0.06, 0.08) * dark + vec3(0.95, 0.78, 0.42) * warm) / max(alpha, 0.001);

    fragColor = vec4(col, alpha) * vertexColor * ColorModulator;
}
