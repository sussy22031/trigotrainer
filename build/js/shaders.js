export const shaders = {
  aurora: {
    name: 'Aurora',
    description: 'A soft, shifting aurora over a dark horizon.',
    source: `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
  float time = iTime * 0.22;
  float wave = sin(uv.x * 3.0 + time) * 0.18
    + sin(uv.x * 5.4 - time * 1.4) * 0.09;
  float curtain = exp(-abs(uv.y - wave) * 5.0);
  curtain += 0.45 * exp(-abs(uv.y - wave - 0.19) * 8.0);
  float glow = exp(-length(uv - vec2(0.0, -0.25)) * 1.7);
  vec3 sky = vec3(0.015, 0.025, 0.055);
  vec3 green = vec3(0.11, 0.95, 0.66);
  vec3 violet = vec3(0.45, 0.24, 0.95);
  vec3 color = sky + green * curtain * 0.38 + violet * curtain * 0.22;
  color += vec3(0.08, 0.34, 0.48) * glow * 0.4;
  color *= 0.85 + 0.15 * sin(uv.x * 2.0 + time);
  fragColor = vec4(color, 1.0);
}`,
  },
  orbit: {
    name: 'Orbit',
    description: 'Luminous particles orbit a pulsing center.',
    source: `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = (fragCoord - 0.5 * iResolution.xy) / iResolution.y;
  float time = iTime * 0.35;
  float radius = length(uv);
  float angle = atan(uv.y, uv.x);
  float orbit = abs(radius - (0.27 + 0.035 * sin(angle * 5.0 + time * 2.0)));
  float ring = 0.006 / (orbit + 0.006);
  float core = 0.025 / (radius + 0.025);
  float rays = 0.5 + 0.5 * cos(angle * 9.0 + time * 2.0);
  vec3 color = vec3(0.12, 0.75, 1.0) * ring;
  color += vec3(0.9, 0.3, 0.72) * ring * rays * 0.55;
  color += vec3(1.0, 0.78, 0.42) * core * 0.5;
  color *= 0.65 + 0.35 * sin(time + angle * 2.0);
  fragColor = vec4(color, 1.0);
}`,
  },
  plasma: {
    name: 'Plasma',
    description: 'A flowing field of color built from simple sine waves.',
    source: `void mainImage(out vec4 fragColor, in vec2 fragCoord) {
  vec2 uv = fragCoord / iResolution.xy;
  float time = iTime * 0.5;
  float a = sin(uv.x * 10.0 + time);
  float b = sin(uv.y * 9.0 - time * 1.3);
  float c = sin((uv.x + uv.y) * 8.0 + time * 0.7);
  float d = sin(length(uv - 0.5) * 14.0 - time * 1.5);
  float value = (a + b + c + d) * 0.25;
  vec3 color = 0.5 + 0.5 * cos(6.28318 * (value + vec3(0.0, 0.33, 0.67)));
  fragColor = vec4(color * 0.78, 1.0);
}`,
  },
};

export const defaultShader = 'aurora';
