// GLSL ES 1.00 shaders for the living obsidian + electric cobalt 3D sculpture.

export const CORE_VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute vec3 normal;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform mat3 normalMatrix;

  uniform float uTime;
  uniform float uMorph;
  uniform float uVelocity;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  void main() {
    float waveA = sin(position.x * 3.1 + uTime * 0.75) * cos(position.y * 2.7 - uTime * 0.6);
    float waveB = sin(position.z * 3.5 + uTime * 0.55) * 0.5;
    float pulse = (waveA + waveB) * (0.045 + uMorph * 0.085 + abs(uVelocity) * 0.09);

    vec3 displaced = position + normal * pulse;
    // Slight torsional twist driven by scroll velocity for tactile physical feedback.
    float twist = uVelocity * 0.28 * displaced.y;
    float c = cos(twist);
    float s = sin(twist);
    displaced.xz = mat2(c, -s, s, c) * displaced.xz;

    vec4 mvPos = modelViewMatrix * vec4(displaced, 1.0);
    vViewPos = -mvPos.xyz;
    vNormalView = normalize(normalMatrix * normal);
    vDisplacement = pulse;
    vLocalPos = displaced;

    gl_Position = projectionMatrix * mvPos;
  }
`;

export const CORE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform float uTime;
  uniform float uAlpha;
  uniform float uGlow;

  varying vec3 vNormalView;
  varying vec3 vViewPos;
  varying float vDisplacement;
  varying vec3 vLocalPos;

  void main() {
    vec3 N = normalize(vNormalView);
    vec3 V = normalize(vViewPos);
    float ndv = clamp(dot(N, V), 0.0, 1.0);

    // Vivid Fresnel rim in electric cobalt -> cyan ice on obsidian glass.
    float fresnel = pow(1.0 - ndv, 2.35);
    float innerRim = pow(1.0 - ndv, 5.2);

    vec3 obsidian = vec3(0.025, 0.038, 0.085);
    vec3 cobaltDeep = vec3(0.10, 0.30, 0.85);
    vec3 cobaltBright = vec3(0.32, 0.62, 1.0);
    vec3 ice = vec3(0.76, 0.90, 1.0);

    // Subtle directional specular highlight from upper-right studio key light.
    vec3 L = normalize(vec3(0.65, 0.85, 0.72));
    vec3 H = normalize(L + V);
    float spec = pow(max(dot(N, H), 0.0), 42.0);

    // Clean contour bands across the sculpted surface.
    float band = smoothstep(0.92, 0.995, abs(sin(vLocalPos.y * 14.0 - uTime * 0.45 + vDisplacement * 16.0)));

    vec3 color = obsidian;
    color = mix(color, cobaltDeep, smoothstep(-0.08, 0.14, vDisplacement) * 0.55);
    color += cobaltBright * fresnel * (0.95 + uGlow * 0.45);
    color += ice * (innerRim * 0.75 + spec * 0.9 + band * fresnel * 0.55);

    float alpha = (0.34 + fresnel * 0.62 + spec * 0.3) * uAlpha;
    gl_FragColor = vec4(color, clamp(alpha, 0.0, 0.94));
  }
`;

export const RING_VERTEX = /* glsl */ `
  attribute vec3 position;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;

  varying float vDepth;

  void main() {
    vec4 mvPos = modelViewMatrix * vec4(position, 1.0);
    vDepth = -mvPos.z;
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const RING_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uAlpha;

  varying float vDepth;

  void main() {
    float fade = smoothstep(10.5, 1.8, vDepth);
    gl_FragColor = vec4(uColor, uAlpha * (0.35 + 0.65 * fade));
  }
`;

export const PARTICLE_VERTEX = /* glsl */ `
  attribute vec3 position;
  attribute float aSize;
  attribute float aSeed;

  uniform mat4 modelViewMatrix;
  uniform mat4 projectionMatrix;
  uniform float uTime;
  uniform float uDpr;
  uniform float uSpread;

  varying float vAlpha;

  void main() {
    vec3 p = position * uSpread;
    float orbit = uTime * (0.06 + aSeed * 0.08);
    float c = cos(orbit);
    float s = sin(orbit);
    p.xz = mat2(c, -s, s, c) * p.xz;
    p.y += sin(uTime * 0.8 + aSeed * 6.2831) * 0.12;

    vec4 mvPos = modelViewMatrix * vec4(p, 1.0);
    float dist = max(1.2, -mvPos.z);
    gl_PointSize = clamp((aSize * uDpr * 18.0) / dist, 1.5, 9.0);
    vAlpha = 0.25 + 0.75 * smoothstep(9.0, 2.0, dist);
    gl_Position = projectionMatrix * mvPos;
  }
`;

export const PARTICLE_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform vec3 uColor;
  uniform float uAlpha;

  varying float vAlpha;

  void main() {
    vec2 uv = gl_PointCoord - 0.5;
    float d = length(uv);
    if (d > 0.5) discard;
    float glow = smoothstep(0.5, 0.04, d);
    gl_FragColor = vec4(uColor, glow * glow * vAlpha * uAlpha);
  }
`;
