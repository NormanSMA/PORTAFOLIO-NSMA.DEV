// GLSL ES 1.00 procedural pixel-matrix & scroll-choreographed data-flow shaders.

export const PIXEL_MATRIX_VERTEX = /* glsl */ `
  attribute vec2 position;

  void main() {
    gl_Position = vec4(position, 0.0, 1.0);
  }
`;

export const PIXEL_MATRIX_FRAGMENT = /* glsl */ `
  precision highp float;

  uniform vec2 uResolution;
  uniform float uCellSize;
  uniform float uTime;
  uniform float uScroll;
  uniform float uFlow;
  uniform float uVelocity;
  uniform float uDirection;
  uniform vec2 uPointer;
  uniform float uPointerStrength;
  uniform vec3 uActA; // (hero, about, projects)
  uniform vec3 uActB; // (approach, experience, contact)

  // Precision-safe 2D hash (avoids sin overflow artifacts across mobile & headless GPUs).
  float hash21(vec2 p) {
    p = fract(p * vec2(123.34, 456.21));
    p += dot(p, p + 45.32);
    return fract(p.x * p.y);
  }

  // Exact signed distance for a crisp rounded-square micro-LED pixel cell.
  float sdRoundedBox(vec2 p, vec2 b, float r) {
    vec2 q = abs(p) - b + r;
    return length(max(q, 0.0)) + min(max(q.x, q.y), 0.0) - r;
  }

  // Act 0 (0.00 Hero): undulating radial/diagonal cobalt wave + sparse bright data sparks framing the title.
  vec2 evalHero(vec2 cellUv, vec2 radial, float cellRand, float cellSpark) {
    float r = length(radial);
    float diag = radial.x * 0.76 + radial.y * 0.54;

    float waveRadial = 0.5 + 0.5 * sin(r * 11.5 - uTime * 1.45 - uFlow * 1.35);
    float waveDiag = 0.5 + 0.5 * sin(diag * 8.2 - uTime * 0.92 + sin(radial.y * 4.4 + uTime * 0.55) * 0.85);
    float waveCross = 0.5 + 0.5 * cos((radial.x * 0.58 - radial.y * 0.82) * 9.5 + uTime * 0.72);

    float interference = waveRadial * 0.46 + waveDiag * 0.36 + waveCross * 0.18;
    float waveCrest = smoothstep(0.36, 0.88, interference);

    // Frame the hero poster typography with stronger luminance along an architectural perimeter arch.
    float frameRing = smoothstep(0.14, 0.40, r) * (1.0 - smoothstep(0.72, 1.32, r));
    float centerBreath = 0.38 + 0.62 * frameRing;

    // Gentle perimeter presence so wide desktop & tall mobile screens both feel alive edge-to-edge.
    float cornerPresence = smoothstep(0.18, 0.92, abs(cellUv.x - 0.5) * 1.35 + abs(cellUv.y - 0.5) * 0.85);

    float energy = waveCrest * (0.34 + 0.72 * centerBreath) * (0.82 + 0.22 * cornerPresence);
    // Discrete quantized sparkle along wave crests.
    float sparkGate = smoothstep(0.58, 0.90, interference) * (0.48 + 0.52 * frameRing);
    float spark = sparkGate * cellSpark * step(0.36, cellRand);

    return vec2(energy, spark);
  }

  // Act 1 (0.18 About): vertical architectural data-stream columns rising along edges, keeping center-right calm.
  vec2 evalAbout(vec2 cellUv, vec2 cellId, float colRand, float cellRand) {
    float activeCol = step(0.36, colRand);
    float colSpeed = 0.32 + colRand * 0.58;
    float streamCoord = cellUv.y * (1.55 + colRand * 1.65)
      - uTime * colSpeed * 0.42
      - uFlow * 0.24 * uDirection
      + colRand * 9.3;
    float streamPhase = fract(streamCoord);

    float tailBase = smoothstep(0.24, 0.96, streamPhase);
    float tail = tailBase * tailBase * sqrt(tailBase) * activeCol;
    float head = smoothstep(0.91, 0.992, streamPhase) * activeCol;

    // Calm center-right readability corridor while flanking edges carry architectural telemetry columns.
    float leftEdge = 1.0 - smoothstep(0.08, 0.36, cellUv.x);
    float rightEdge = smoothstep(0.76, 0.96, cellUv.x) * 0.72;
    float edgeWeight = clamp(0.14 + leftEdge * 0.92 + rightEdge, 0.0, 1.0);

    // Slight vertical fade near very top and bottom edges.
    float vEnv = smoothstep(0.0, 0.12, cellUv.y) * (1.0 - smoothstep(0.88, 1.0, cellUv.y));
    float shimmer = 0.78 + 0.22 * sin(cellId.y * 0.45 - uTime * 2.2 + cellRand * 6.2831);

    float energy = (tail * 0.82 + head * 0.35) * edgeWeight * vEnv * shimmer;
    float spark = head * edgeWeight * vEnv * step(0.32, colRand);

    return vec2(energy, spark);
  }

  // Act 2 (0.42 Projects): horizontal bi-directional telemetry streams synced to scroll progress & velocity.
  vec2 evalProjects(vec2 cellUv, vec2 cellId, float rowRand) {
    float activeRow = step(0.44, rowRand);
    float bandDir = mod(floor(cellId.y * 0.5), 2.0) < 0.5 ? 1.0 : -1.0;
    float speed = 0.22 + rowRand * 0.42;
    float velBoost = abs(uVelocity) * 0.65;

    float hCoord = cellUv.x * (1.45 + rowRand * 1.75)
      - bandDir * (uTime * speed * (0.28 + velBoost * 0.45) + uScroll * 4.8 + uFlow * 0.42)
      + rowRand * 7.1;
    float phase = fract(hCoord);

    float streamBase = smoothstep(0.46, 0.96, phase);
    float stream = streamBase * streamBase * streamBase * activeRow;
    float head = smoothstep(0.92, 0.995, phase) * activeRow;

    // Restrained mid-band luminance so horizontal project screenshots stay ultra-crisp.
    float centerY = abs(cellUv.y - 0.5);
    float frameBand = 0.40 + 0.60 * smoothstep(0.18, 0.44, centerY);

    float energy = (stream * 0.56 + head * 0.24) * frameBand;
    float spark = head * frameBand * 0.72;

    return vec2(energy, spark);
  }

  // Act 3 (0.65 Approach): precision horizontal automation / RPA pipeline signal waves + illuminated gate nodes.
  vec2 evalApproach(vec2 cellUv, vec2 cellId, float cellRand) {
    float busMod = mod(abs(cellId.y), 4.0);
    float isBus = 1.0 - step(0.5, busMod);
    float isShoulder = (1.0 - step(1.5, busMod)) * (1.0 - isBus) * 0.34;
    float trackWeight = isBus + isShoulder;

    float laneId = floor(cellId.y * 0.25);
    float laneSeed = hash21(vec2(laneId, 4.19));
    float laneSpeed = 0.30 + laneSeed * 0.36;

    float signalCoord = cellUv.x * (1.05 + laneSeed * 0.75)
      - uTime * laneSpeed
      - uFlow * 0.26
      + laneSeed * 5.7;
    float pulsePhase = fract(signalCoord);
    float pulseBase = smoothstep(0.54, 0.97, pulsePhase);
    float pulse = pulseBase * pulseBase * pulseBase;
    float pulseTip = smoothstep(0.93, 0.995, pulsePhase);

    // Subtle idle circuit trace along active pipeline bus lines.
    float railTrace = isBus * (0.14 + 0.10 * sin(cellUv.x * 12.0 - uTime * 1.1 + laneSeed * 6.2831));

    // Precision logic/automation gate nodes spaced cleanly along each bus.
    float nodeMod = mod(abs(cellId.x + laneId * 5.0), 11.0);
    float isNode = isBus * (1.0 - step(0.5, nodeMod));
    float nodeFlash = isNode * (0.28 + 0.85 * pulse);

    float energy = railTrace + pulse * trackWeight * 0.78 + nodeFlash * 0.45;
    float spark = (pulseTip * isBus * 0.92 + nodeFlash * smoothstep(0.45, 0.95, pulse)) * (0.7 + 0.3 * cellRand);

    return vec2(energy, spark);
  }

  // Act 4 (0.83 Experience): velocity-reactive scrolling wave equalizer with restrained cobalt contrast.
  vec2 evalExperience(vec2 cellUv, vec2 cellId, float colRand, float cellSpark) {
    float velAmp = clamp(abs(uVelocity), 0.0, 1.0);
    float speedScale = 1.0 + velAmp * 2.4;
    float cx = cellId.x * 0.22;

    float h1 = sin(cx - uTime * 1.65 * speedScale - uFlow * 1.55);
    float h2 = cos(cx * 2.05 + uTime * 2.35 * speedScale + colRand * 3.14);
    float h3 = sin(cx * 3.6 - uTime * 3.1 + colRand * 6.2831);

    float waveNorm = clamp(0.46 + 0.26 * h1 + 0.16 * h2 + 0.12 * h3, 0.05, 1.0);
    float halfHeight = (0.06 + 0.20 * waveNorm) * (0.72 + velAmp * 0.78);
    float distY = abs(cellUv.y - 0.5);

    // Rich electric cobalt equalizer columns with crisp 1-row peak caps (no dense near-white wash behind text).
    float barFill = 1.0 - smoothstep(halfHeight - 0.032, halfHeight + 0.012, distY);
    float barGradient = smoothstep(0.0, max(halfHeight, 0.02), distY);
    float peakCap = 1.0 - smoothstep(0.0, 0.015, abs(distY - halfHeight));

    float energy = barFill * (0.20 + 0.34 * barGradient) * (0.78 + velAmp * 0.36) + peakCap * 0.22;
    float spark = peakCap * (0.18 + velAmp * 0.28) * step(0.55, colRand)
      + barFill * cellSpark * velAmp * 0.26;

    return vec2(energy, spark);
  }

  // Act 5 (1.00 Contact): focused cobalt pixel matrix halo framing the Contact CTA without washing out copy.
  vec2 evalContact(vec2 cellUv, float aspect, float cellRand, float cellSpark) {
    float radialScale = mix(0.68, 1.0, smoothstep(0.5, 1.1, aspect));
    vec2 p = (cellUv - vec2(0.5, 0.49)) * vec2(aspect, 1.0) / radialScale;
    float r = length(p);
    float angle = r > 0.0001 ? atan(p.y, p.x) : 0.0;

    // Inward-converging quantized pulse waves framing the CTA & channel list cleanly.
    float converge = 0.5 + 0.5 * sin(r * 16.0 + uTime * 2.15 + uFlow * 0.95);
    float dr = (r - 0.31) * 4.5;
    float haloRing = exp(-dr * dr);
    float innerGlow = exp(-r * r * 11.0) * 0.18;
    float spokeBase = 0.5 + 0.5 * cos(angle * 8.0 + r * 3.5 - uTime * 0.7);
    float spokes = spokeBase * spokeBase * spokeBase * (1.0 - smoothstep(0.14, 0.72, r));

    float outerFade = 1.0 - smoothstep(0.48, 0.96, r);
    float energy = (haloRing * (0.34 + 0.22 * converge) + innerGlow + spokes * 0.18 * converge) * (0.34 + 0.66 * outerFade);
    float spark = (haloRing * smoothstep(0.76, 0.99, converge) * step(0.84, cellRand) * 0.42
      + (1.0 - smoothstep(0.12, 0.52, r)) * cellSpark * step(0.72, cellRand) * 0.26);

    return vec2(energy, spark);
  }

  void main() {
    // Symmetrically centered precision pixel grid measured in physical pixels.
    vec2 fragPx = gl_FragCoord.xy - 0.5 * uResolution;
    vec2 gridPos = fragPx / uCellSize;
    vec2 cellId = floor(gridPos);
    vec2 cellLocal = fract(gridPos) - 0.5;

    // Crisp rounded-square LED cell mask with analytical 1px edge anti-aliasing.
    float aa = 1.0 / max(uCellSize, 4.0);
    float cellDist = sdRoundedBox(cellLocal, vec2(0.34), 0.06);
    float cellMask = 1.0 - smoothstep(-aa, aa, cellDist);
    if (cellMask <= 0.002) {
      gl_FragColor = vec4(0.0);
      return;
    }

    // Evaluate all fields at the discrete cell center so every micro-pixel is crisply uniform.
    vec2 cellCenterPx = (cellId + 0.5) * uCellSize + 0.5 * uResolution;
    vec2 cellUv = cellCenterPx / uResolution;
    float aspect = uResolution.x / max(uResolution.y, 1.0);
    float radialScale = mix(0.68, 1.0, smoothstep(0.5, 1.1, aspect));
    vec2 radial = (cellUv - 0.5) * vec2(aspect, 1.0) / radialScale;

    float cellRand = hash21(cellId);
    float cellRand2 = hash21(cellId + vec2(31.7, 17.3));
    float colRand = hash21(vec2(cellId.x, 11.4));
    float rowRand = hash21(vec2(19.2, cellId.y));

    // Discrete cell-level spark cadence (authentic hardware LED twinkle).
    float tick = floor(uTime * (2.1 + cellRand * 2.6) + cellRand2 * 23.0);
    float sparkRoll = hash21(cellId + vec2(tick * 0.37, tick * 0.71));
    float cellSpark = smoothstep(0.84, 0.99, sparkRoll);

    // Evaluate only active acts (weights sum to 1.0 across consecutive scroll anchors).
    vec2 actSignal = vec2(0.0);
    if (uActA.x > 0.001) actSignal += uActA.x * evalHero(cellUv, radial, cellRand, cellSpark);
    if (uActA.y > 0.001) actSignal += uActA.y * evalAbout(cellUv, cellId, colRand, cellRand);
    if (uActA.z > 0.001) actSignal += uActA.z * evalProjects(cellUv, cellId, rowRand);
    if (uActB.x > 0.001) actSignal += uActB.x * evalApproach(cellUv, cellId, cellRand);
    if (uActB.y > 0.001) actSignal += uActB.y * evalExperience(cellUv, cellId, colRand, cellSpark);
    if (uActB.z > 0.001) actSignal += uActB.z * evalContact(cellUv, aspect, cellRand, cellSpark);

    // Subtle desktop pointer hover ripple quantized strictly to discrete cells (keeps hovered text legible).
    float pointerEnergy = 0.0;
    float pointerSpark = 0.0;
    if (uPointerStrength > 0.001) {
      vec2 pDiff = (cellUv - uPointer) * vec2(aspect, 1.0);
      float pDist = length(pDiff);
      float pCore = exp(-pDist * pDist * 118.0);
      float rp = (pDist - 0.085) * 22.0;
      float pRipple = exp(-rp * rp) * (0.55 + 0.45 * sin(pDist * 46.0 - uTime * 5.5));
      pointerEnergy = min(0.28, (pCore * 0.24 + pRipple * 0.14) * uPointerStrength);
      pointerSpark = (pCore * 0.14 * step(0.76, cellRand) + pRipple * 0.12 * step(0.72, cellRand)) * uPointerStrength;
    }

    // Subtle stepped quantization + per-cell luminance grain for tactile pixel-matrix craft.
    float rawEnergy = clamp(actSignal.x + pointerEnergy, 0.0, 1.15);
    float stepped = floor(rawEnergy * 5.0 + 0.5) / 5.0;
    float cellTone = mix(rawEnergy, stepped, 0.34) * (0.86 + 0.24 * cellRand);
    float energy = clamp(cellTone, 0.0, 1.0);
    float spark = clamp(actSignal.y + pointerSpark, 0.0, 1.0);

    // Pure electric cobalt blue palette (zero violet/purple: B > G > R throughout).
    vec3 cDormant = vec3(0.039, 0.086, 0.180); // #0A162E
    vec3 cDeep    = vec3(0.114, 0.306, 0.847); // #1D4ED8
    vec3 cCobalt  = vec3(0.231, 0.510, 0.965); // #3B82F6
    vec3 cAzure   = vec3(0.376, 0.647, 0.980); // #60A5FA
    vec3 cSpark   = vec3(0.729, 0.902, 0.992); // #BAE6FD

    vec3 color = mix(cDormant, cDeep, smoothstep(0.06, 0.42, energy));
    color = mix(color, cCobalt, smoothstep(0.34, 0.70, energy));
    color = mix(color, cAzure, smoothstep(0.64, 0.96, energy));
    color = mix(color, cSpark, smoothstep(0.18, 0.92, spark));

    // Tiny micro-LED hot center inside brightly energized squares (keeps outer square razor-sharp).
    float ledCore = 1.0 - smoothstep(0.0, 0.30, length(cellLocal));
    color += cSpark * ledCore * (energy * 0.08 + spark * 0.20);

    // Crisp dormant matrix visibility across the obsidian field with graceful corner vignette.
    float vignette = 1.0 - smoothstep(0.45, 1.38, length(radial));
    float dormantAlpha = (0.42 + 0.26 * vignette) * (0.84 + 0.24 * cellRand);
    float alpha = cellMask * clamp(dormantAlpha + energy * 0.54 + spark * 0.32, 0.0, 0.96);

    gl_FragColor = vec4(color, alpha);
  }
`;
