#version 150

in vec2 texCoord;
in vec4 vertexColor;

uniform vec4 ColorModulator;
uniform float GameTime;
uniform vec4 U_GuiRect;
uniform vec2 U_GuiMouse;

out vec4 fragColor;

float hash(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
}

float noise(vec2 p) {
    vec2 i = floor(p);
    vec2 f = fract(p);
    vec2 u = f * f * (3.0 - 2.0 * f);
    float a = hash(i);
    float b = hash(i + vec2(1.0, 0.0));
    float c = hash(i + vec2(0.0, 1.0));
    float d = hash(i + vec2(1.0, 1.0));
    return mix(mix(a, b, u.x), mix(c, d, u.x), u.y);
}

float fbm(vec2 p) {
    float v = 0.0;
    float a = 0.5;
    mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
    for (int i = 0; i < 4; i++) {
        v += a * noise(p);
        p = rot * p * 2.02 + vec2(13.0, 7.0);
        a *= 0.5;
    }
    return v;
}

vec3 stars(vec2 px, float cell, float keep, float sz, float t, float seed) {
    vec2 g = px / cell + seed * 11.3;
    vec2 id = floor(g);
    vec2 f = fract(g);
    float h = hash(id + seed);
    if (h < keep) return vec3(0.0);
    vec2 pos = vec2(hash(id + 1.9), hash(id + 7.3)) * 0.78 + 0.11;
    vec2 d = (f - pos) * cell;
    float r2 = dot(d, d);
    float b = (h - keep) / (1.0 - keep);
    float tw = 0.60 + 0.40 * sin(t * (0.6 + 2.2 * hash(id + 4.1)) + 6.283 * hash(id + 2.7));
    float core = exp(-r2 / (sz * sz));
    float spike = 0.0;
    if (b > 0.78) {
        spike = (exp(-abs(d.x) * 2.4) * exp(-abs(d.y) * 0.35) + exp(-abs(d.y) * 2.4) * exp(-abs(d.x) * 0.35)) * 0.30;
    }
    vec3 tint = mix(vec3(0.68, 0.85, 1.0), vec3(0.88, 0.98, 0.72), hash(id + 5.9));
    return tint * (core + spike) * (0.35 + 0.65 * b) * tw;
}

void main() {
    vec2 size = max(U_GuiRect.zw, vec2(1.0));
    vec2 px = vec2(texCoord.x, 1.0 - texCoord.y) * size;
    vec2 uv = px / size.y;
    vec2 m = clamp((U_GuiMouse - U_GuiRect.xy) / size - 0.5, -0.5, 0.5);
    float t = GameTime * 1200.0;

    // Deep LatroX night-slate to cosmic indigo base
    vec3 col = mix(vec3(0.025, 0.040, 0.072), vec3(0.042, 0.062, 0.110), smoothstep(0.0, 1.0, uv.y));

    // Subtle LatroX lime + cyan-indigo aurora nebula
    vec2 p = uv * 2.2 + m * 0.05 + vec2(t * 0.005, t * 0.0018);
    vec2 q = vec2(fbm(p), fbm(p + vec2(4.7, 1.9)));
    float n = fbm(p + 1.5 * q + vec2(t * 0.009, -t * 0.006));
    float band = exp(-pow((uv.y - 0.85 + 0.30 * uv.x * size.y / size.x) * 2.4, 2.0));
    float neb = smoothstep(0.32, 0.84, n) * (0.30 + 0.70 * band);
    vec3 nebCol = mix(vec3(0.09, 0.28, 0.42), vec3(0.24, 0.40, 0.18), smoothstep(0.35, 0.78, q.x));
    col += nebCol * neb * 0.48;

    // Soft central radial focus glow
    vec2 center = (px / size - 0.5) * vec2(size.x / size.y * 0.75, 1.0);
    col += vec3(0.08, 0.14, 0.10) * exp(-dot(center, center) * 3.2);

    // Three parallax star layers
    col += stars(px + m * 5.0, 16.0, 0.66, 0.52, t, 1.0) * 0.45;
    col += stars(px + m * 11.0, 34.0, 0.58, 0.76, t, 4.0) * 0.75;
    col += stars(px + m * 20.0, 86.0, 0.66, 1.08, t, 9.0) * 0.90;

    // Edge vignette & anti-banding dither
    float vig = 1.0 - smoothstep(0.40, 1.25, length((px / size - 0.5) * vec2(1.0, 0.82)));
    col *= mix(0.62, 1.0, vig);
    col += (hash(gl_FragCoord.xy) - 0.5) / 255.0;

    fragColor = vec4(col, 1.0) * vertexColor * ColorModulator;
}
