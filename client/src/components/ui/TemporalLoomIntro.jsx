import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';

/**
 * Generates a soft radial glow texture for volumetric core scatter sprites.
 */
const createGlowTexture = (stops) => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;

  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  stops.forEach(([offset, color]) => grad.addColorStop(offset, color));

  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const texture = new THREE.CanvasTexture(canvas);
  texture.needsUpdate = true;
  return texture;
};

/**
 * TemporalLoomIntro
 * Full-screen interactive Three.js hero intro inspired by 21st.dev's "Temporal Loom":
 * - 360° FBM cosmic bronze/amber nebula & diffraction halo sky-sphere
 * - 560 braided multi-hue timeline filaments sweeping from left fan into a tapered white-hot throat
 * - Geometric wireframe conical lattice cage & silhouetted vertical loom spindle station
 * - Continuous blazing white-peach horizontal beam & 2,400 twinkling stars/sparks
 * - Controls: CLICK to send a surge, 'O' to orbit, 'R' to replay
 */
export const TemporalLoomIntro = ({
  durationMs = 7500,
  isExiting = false,
  onReplay,
  onSkip
}) => {
  const mountRef = useRef(null);
  const [orbitActive, setOrbitActive] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  const orbitActiveRef = useRef(false);
  const surgeTriggerRef = useRef(-10);
  const autoSurgeFiredRef = useRef(false);
  const replayResetRef = useRef(null);
  const onReplayRef = useRef(onReplay);
  onReplayRef.current = onReplay;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationId = null;
    let renderer = null;
    let startTime = performance.now();
    autoSurgeFiredRef.current = false;

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleTriggerSurge = () => {
      const elapsed = Math.max(0, (performance.now() - startTime) / 1000);
      surgeTriggerRef.current = elapsed;
    };

    const resetSequence = () => {
      startTime = performance.now();
      surgeTriggerRef.current = 0.05;
      autoSurgeFiredRef.current = false;
      setProgressKey((prev) => prev + 1);
      onReplayRef.current?.();
    };

    const handleKeyDown = (e) => {
      const key = e.key.toLowerCase();
      if (key === 'o') {
        orbitActiveRef.current = !orbitActiveRef.current;
        setOrbitActive(orbitActiveRef.current);
      } else if (key === 'r') {
        resetSequence();
      }
    };

    replayResetRef.current = resetSequence;

    window.addEventListener('pointermove', handlePointerMove, { passive: true });
    window.addEventListener('keydown', handleKeyDown);
    container.addEventListener('pointerdown', handleTriggerSurge);

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const getCameraConfig = (w, h) => {
        const aspect = w / Math.max(1, h);
        if (aspect < 0.72) {
          // Mobile portrait: widen FOV & pull Z back so full hourglass + wheel + laser fit inside screen
          const fov = 56;
          const halfTan = Math.tan((fov * Math.PI) / 360);
          const baseZ = Math.min(10.6, Math.max(7.6, 5.1 / (2 * halfTan * Math.max(0.38, aspect))));
          return { fov, baseZ, camX: -0.45, lookX: -0.3, pointScale: baseZ / 5.45, nebulaScale: 8.4, orbitRadius: baseZ * 0.92 };
        }
        if (aspect < 1.2) {
          // Tablet portrait / square
          const fov = 50;
          const halfTan = Math.tan((fov * Math.PI) / 360);
          const baseZ = Math.min(8.2, Math.max(6.2, 5.8 / (2 * halfTan * aspect)));
          return { fov, baseZ, camX: -0.4, lookX: -0.22, pointScale: baseZ / 5.45, nebulaScale: 7.4, orbitRadius: baseZ * 0.94 };
        }
        // Desktop / landscape
        return { fov: 46, baseZ: 5.45, camX: -0.32, lookX: -0.1, pointScale: 1.0, nebulaScale: 6.8, orbitRadius: 5.4 };
      };

      let camCfg = getCameraConfig(width, height);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#040305');

      const camera = new THREE.PerspectiveCamera(camCfg.fov, width / height, 0.1, 140);
      camera.position.set(camCfg.camX, 0.0, camCfg.baseZ);

      renderer = new THREE.WebGLRenderer({
        antialias: width >= 768,
        powerPreference: 'high-performance',
        alpha: false
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, width < 768 ? 1.35 : 2));
      container.appendChild(renderer.domElement);

      const disposables = [];

      // ========================================================
      // 1. 360° PROCEDURAL FBM NEBULA & OPTICAL DIFFRACTION HALO
      // ========================================================
      const skyGeo = new THREE.SphereGeometry(40, 36, 24);
      const skyMat = new THREE.ShaderMaterial({
        side: THREE.BackSide,
        depthWrite: false,
        uniforms: {
          uTime: { value: 0 },
          uNebulaScale: { value: camCfg.nebulaScale }
        },
        vertexShader: `
          varying vec3 vDir;
          void main() {
            vDir = normalize(position);
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uNebulaScale;
          varying vec3 vDir;

          float hash(vec2 p) {
            return fract(sin(dot(p, vec2(127.1, 311.7))) * 43758.5453123);
          }

          float noise(vec2 p) {
            vec2 i = floor(p);
            vec2 f = fract(p);
            vec2 u = f * f * (3.0 - 2.0 * f);
            return mix(
              mix(hash(i + vec2(0.0, 0.0)), hash(i + vec2(1.0, 0.0)), u.x),
              mix(hash(i + vec2(0.0, 1.0)), hash(i + vec2(1.0, 1.0)), u.x),
              u.y
            );
          }

          float fbm(vec2 p) {
            float v = 0.0;
            float a = 0.5;
            mat2 rot = mat2(0.8, 0.6, -0.6, 0.8);
            for (int i = 0; i < 5; i++) {
              v += a * noise(p);
              p = rot * p * 2.05;
              a *= 0.5;
            }
            return v;
          }

          void main() {
            vec2 p = vDir.xy * uNebulaScale;
            vec2 drift = vec2(uTime * 0.035, uTime * 0.015);

            float n1 = fbm(p * 0.85 + drift);
            float n2 = fbm(p * 1.65 - drift * 1.2 + n1 * 1.35);
            float cloud = smoothstep(0.36, 0.88, n1 * 0.52 + n2 * 0.56);

            vec3 voidDark = vec3(0.018, 0.014, 0.022);
            vec3 umber = vec3(0.35, 0.21, 0.11);
            vec3 amber = vec3(0.76, 0.54, 0.31);

            // Stronger golden nebula billowing on upper-right & lower-right
            float rightBias = smoothstep(-0.4, 0.55, vDir.x + 0.12);
            vec3 col = mix(voidDark, umber, cloud * (0.45 + 0.55 * rightBias));
            col = mix(col, amber, smoothstep(0.56, 0.94, n2) * (0.28 + 0.42 * rightBias));

            // Subtle optical diffraction lens ring centered near the core throat
            float d = length(vDir.xy * 5.8 - vec2(0.05, 0.0));
            float lensRing = exp(-pow((d - 1.15) * 6.5, 2.0));
            col += vec3(0.45, 0.34, 0.55) * lensRing * 0.14;

            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const skySphere = new THREE.Mesh(skyGeo, skyMat);
      scene.add(skySphere);
      disposables.push(skyGeo, skyMat);

      const loomGroup = new THREE.Group();
      scene.add(loomGroup);

      // ========================================================
      // 2. BRAIDED MULTI-HUE SILK TIMELINE STRANDS (adaptive for mobile FPS)
      // ========================================================
      const isCompactViewport = width < 768;
      const STRAND_COUNT = isCompactViewport ? 240 : 560;
      const SEGMENTS_PER_STRAND = isCompactViewport ? 48 : 84;
      const totalVertices = STRAND_COUNT * SEGMENTS_PER_STRAND * 2;

      const positions = new Float32Array(totalVertices * 3);
      const progressAttr = new Float32Array(totalVertices);
      const seedAttr = new Float32Array(totalVertices);
      const angleAttr = new Float32Array(totalVertices);
      const tintAttr = new Float32Array(totalVertices);

      let ptr = 0;
      for (let s = 0; s < STRAND_COUNT; s++) {
        const strandSeed = Math.random() * 100;
        const strandAngle = (s / STRAND_COUNT) * Math.PI * 2 + (Math.random() - 0.5) * 0.65;
        const radialSpread = 0.25 + Math.pow(Math.random(), 0.72) * 3.35;
        const tint = Math.random();

        for (let seg = 0; seg < SEGMENTS_PER_STRAND; seg++) {
          const u0 = seg / SEGMENTS_PER_STRAND;
          const u1 = (seg + 1) / SEGMENTS_PER_STRAND;

          [u0, u1].forEach((u) => {
            const x = -5.1 + u * 11.4;

            // Broad left trumpet flare -> tapered nozzle pinch around u=0.39 -> straight collimated laser barrel
            const funnelLeft = Math.pow(Math.max(0, 1 - u / 0.39), 1.55);
            const coreRadius = 0.03 + 0.036 * Math.exp(-Math.pow((u - 0.40) * 6.5, 2));
            const r = radialSpread * funnelLeft + coreRadius;

            const y = Math.sin(strandAngle) * r * 0.94;
            const z = Math.cos(strandAngle) * r * 0.64;

            positions[ptr * 3] = x;
            positions[ptr * 3 + 1] = y;
            positions[ptr * 3 + 2] = z;

            progressAttr[ptr] = u;
            seedAttr[ptr] = strandSeed;
            angleAttr[ptr] = strandAngle;
            tintAttr[ptr] = tint;
            ptr++;
          });
        }
      }

      const filamentGeo = new THREE.BufferGeometry();
      filamentGeo.setAttribute('position', new THREE.BufferAttribute(positions, 3));
      filamentGeo.setAttribute('aProgress', new THREE.BufferAttribute(progressAttr, 1));
      filamentGeo.setAttribute('aSeed', new THREE.BufferAttribute(seedAttr, 1));
      filamentGeo.setAttribute('aAngle', new THREE.BufferAttribute(angleAttr, 1));
      filamentGeo.setAttribute('aTint', new THREE.BufferAttribute(tintAttr, 1));

      const filamentMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uIntroBuild: { value: 1 },
          uSurgeProgress: { value: -1 }
        },
        vertexShader: `
          attribute float aProgress;
          attribute float aSeed;
          attribute float aAngle;
          attribute float aTint;

          uniform float uTime;
          uniform float uSurgeProgress;

          varying float vProgress;
          varying float vTint;
          varying float vEnergy;
          varying float vSurgeGlow;

          void main() {
            vProgress = aProgress;
            vTint = aTint;

            // Braided organic curl waves on the wide left fan
            float fanWeight = smoothstep(0.50, 0.0, aProgress);
            float w1 = sin(aProgress * 15.0 - uTime * 2.4 + aSeed) * 0.34 * fanWeight;
            float w2 = cos(aProgress * 27.0 - uTime * 3.2 + aAngle * 2.4) * 0.18 * fanWeight;
            float w3 = sin(aProgress * 42.0 + uTime * 1.7 + aSeed * 1.8) * 0.08 * fanWeight;

            float surgeDist = abs(aProgress - uSurgeProgress);
            vSurgeGlow = exp(-pow(surgeDist * 10.0, 2.0)) * step(0.0, uSurgeProgress);

            vec3 pos = position;
            pos.y += w1 + w2 * 0.72 + w3 + vSurgeGlow * sin(aAngle) * 0.16 * fanWeight;
            pos.z += w2 - w1 * 0.55 + vSurgeGlow * cos(aAngle) * 0.16 * fanWeight;

            float flowPulse = sin(aProgress * 22.0 - uTime * 3.2 + aSeed * 2.1);
            vEnergy = 0.56 + 0.44 * smoothstep(-0.2, 0.9, flowPulse);

            gl_Position = projectionMatrix * modelViewMatrix * vec4(pos, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uIntroBuild;

          varying float vProgress;
          varying float vTint;
          varying float vEnergy;
          varying float vSurgeGlow;

          void main() {
            vec3 cyan = vec3(0.42, 0.86, 0.98);
            vec3 violet = vec3(0.76, 0.48, 0.96);
            vec3 rose = vec3(0.98, 0.54, 0.74);
            vec3 amber = vec3(0.98, 0.76, 0.46);
            vec3 whiteHot = vec3(1.0, 0.97, 0.92);

            vec3 leftCol = cyan;
            if (vTint < 0.33) {
              leftCol = mix(cyan, violet, vTint / 0.33);
            } else if (vTint < 0.66) {
              leftCol = mix(violet, rose, (vTint - 0.33) / 0.33);
            } else {
              leftCol = mix(rose, amber, (vTint - 0.66) / 0.34);
            }

            float toCore = smoothstep(0.16, 0.39, vProgress);
            vec3 col = mix(leftCol, whiteHot, toCore);

            // Fast weave reveal completing cleanly in ~1.25s so scene is full immediately
            float reveal = smoothstep(vProgress - 0.18, vProgress, uIntroBuild);
            float coreBoost = 1.0 + 2.2 * exp(-pow((vProgress - 0.39) * 4.5, 2.0));

            float baseAlpha = mix(0.26, 0.54, toCore);
            float alpha = clamp(baseAlpha * vEnergy * coreBoost * reveal, 0.0, 1.0);

            col += whiteHot * vSurgeGlow * 1.9;
            alpha = clamp(alpha + vSurgeGlow * 0.75, 0.0, 1.0);

            gl_FragColor = vec4(col, alpha);
          }
        `
      });

      const filaments = new THREE.LineSegments(filamentGeo, filamentMat);
      loomGroup.add(filaments);
      disposables.push(filamentGeo, filamentMat);

      // ========================================================
      // 3. BLAZING HORIZONTAL EXHAUST BEAM & ORANGE SCATTER CONE
      // ========================================================
      const beamPlaneGeo = new THREE.PlaneGeometry(14.0, 3.0);
      const beamPlaneMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        depthTest: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uBeamHead: { value: -1.6 },
          uSurgeHead: { value: -10.0 },
          uSurgeBoost: { value: 0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform float uTime;
          uniform float uBeamHead;
          uniform float uSurgeHead;
          uniform float uSurgeBoost;
          varying vec2 vUv;

          void main() {
            float x = (vUv.x - 0.5) * 14.0 + 3.0; // spans x from -4.0 to +10.0
            float y = (vUv.y - 0.5) * 3.0;

            // Left-to-right laser beam fire sweep & leading shock head
            float startMask = smoothstep(-2.1, -0.75, x);
            float rightReach = smoothstep(uBeamHead + 0.85, uBeamHead - 0.35, x);
            float headTip = exp(-pow((x - uBeamHead) * 2.2, 2.0)) * exp(-pow(y * 5.2, 2.0));

            // Smooth, majestic left -> right traveling laser plasma waves & pulse bolts
            float waveA = 0.5 + 0.5 * sin(x * 2.6 - uTime * 5.2);
            float waveB = 0.5 + 0.5 * sin(x * 5.4 - uTime * 8.4);
            float pulseX = mod(uTime * 3.1, 13.0) - 2.2;
            float bolt = exp(-pow((x - pulseX) * 1.4, 2.0)) * startMask;

            // Click/auto surge hyper-bolt racing left -> right
            float surgeBolt = exp(-pow((x - uSurgeHead) * 1.25, 2.0)) * step(-5.0, uSurgeHead) * startMask;

            float flowEnergy = 0.72 + 0.28 * (waveA * 0.6 + waveB * 0.4) + bolt * 0.75 + surgeBolt * 1.25;

            float coreLaser = exp(-pow(y * 12.0, 2.0)) * startMask * rightReach;
            float innerGlow = exp(-pow(y * 4.2, 2.0)) * startMask * rightReach;
            float outerAura = exp(-pow(y * 1.75, 2.0)) * smoothstep(-3.0, -0.35, x) * rightReach;

            // Warm funnel cone scatter fanning leftward (x < -0.7)
            float coneSpread = max(0.22, 0.22 + max(0.0, -0.75 - x) * 0.72);
            float leftCone = exp(-pow(y / coneSpread, 2.0)) * smoothstep(-4.2, -0.9, x) * smoothstep(0.0, -1.0, x);

            float boost = 1.0 + uSurgeBoost * 0.45;

            vec3 whiteCore = vec3(1.0, 0.99, 0.96);
            vec3 warmPeach = vec3(0.98, 0.74, 0.48);

            vec3 col = whiteCore * (coreLaser * 0.94 * flowEnergy + innerGlow * 0.42 * flowEnergy + headTip * 1.4) * boost
                     + warmPeach * (outerAura * 0.24 * flowEnergy + leftCone * 0.34) * boost;

            float alpha = clamp((coreLaser * 0.9 * flowEnergy + innerGlow * 0.44 * flowEnergy + outerAura * 0.24 + leftCone * 0.36 + headTip) * boost, 0.0, 1.0);
            gl_FragColor = vec4(col, alpha);
          }
        `
      });
      const beamMesh = new THREE.Mesh(beamPlaneGeo, beamPlaneMat);
      beamMesh.position.set(3.0, 0, 0.05);
      beamMesh.renderOrder = 6;
      loomGroup.add(beamMesh);
      disposables.push(beamPlaneGeo, beamPlaneMat);

      // Core radial bloom sprites around the shifted hourglass throat
      const coreGlowTex = createGlowTexture([
        [0.0, 'rgba(255, 254, 250, 1.0)'],
        [0.18, 'rgba(255, 232, 192, 0.82)'],
        [0.48, 'rgba(218, 168, 108, 0.24)'],
        [1.0, 'rgba(200, 164, 92, 0.0)']
      ]);
      disposables.push(coreGlowTex);

      const glowSprites = [];
      const flareConfigs = [
        { x: -1.45, y: 0, z: 0.0, sx: 2.7, sy: 1.75, op: 0.54 },
        { x: -0.78, y: 0, z: 0.02, sx: 2.35, sy: 1.25, op: 0.68 },
        { x: -0.15, y: 0, z: 0.04, sx: 1.95, sy: 0.9, op: 0.58 }
      ];

      flareConfigs.forEach((f) => {
        const sMat = new THREE.SpriteMaterial({
          map: coreGlowTex,
          transparent: true,
          opacity: f.op,
          blending: THREE.AdditiveBlending,
          depthWrite: false,
          depthTest: false
        });
        const sprite = new THREE.Sprite(sMat);
        sprite.position.set(f.x, f.y, f.z);
        sprite.scale.set(f.sx, f.sy, 1);
        sprite.renderOrder = 7;
        sprite.userData = { baseSx: f.sx, baseSy: f.sy };
        loomGroup.add(sprite);
        glowSprites.push(sprite);
        disposables.push(sMat);
      });

      // ========================================================
      // 4. HYPERBOLIC CONICAL HOURGLASS LATTICE (Moved Left) & WHEEL STATION
      // ========================================================
      const stationLight = new THREE.PointLight('#FFE2B0', 14, 9);
      stationLight.position.set(-0.3, 0.15, 0.75);
      loomGroup.add(stationLight);

      const rimLight = new THREE.PointLight('#C8A45C', 8, 7);
      rimLight.position.set(1.3, -0.25, 0.85);
      loomGroup.add(rimLight);

      const darkSteelMat = new THREE.MeshStandardMaterial({
        color: '#231D26',
        roughness: 0.38,
        metalness: 0.82
      });

      const latticeGroup = new THREE.Group();
      latticeGroup.position.set(0, 0, 0);
      latticeGroup.renderOrder = 3;
      loomGroup.add(latticeGroup);

      // Hyperbolic hourglass profile shifted left: mouth at x = -1.68 -> waist at x = -0.35 -> outlet at x = +0.16
      const hourglassRadius = (x) => {
        const t = Math.max(0, Math.min(1, (x + 1.68) / 1.84));
        return 0.195 + 0.365 * Math.pow(Math.max(0, 1 - t * 1.18), 2.1) + 0.048 * Math.pow(Math.max(0, t - 0.68) / 0.32, 1.45);
      };

      // 4 Thick structural metallic collar rings with warm perimeter window lights
      const collarConfigs = [
        { x: -1.68, r: hourglassRadius(-1.68), tube: 0.036, lights: 28 },
        { x: -0.78, r: hourglassRadius(-0.78), tube: 0.024, lights: 18 },
        { x: -0.32, r: hourglassRadius(-0.32), tube: 0.024, lights: 16 },
        { x: 0.16, r: hourglassRadius(0.16), tube: 0.024, lights: 18 }
      ];

      const portLightPositions = [];
      collarConfigs.forEach((cfg) => {
        const collarGeo = new THREE.TorusGeometry(cfg.r, cfg.tube, 14, 56);
        const collarMesh = new THREE.Mesh(collarGeo, darkSteelMat);
        collarMesh.position.x = cfg.x;
        collarMesh.rotation.y = Math.PI / 2;
        latticeGroup.add(collarMesh);

        const glowEdgeGeo = new THREE.TorusGeometry(cfg.r - cfg.tube * 0.55, 0.008, 8, 56);
        const glowEdgeMat = new THREE.MeshBasicMaterial({
          color: '#FFE5B4',
          transparent: true,
          opacity: 0.72,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const glowEdge = new THREE.Mesh(glowEdgeGeo, glowEdgeMat);
        glowEdge.position.x = cfg.x;
        glowEdge.rotation.y = Math.PI / 2;
        latticeGroup.add(glowEdge);

        disposables.push(collarGeo, glowEdgeGeo, glowEdgeMat);

        for (let i = 0; i < cfg.lights; i++) {
          const a = (i / cfg.lights) * Math.PI * 2;
          portLightPositions.push(
            cfg.x,
            Math.sin(a) * (cfg.r + cfg.tube * 0.65),
            Math.cos(a) * (cfg.r + cfg.tube * 0.65)
          );
        }
      });

      // Fine luminous sub-rings along the curved hourglass lattice
      const SUB_RING_COUNT = 10;
      for (let i = 1; i < SUB_RING_COUNT; i++) {
        const rx = -1.68 + (i / SUB_RING_COUNT) * 1.84;
        const rr = hourglassRadius(rx);
        const subGeo = new THREE.TorusGeometry(rr, 0.006, 8, 48);
        const subMat = new THREE.MeshBasicMaterial({
          color: '#F5D6A0',
          transparent: true,
          opacity: 0.45,
          blending: THREE.AdditiveBlending,
          depthWrite: false
        });
        const subMesh = new THREE.Mesh(subGeo, subMat);
        subMesh.position.x = rx;
        subMesh.rotation.y = Math.PI / 2;
        latticeGroup.add(subMesh);
        disposables.push(subGeo, subMat);
      }

      // Curved hyperbolic longitudinal ribs + diagonal truss struts to vertical station wheel
      const RIB_COUNT = 22;
      const RIB_STEPS = 14;
      const ribPositions = [];
      for (let rIdx = 0; rIdx < RIB_COUNT; rIdx++) {
        const theta = (rIdx / RIB_COUNT) * Math.PI * 2;
        for (let step = 0; step < RIB_STEPS; step++) {
          const x0 = -1.68 + (step / RIB_STEPS) * 1.84;
          const x1 = -1.68 + ((step + 1) / RIB_STEPS) * 1.84;
          const r0 = hourglassRadius(x0);
          const r1 = hourglassRadius(x1);
          ribPositions.push(
            x0, Math.sin(theta) * r0, Math.cos(theta) * r0,
            x1, Math.sin(theta) * r1, Math.cos(theta) * r1
          );
        }
      }

      // Diagonal steel struts connecting outlet collar (x=0.16, r=0.24) outward to station wheel (x=0.72, r=0.60)
      const STRUT_COUNT = 16;
      const outletR = hourglassRadius(0.16);
      for (let i = 0; i < STRUT_COUNT; i++) {
        const a0 = (i / STRUT_COUNT) * Math.PI * 2;
        const a1 = ((i + 0.5) / STRUT_COUNT) * Math.PI * 2;
        ribPositions.push(
          0.16, Math.sin(a0) * outletR, Math.cos(a0) * outletR,
          0.70, Math.sin(a1) * 0.58, Math.cos(a1) * 0.58
        );
      }

      const ribGeo = new THREE.BufferGeometry();
      ribGeo.setAttribute('position', new THREE.Float32BufferAttribute(ribPositions, 3));
      const ribMat = new THREE.LineBasicMaterial({
        color: '#FFE9C4',
        transparent: true,
        opacity: 0.62,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const latticeRibs = new THREE.LineSegments(ribGeo, ribMat);
      latticeGroup.add(latticeRibs);
      disposables.push(ribGeo, ribMat);

      // ========================================================
      // 5. HOLLOW CIRCULAR WHEEL LOOM STATION (Open Center Beam Portal)
      // ========================================================
      const stationGroup = new THREE.Group();
      stationGroup.position.set(0.74, 0.0, 0.0);
      stationGroup.renderOrder = 2;
      loomGroup.add(stationGroup);

      // Outer structural wheel rim (hollow center — never blocks the beam)
      const wheelOuterGeo = new THREE.CylinderGeometry(0.64, 0.64, 0.09, 56, 1, true);
      const wheelOuter = new THREE.Mesh(wheelOuterGeo, darkSteelMat);
      wheelOuter.rotation.z = Math.PI / 2;
      stationGroup.add(wheelOuter);

      const wheelRimGeo = new THREE.TorusGeometry(0.62, 0.044, 16, 64);
      const wheelRim = new THREE.Mesh(wheelRimGeo, darkSteelMat);
      wheelRim.rotation.y = Math.PI / 2;
      stationGroup.add(wheelRim);

      // Hollow circular face plates around outer rim (inner radius 0.21 keeps center wide open for beam)
      const faceMat = new THREE.MeshStandardMaterial({
        color: '#1E1922',
        roughness: 0.42,
        metalness: 0.8,
        side: THREE.DoubleSide
      });
      const faceRingGeo = new THREE.RingGeometry(0.20, 0.63, 56);
      const faceLeft = new THREE.Mesh(faceRingGeo, faceMat);
      faceLeft.rotation.y = Math.PI / 2;
      faceLeft.position.x = -0.045;
      const faceRight = new THREE.Mesh(faceRingGeo, faceMat);
      faceRight.rotation.y = Math.PI / 2;
      faceRight.position.x = 0.045;
      stationGroup.add(faceLeft, faceRight);

      // Open exhaust nozzle collar projecting rightward around the beam
      const exhaustCollarGeo = new THREE.CylinderGeometry(0.21, 0.23, 0.22, 36, 1, true);
      const exhaustCollar = new THREE.Mesh(exhaustCollarGeo, faceMat);
      exhaustCollar.rotation.z = Math.PI / 2;
      exhaustCollar.position.x = 0.12;
      stationGroup.add(exhaustCollar);

      // Top & bottom cross-antenna spires with beacon lights
      const mastGeo = new THREE.CylinderGeometry(0.008, 0.022, 0.56, 8);
      const topMast = new THREE.Mesh(mastGeo, darkSteelMat);
      topMast.position.y = 0.90;
      const bottomMast = new THREE.Mesh(mastGeo, darkSteelMat);
      bottomMast.rotation.z = Math.PI;
      bottomMast.position.y = -0.90;
      stationGroup.add(topMast, bottomMast);

      const crossGeo = new THREE.BoxGeometry(0.18, 0.014, 0.014);
      const topCross = new THREE.Mesh(crossGeo, darkSteelMat);
      topCross.position.y = 1.06;
      const bottomCross = new THREE.Mesh(crossGeo, darkSteelMat);
      bottomCross.position.y = -1.06;
      stationGroup.add(topCross, bottomCross);

      // Perimeter glowing window dots along the vertical station wheel
      for (let i = 0; i < 36; i++) {
        const a = (i / 36) * Math.PI * 2;
        portLightPositions.push(0.74, Math.sin(a) * 0.645, Math.cos(a) * 0.645);
      }

      const portGeo = new THREE.BufferGeometry();
      portGeo.setAttribute('position', new THREE.Float32BufferAttribute(portLightPositions, 3));
      const portMat = new THREE.PointsMaterial({
        map: coreGlowTex,
        color: '#FFE5B4',
        size: 0.075,
        transparent: true,
        opacity: 0.92,
        blending: THREE.AdditiveBlending,
        depthWrite: false
      });
      const portLights = new THREE.Points(portGeo, portMat);
      loomGroup.add(portLights);

      disposables.push(
        darkSteelMat,
        faceMat,
        wheelOuterGeo,
        wheelRimGeo,
        faceRingGeo,
        exhaustCollarGeo,
        mastGeo,
        crossGeo,
        portGeo,
        portMat
      );

      // ========================================================
      // 6. 2,400 TWINKLING COSMIC STARS & GOLDEN SPARKS
      // ========================================================
      const STAR_COUNT = 2400;
      const starPositions = new Float32Array(STAR_COUNT * 3);
      const starScales = new Float32Array(STAR_COUNT);
      const starSeeds = new Float32Array(STAR_COUNT);

      for (let i = 0; i < STAR_COUNT; i++) {
        // Concentrate ~25% of bright sparks near the core throat
        const nearCore = i < STAR_COUNT * 0.25;
        starPositions[i * 3] = nearCore ? (Math.random() - 0.5) * 4.2 : (Math.random() - 0.5) * 18;
        starPositions[i * 3 + 1] = nearCore ? (Math.random() - 0.5) * 2.6 : (Math.random() - 0.5) * 10;
        starPositions[i * 3 + 2] = (Math.random() - 0.5) * 8.5 - 0.8;
        starScales[i] = 0.55 + Math.pow(Math.random(), 2.2) * 3.2;
        starSeeds[i] = Math.random() * 100;
      }

      const starGeo = new THREE.BufferGeometry();
      starGeo.setAttribute('position', new THREE.BufferAttribute(starPositions, 3));
      starGeo.setAttribute('aScale', new THREE.BufferAttribute(starScales, 1));
      starGeo.setAttribute('aSeed', new THREE.BufferAttribute(starSeeds, 1));

      const starMat = new THREE.ShaderMaterial({
        transparent: true,
        depthWrite: false,
        blending: THREE.AdditiveBlending,
        uniforms: {
          uTime: { value: 0 },
          uPixelRatio: { value: Math.min(window.devicePixelRatio || 1, width < 768 ? 1.75 : 2) },
          uPointScale: { value: camCfg.pointScale }
        },
        vertexShader: `
          attribute float aScale;
          attribute float aSeed;
          uniform float uTime;
          uniform float uPixelRatio;
          uniform float uPointScale;
          varying float vAlpha;

          void main() {
            vec3 pos = position;
            pos.y += sin(uTime * 0.45 + aSeed) * 0.05;

            vec4 mvPosition = modelViewMatrix * vec4(pos, 1.0);
            gl_PointSize = aScale * uPixelRatio * uPointScale * (16.0 / -mvPosition.z);
            gl_Position = projectionMatrix * mvPosition;

            vAlpha = 0.35 + 0.65 * (0.5 + 0.5 * sin(uTime * 2.2 + aSeed));
          }
        `,
        fragmentShader: `
          varying float vAlpha;
          void main() {
            float dist = length(gl_PointCoord - vec2(0.5));
            if (dist > 0.5) discard;
            float glow = pow(1.0 - dist * 2.0, 2.3);
            vec3 starColor = mix(vec3(0.95, 0.78, 0.48), vec3(1.0, 0.98, 0.92), glow);
            gl_FragColor = vec4(starColor, glow * vAlpha * 0.88);
          }
        `
      });

      const stars = new THREE.Points(starGeo, starMat);
      loomGroup.add(stars);
      disposables.push(starGeo, starMat);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camCfg = getCameraConfig(w, h);
        camera.fov = camCfg.fov;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        const pr = Math.min(window.devicePixelRatio || 1, w < 768 ? 1.75 : 2);
        renderer.setPixelRatio(pr);
        renderer.setSize(w, h);
        starMat.uniforms.uPixelRatio.value = pr;
        starMat.uniforms.uPointScale.value = camCfg.pointScale;
        skyMat.uniforms.uNebulaScale.value = camCfg.nebulaScale;
        portMat.size = 0.075 * camCfg.pointScale;
      };
      window.addEventListener('resize', handleResize);

      const animate = () => {
        const elapsed = Math.max(0, (performance.now() - startTime) / 1000);

        skyMat.uniforms.uTime.value = elapsed;
        filamentMat.uniforms.uTime.value = elapsed;
        filamentMat.uniforms.uIntroBuild.value = Math.min(1.18, 0.25 + elapsed / 2.4);
        beamPlaneMat.uniforms.uTime.value = elapsed;
        // Slowly & steadily fire laser beam left -> right from x=-1.6 out past x=+10.5 over ~4.0s
        const fireT = Math.min(1.0, Math.max(0.0, (elapsed - 0.35) / 4.0));
        beamPlaneMat.uniforms.uBeamHead.value = -1.6 + Math.pow(fireT, 0.92) * 12.2;
        starMat.uniforms.uTime.value = elapsed;

        // Automated dramatic energy surge once beam extends (~4.4s)
        if (!autoSurgeFiredRef.current && elapsed >= 4.4) {
          autoSurgeFiredRef.current = true;
          surgeTriggerRef.current = elapsed;
        }

        const timeSinceSurge = elapsed - surgeTriggerRef.current;
        const isSurging = timeSinceSurge >= 0 && timeSinceSurge < 2.2;
        if (isSurging) {
          filamentMat.uniforms.uSurgeProgress.value = (timeSinceSurge / 1.8) * 1.18;
          beamPlaneMat.uniforms.uSurgeHead.value = -2.2 + (timeSinceSurge / 1.95) * 12.6;
          beamPlaneMat.uniforms.uSurgeBoost.value = Math.sin((timeSinceSurge / 2.2) * Math.PI);
        } else {
          filamentMat.uniforms.uSurgeProgress.value = -1.0;
          beamPlaneMat.uniforms.uSurgeHead.value = -10.0;
          beamPlaneMat.uniforms.uSurgeBoost.value = 0.0;
        }

        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.055;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.055;

        if (orbitActiveRef.current) {
          const orbitTheta = elapsed * 0.38;
          const radius = camCfg.orbitRadius;
          camera.position.x = camCfg.lookX + Math.sin(orbitTheta) * radius * 0.55 + currentPointer.x * 0.25;
          camera.position.y = 0.25 + Math.sin(orbitTheta * 0.7) * 0.7 - currentPointer.y * 0.2;
          camera.position.z = Math.cos(orbitTheta) * radius;
        } else {
          const camZ = camCfg.baseZ - Math.min(0.45, elapsed * 0.055);
          camera.position.x = camCfg.camX + currentPointer.x * 0.32;
          camera.position.y = -currentPointer.y * 0.2;
          camera.position.z = camZ;
        }
        camera.lookAt(camCfg.lookX, 0, 0);

        latticeGroup.rotation.x += 0.0045;

        const surgeBoost = isSurging ? 1.24 : 1.0;
        glowSprites.forEach((sprite, idx) => {
          const pulse = (1 + Math.sin(elapsed * 2.5 + idx) * 0.04) * surgeBoost;
          sprite.scale.set(
            sprite.userData.baseSx * pulse,
            sprite.userData.baseSy * pulse,
            1
          );
        });

        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };

      animationId = requestAnimationFrame(animate);

      return () => {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('resize', handleResize);
        container.removeEventListener('pointerdown', handleTriggerSurge);
        disposables.forEach((item) => item.dispose?.());
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.warn('Temporal Loom WebGL initialization skipped:', err);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('keydown', handleKeyDown);
        container.removeEventListener('pointerdown', handleTriggerSurge);
      };
    }
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[10000] bg-[#040305] overflow-hidden select-none transition-all duration-1000 ease-in-out ${
        isExiting ? 'opacity-0 scale-105 pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Fallback Radial Warm Core Aura */}
      <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_65%_45%_at_55%_50%,rgba(229,195,122,0.22),rgba(140,98,57,0.08)_45%,transparent_75%)]" />

      {/* Interactive Three.js Canvas Mount */}
      <div ref={mountRef} className="absolute inset-0 w-full h-full cursor-crosshair" />

      {/* Top-Left Title */}
      <div className="pointer-events-none absolute top-6 left-6 sm:top-8 sm:left-9 z-10 flex items-center gap-2.5">
        <span className="w-2.5 h-2.5 rounded-full bg-[#E5C37A] shadow-[0_0_12px_rgba(229,195,122,0.9)] animate-pulse" />
        <span className="font-mono text-xs sm:text-sm tracking-[0.2em] uppercase text-[#F2F4F8]/95">
          Temporal Loom
        </span>
      </div>

      {/* Bottom Responsive Controls, Progress Bar & Skip */}
      <div className="pointer-events-none absolute bottom-5 sm:bottom-6 inset-x-4 sm:inset-x-8 z-20 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        {/* Interactive Controls */}
        <div className="pointer-events-auto flex items-center justify-center sm:justify-start gap-3 sm:gap-4 text-[10px] sm:text-[11px] font-mono text-[#A7AFBA]/85">
          <span className="inline-flex items-center gap-1.5">
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[#F2F4F8] text-[9px] sm:text-[10px]">
              TAP / CLICK
            </kbd>
            surge
          </span>
          <button
            type="button"
            onClick={() => {
              orbitActiveRef.current = !orbitActiveRef.current;
              setOrbitActive(orbitActiveRef.current);
            }}
            className="inline-flex items-center gap-1.5 hover:text-[#E5C37A] transition-colors"
          >
            <kbd
              className={`px-1.5 py-0.5 rounded border text-[9px] sm:text-[10px] ${
                orbitActive
                  ? 'bg-[#C8A45C] text-[#0B0C0F] border-[#C8A45C]'
                  : 'bg-white/10 border-white/15 text-[#F2F4F8]'
              }`}
            >
              O
            </kbd>
            orbit
          </button>
          <button
            type="button"
            onClick={() => replayResetRef.current?.()}
            className="inline-flex items-center gap-1.5 hover:text-[#E5C37A] transition-colors"
          >
            <kbd className="px-1.5 py-0.5 rounded bg-white/10 border border-white/15 text-[#F2F4F8] text-[9px] sm:text-[10px]">
              R
            </kbd>
            replay
          </button>
        </div>

        {/* Bottom Row on Mobile / Centered + Right on Desktop */}
        <div className="flex items-center justify-between sm:justify-end gap-4 sm:contents">
          <div className="sm:absolute sm:left-1/2 sm:-translate-x-1/2 flex-1 sm:flex-initial max-w-[200px] sm:w-52 h-[2px] rounded-full bg-white/10 overflow-hidden">
            <div
              key={progressKey}
              className="w-full h-full bg-gradient-to-r from-[#C8A45C]/50 via-[#FFF4DC] to-[#C8A45C]/50 origin-left"
              style={{
                transform: 'scaleX(0)',
                animation: `loomProgress ${durationMs}ms linear forwards`
              }}
            />
          </div>

          {onSkip && (
            <button
              type="button"
              onClick={onSkip}
              className="pointer-events-auto font-mono text-[11px] tracking-[0.15em] uppercase text-[#F2F4F8]/75 hover:text-[#E5C37A] transition-colors duration-300 shrink-0"
            >
              Skip &rarr;
            </button>
          )}
        </div>
      </div>
    </div>
  );
};

export default TemporalLoomIntro;
