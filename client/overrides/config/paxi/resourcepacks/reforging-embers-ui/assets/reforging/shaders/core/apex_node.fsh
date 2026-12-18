#version 150

in vec2 texCoord;
in vec4 vertexColor;

uniform vec4 ColorModulator;
uniform float GameTime;
uniform vec4 U_GuiRect;

out vec4 fragColor;

void main() {
    vec2 c = texCoord * 2.0 - 1.0;
    float r = length(c);
    float t = GameTime * 1200.0;
    float phase = fract(sin(dot(U_GuiRect.xy, vec2(12.9898, 78.233))) * 43758.5453) * 6.283;
    float pulse = 0.72 + 0.28 * sin(t * 2.0 + phase);

    float edge = 0.42;
    float halo = exp(-max(r - edge, 0.0) * 6.5) * (1.0 - smoothstep(0.68, 1.0, r)) * smoothstep(edge - 0.08, edge, r);
    float ang = atan(c.y, c.x) + t * 0.65;
    float ring = exp(-pow((r - 0.50) * 34.0, 2.0)) * (0.45 + 0.55 * smoothstep(0.1, 0.7, sin(ang * 6.0)));

    vec3 col = mix(vec3(0.57, 0.78, 0.27), vec3(1.0, 0.88, 0.48), 0.5 + 0.5 * sin(t * 0.9 + phase));
    float alpha = clamp((halo * 0.72 + ring * 0.42) * pulse, 0.0, 0.92);
    fragColor = vec4(col, alpha) * vertexColor * ColorModulator;
}
