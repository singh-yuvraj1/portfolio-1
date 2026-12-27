import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import pirateSceneImg from '../../assets/pirate-ship-scene.jpg';

const createMistTexture = () => {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d');
  const half = size / 2;
  const grad = ctx.createRadialGradient(half, half, 0, half, half, half);
  grad.addColorStop(0, 'rgba(175, 212, 222, 0.28)');
  grad.addColorStop(0.5, 'rgba(95, 138, 152, 0.1)');
  grad.addColorStop(1, 'rgba(40, 68, 82, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);
  return new THREE.CanvasTexture(canvas);
};

/**
 * PirateShipIntro
 * Photorealistic Pirates of the Caribbean inspired 3D cinema intro:
 * - High-resolution movie-grade matte plate animated in Three.js with ocean swell distortion,
 *   flickering lantern warmth, sword lightning glint & periodic storm flashes
 * - Real-time 3D whipping "Yuvraj Singh" pirate flag attached to the foremast peak
 * - Volumetric 3D storm rain streaks, whitewater bow spray & drifting sea mist
 */
export const PirateShipIntro = ({
  durationMs = 7500,
  isExiting = false,
  onReplay,
  onSkip
}) => {
  const mountRef = useRef(null);
  const [orbitActive, setOrbitActive] = useState(false);
  const [progressKey, setProgressKey] = useState(0);

  const orbitActiveRef = useRef(false);
  const gustRef = useRef(0);
  const lightningRef = useRef(0);
  const replayResetRef = useRef(null);
  const onReplayRef = useRef(onReplay);
  onReplayRef.current = onReplay;

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationId = null;
    let renderer = null;
    let startTime = performance.now();

    const targetPointer = { x: 0, y: 0 };
    const currentPointer = { x: 0, y: 0 };

    const handlePointerMove = (e) => {
      targetPointer.x = (e.clientX / window.innerWidth) * 2 - 1;
      targetPointer.y = (e.clientY / window.innerHeight) * 2 - 1;
    };

    const handleTriggerStorm = () => {
      gustRef.current = 1.0;
      lightningRef.current = 1.0;
    };

    const resetSequence = () => {
      startTime = performance.now();
      gustRef.current = 0.85;
      lightningRef.current = 0.95;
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
    container.addEventListener('pointerdown', handleTriggerStorm);

    const disposables = [];

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;
      const isCompact = width < 768;

      // 16:9 cinema plate world dimensions: 16 x 9 units
      const PLATE_W = 16;
      const PLATE_H = 9;

      const getCameraConfig = (w, h) => {
        const aspect = w / Math.max(1, h);
        const fov = aspect < 0.75 ? 46 : 36;
        const halfTan = Math.tan((fov * Math.PI) / 360);

        if (aspect < 0.75) {
          // Mobile portrait: frame the "S.Yuvraj" mainmast flag, top skull flag & sword-raising captain
          return { fov, baseZ: 14.2, lookX: -0.05, lookY: 0.2 };
        }
        // Desktop / tablet: fill viewport cleanly with zero edge clipping of the 16x9 cinema plate
        const zFitH = (PLATE_H * 0.5) / halfTan;
        const zFitW = (PLATE_W * 0.5) / (halfTan * aspect);
        const baseZ = Math.min(zFitH, zFitW) * 0.97;
        return { fov, baseZ, lookX: 0.0, lookY: 0.0 };
      };

      let camCfg = getCameraConfig(width, height);

      const scene = new THREE.Scene();
      scene.background = new THREE.Color('#091318');

      const camera = new THREE.PerspectiveCamera(camCfg.fov, width / height, 0.1, 80);
      camera.position.set(0, 0, camCfg.baseZ);
      camera.lookAt(camCfg.lookX, camCfg.lookY, 0);

      renderer = new THREE.WebGLRenderer({
        antialias: !isCompact,
        powerPreference: 'high-performance',
        alpha: false
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isCompact ? 1.4 : 2));
      renderer.toneMapping = THREE.ACESFilmicToneMapping;
      renderer.toneMappingExposure = 1.04;
      container.appendChild(renderer.domElement);

      const maxAniso = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);

      // Root Ship Stage Group (gently rides the storm swells)
      const shipStageGroup = new THREE.Group();
      scene.add(shipStageGroup);

      // 1. Live-Animated Photorealistic Movie Scene Shader Plane
      const textureLoader = new THREE.TextureLoader();
      const sceneTexture = textureLoader.load(pirateSceneImg);
      sceneTexture.colorSpace = THREE.SRGBColorSpace;
      sceneTexture.anisotropy = maxAniso;

      const plateGeo = new THREE.PlaneGeometry(PLATE_W, PLATE_H, 1, 1);
      const plateMat = new THREE.ShaderMaterial({
        uniforms: {
          uMap: { value: sceneTexture },
          uTime: { value: 0 },
          uLightning: { value: 0 },
          uWind: { value: 1 },
          uEdgeFadeV: { value: width / Math.max(1, height) < 0.75 ? 1.0 : 0.0 }
        },
        vertexShader: `
          varying vec2 vUv;
          void main() {
            vUv = uv;
            gl_Position = projectionMatrix * modelViewMatrix * vec4(position, 1.0);
          }
        `,
        fragmentShader: `
          uniform sampler2D uMap;
          uniform float uTime;
          uniform float uLightning;
          uniform float uWind;
          uniform float uEdgeFadeV;
          varying vec2 vUv;

          void main() {
            vec2 uv = vUv;

            // Subtle dynamic ocean wave ripple along waterline (bottom 21% of frame)
            float waterMask = 1.0 - smoothstep(0.11, 0.24, uv.y);
            float waveDx = sin(uv.y * 65.0 - uTime * 3.8 + uv.x * 14.0) * 0.0026;
            float waveDy = cos(uv.x * 38.0 + uTime * 2.9) * 0.0014;
            uv.x += waveDx * waterMask;
            uv.y += waveDy * waterMask;

            // Subtle cloth/sail breath distortion across upper rigging
            float skyMask = smoothstep(0.32, 0.85, uv.y);
            uv.x += sin(uv.y * 12.0 - uTime * 2.2) * 0.0006 * skyMask;

            // Live wind flutter across the topmost masthead skull pirate flag
            float flagMaskX = smoothstep(0.340, 0.355, vUv.x) * (1.0 - smoothstep(0.405, 0.416, vUv.x));
            float flagMaskY = smoothstep(0.876, 0.892, vUv.y) * (1.0 - smoothstep(0.958, 0.974, vUv.y));
            float flagMask = flagMaskX * flagMaskY;
            float flagPin = clamp((0.412 - vUv.x) / 0.06, 0.0, 1.0);
            float flagWave = sin(vUv.x * 130.0 + uTime * (4.8 * uWind));
            uv.y += flagWave * 0.0022 * uWind * flagMask * flagPin;
            uv.x += cos(vUv.y * 90.0 - uTime * (4.2 * uWind)) * 0.0008 * uWind * flagMask * flagPin;

            // Gentle wind billow across central ("S.Yuvraj" / "Creative Developer") & foremast ("yuvrajj.runs-on.dev") sails
            float mainMaskX = smoothstep(0.312, 0.348, vUv.x) * (1.0 - smoothstep(0.468, 0.498, vUv.x));
            float mainMaskY = smoothstep(0.305, 0.345, vUv.y) * (1.0 - smoothstep(0.715, 0.755, vUv.y));
            float foreMaskX = smoothstep(0.505, 0.535, vUv.x) * (1.0 - smoothstep(0.630, 0.660, vUv.x));
            float foreMaskY = smoothstep(0.505, 0.545, vUv.y) * (1.0 - smoothstep(0.735, 0.775, vUv.y));
            float mainMask = max(mainMaskX * mainMaskY, foreMaskX * foreMaskY);
            float mainBillow = sin(vUv.y * 26.0 - uTime * (2.5 * uWind) + vUv.x * 18.0);
            uv.x += mainBillow * 0.0017 * uWind * mainMask;
            uv.y += cos(vUv.x * 34.0 + uTime * (2.1 * uWind)) * 0.0010 * uWind * mainMask;

            vec4 tex = texture2D(uMap, clamp(uv, 0.001, 0.999));
            vec3 col = tex.rgb;
            col *= 1.0 + flagWave * 0.075 * flagMask * flagPin + mainBillow * 0.045 * mainMask;

            // Flickering warm amber glow around ship lanterns & stern windows
            float flicker = 0.85 + 0.15 * sin(uTime * 11.0) * cos(uTime * 17.0);
            float dStern = length((vUv - vec2(0.20, 0.34)) * vec2(1.6, 1.0));
            float dDeck1 = length((vUv - vec2(0.51, 0.33)) * vec2(1.6, 1.0));
            float dDeck2 = length((vUv - vec2(0.55, 0.32)) * vec2(1.6, 1.0));
            float lanternHalo =
              exp(-dStern * dStern * 110.0) +
              exp(-dDeck1 * dDeck1 * 180.0) +
              exp(-dDeck2 * dDeck2 * 180.0);
            col += vec3(1.0, 0.62, 0.22) * lanternHalo * 0.18 * flicker;

            // Lightning illumination on clouds & cutlass blade glint
            float cloudGlowMask = smoothstep(0.35, 0.95, vUv.y);
            col += vec3(0.55, 0.78, 0.92) * uLightning * 0.38 * cloudGlowMask;

            float dSword = length((vUv - vec2(0.654, 0.482)) * vec2(1.8, 1.0));
            float swordGlint = exp(-dSword * dSword * 360.0);
            col += vec3(0.88, 0.97, 1.0) * swordGlint * (0.25 + uLightning * 0.9);

            // Soft ocean crest specular shimmer
            float seaGlint = max(0.0, sin(vUv.x * 46.0 - uTime * 3.1 + sin(vUv.y * 55.0)));
            col += vec3(0.45, 0.72, 0.80) * pow(seaGlint, 10.0) * waterMask * (0.08 + uLightning * 0.25);

            // Portrait mobile top/bottom atmospheric blend into background
            if (uEdgeFadeV > 0.5) {
              float topBlend = smoothstep(1.0, 0.88, vUv.y);
              float botBlend = smoothstep(0.0, 0.12, vUv.y);
              vec3 bgCol = mix(vec3(0.025, 0.06, 0.08), vec3(0.04, 0.075, 0.10), vUv.y);
              col = mix(bgCol, col, topBlend * botBlend);
            }

            gl_FragColor = vec4(col, 1.0);
          }
        `
      });
      const plateMesh = new THREE.Mesh(plateGeo, plateMat);
      shipStageGroup.add(plateMesh);
      disposables.push(sceneTexture, plateGeo, plateMat);

      // 2. Diagonal Storm Rain Streaks & Sea-Spray Foam Layered Over Scene
      const rainCount = isCompact ? 130 : 300;
      const rainPos = new Float32Array(rainCount * 6);
      for (let i = 0; i < rainCount; i++) {
        const rx = (Math.random() - 0.5) * 18;
        const ry = (Math.random() - 0.5) * 11;
        const rz = 0.5 + Math.random() * 3.5;
        rainPos[i * 6] = rx;
        rainPos[i * 6 + 1] = ry;
        rainPos[i * 6 + 2] = rz;
        rainPos[i * 6 + 3] = rx - 0.15;
        rainPos[i * 6 + 4] = ry - 0.52;
        rainPos[i * 6 + 5] = rz;
      }
      const rainGeo = new THREE.BufferGeometry();
      rainGeo.setAttribute('position', new THREE.BufferAttribute(rainPos, 3));
      const rainMat = new THREE.LineBasicMaterial({
        color: 0xaad8e4,
        transparent: true,
        opacity: 0.24
      });
      scene.add(new THREE.LineSegments(rainGeo, rainMat));

      // Whitewater bow spray particles kicking off the ship's prow
      const sprayCount = isCompact ? 40 : 85;
      const sprayPos = new Float32Array(sprayCount * 3);
      const sprayVel = [];
      for (let i = 0; i < sprayCount; i++) {
        sprayPos[i * 3] = 0.8 + Math.random() * 2.2;
        sprayPos[i * 3 + 1] = -3.1 + Math.random() * 0.8;
        sprayPos[i * 3 + 2] = 0.25 + Math.random() * 0.8;
        sprayVel.push({
          vx: -(0.7 + Math.random() * 1.2),
          vy: 0.9 + Math.random() * 1.4,
          life: Math.random()
        });
      }
      const sprayGeo = new THREE.BufferGeometry();
      sprayGeo.setAttribute('position', new THREE.BufferAttribute(sprayPos, 3));
      const sprayMat = new THREE.PointsMaterial({
        color: 0xdcf4f8,
        size: isCompact ? 0.095 : 0.068,
        transparent: true,
        opacity: 0.52
      });
      scene.add(new THREE.Points(sprayGeo, sprayMat));

      // Drifting foreground sea mist
      const mistTex = createMistTexture();
      const mistMat = new THREE.SpriteMaterial({
        map: mistTex,
        transparent: true,
        opacity: 0.34,
        depthWrite: false
      });
      const mistSprites = [];
      const mistCount = isCompact ? 4 : 8;
      for (let m = 0; m < mistCount; m++) {
        const sprite = new THREE.Sprite(mistMat);
        sprite.position.set(
          (Math.random() - 0.5) * 14,
          -2.4 + Math.random() * 1.4,
          0.35 + Math.random() * 1.2
        );
        const s = 3.8 + Math.random() * 3.5;
        sprite.scale.set(s * 2.0, s * 0.72, 1);
        scene.add(sprite);
        mistSprites.push({ sprite, speed: 0.45 + Math.random() * 0.45, baseX: sprite.position.x });
      }
      disposables.push(rainGeo, rainMat, sprayGeo, sprayMat, mistTex, mistMat);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        camCfg = getCameraConfig(w, h);
        plateMat.uniforms.uEdgeFadeV.value = w / Math.max(1, h) < 0.75 ? 1.0 : 0.0;
        camera.fov = camCfg.fov;
        camera.aspect = w / Math.max(1, h);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      let lastNow = performance.now();
      const animate = () => {
        animationId = requestAnimationFrame(animate);
        const now = performance.now();
        const dt = Math.min(0.04, Math.max(0.008, (now - lastNow) / 1000));
        lastNow = now;
        const t = (now - startTime) / 1000;

        gustRef.current = Math.max(0, gustRef.current - 0.015);
        const windBoost = 1 + gustRef.current * 1.3;

        // Periodic lightning flashes illuminating storm clouds, sword glint, & 3D flag
        const autoFlash =
          Math.exp(-Math.pow((t % 3.4) - 0.8, 2) * 38) * 0.95 +
          Math.exp(-Math.pow((t % 3.4) - 1.0, 2) * 58) * 0.65;
        lightningRef.current = Math.max(0, lightningRef.current - 0.045);
        const flash = Math.min(1.2, autoFlash + lightningRef.current);

        plateMat.uniforms.uTime.value = t;
        plateMat.uniforms.uLightning.value = flash;
        plateMat.uniforms.uWind.value = windBoost;

        // Gentle ship swell pitching & heave
        shipStageGroup.position.y = Math.sin(t * 1.55) * 0.085;
        shipStageGroup.rotation.z = Math.sin(t * 1.25) * 0.012;

        // Driving diagonal storm rain
        for (let i = 0; i < rainCount; i++) {
          const idx = i * 6;
          rainPos[idx] -= 4.5 * dt;
          rainPos[idx + 1] -= 15.5 * dt;
          if (rainPos[idx + 1] < -5.8) {
            rainPos[idx] = (Math.random() - 0.5) * 18 + 2;
            rainPos[idx + 1] = 5.5 + Math.random() * 1.5;
          }
          rainPos[idx + 3] = rainPos[idx] - 0.15;
          rainPos[idx + 4] = rainPos[idx + 1] - 0.52;
        }
        rainGeo.attributes.position.needsUpdate = true;

        // Bow sea-spray particles
        for (let i = 0; i < sprayCount; i++) {
          const sv = sprayVel[i];
          sv.life += dt * 1.15;
          if (sv.life > 1) {
            sv.life = 0;
            sprayPos[i * 3] = 0.6 + Math.random() * 2.3;
            sprayPos[i * 3 + 1] = -3.2 + Math.random() * 0.3;
          } else {
            sprayPos[i * 3] += sv.vx * dt;
            sprayPos[i * 3 + 1] += (sv.vy - sv.life * 2.4) * dt;
          }
        }
        sprayGeo.attributes.position.needsUpdate = true;

        // Drifting mist
        for (let m = 0; m < mistSprites.length; m++) {
          const item = mistSprites[m];
          item.sprite.position.x = ((item.baseX + t * item.speed + 8) % 16) - 8;
        }

        // Smooth cinema dolly push-in + subtle pointer parallax / orbit
        currentPointer.x += (targetPointer.x - currentPointer.x) * 0.05;
        currentPointer.y += (targetPointer.y - currentPointer.y) * 0.05;

        const dolly = Math.min(0.45, t * 0.06);
        if (orbitActiveRef.current) {
          const osc = Math.sin(t * 0.9) * 1.35;
          camera.position.set(
            camCfg.lookX + osc,
            camCfg.lookY + 0.18,
            camCfg.baseZ - dolly
          );
        } else {
          camera.position.set(
            camCfg.lookX + currentPointer.x * 0.38,
            camCfg.lookY - currentPointer.y * 0.2,
            camCfg.baseZ - dolly
          );
        }
        camera.lookAt(camCfg.lookX, camCfg.lookY, 0);

        renderer.render(scene, camera);
      };

      animate();

      return () => {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('keydown', handleKeyDown);
        window.removeEventListener('resize', handleResize);
        container.removeEventListener('pointerdown', handleTriggerStorm);

        disposables.forEach((res) => {
          if (res && typeof res.dispose === 'function') res.dispose();
        });
        renderer?.dispose();
        if (renderer?.domElement?.parentNode === container) {
          container.removeChild(renderer.domElement);
        }
      };
    } catch {
      return undefined;
    }
  }, []);

  return (
    <div
      className={`fixed inset-0 z-[10000] bg-[#091318] overflow-hidden select-none transition-all duration-1000 ease-out ${
        isExiting ? 'opacity-0 scale-[1.03] pointer-events-none' : 'opacity-100 scale-100'
      }`}
    >
      {/* Photorealistic 3D Storm Galleon & Live WebGL Stage */}
      <div ref={mountRef} className="w-full h-full cursor-pointer" />

      {/* Cinematic Film Vignette */}
      <div
        aria-hidden="true"
        className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,transparent_48%,rgba(3,8,12,0.72)_100%)]"
      />

      {/* Top Left Title Plaque */}
      <div className="pointer-events-none absolute top-4 left-4 sm:top-6 sm:left-7 z-20 flex items-center gap-2.5 px-3.5 py-1.5 rounded-full border border-[rgba(200,164,92,0.35)] bg-[#060f14]/75 backdrop-blur-md">
        <span className="w-2 h-2 rounded-full bg-[#E5C37A] animate-pulse" />
        <span className="font-mono text-[10px] sm:text-xs uppercase tracking-[0.2em] text-[#E5C37A]">
          Voyage of Yuvraj Singh
        </span>
      </div>

      {/* Top Right Controls */}
      <div className="absolute top-4 right-4 sm:top-6 sm:right-7 z-20 flex items-center gap-2">
        <button
          type="button"
          onClick={() => {
            orbitActiveRef.current = !orbitActiveRef.current;
            setOrbitActive(orbitActiveRef.current);
          }}
          className={`px-3 py-1.5 rounded-full border font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] transition-colors backdrop-blur-md ${
            orbitActive
              ? 'border-[#C8A45C] bg-[#C8A45C]/20 text-[#E5C37A]'
              : 'border-white/15 bg-[#060f14]/75 text-[#A7AFBA] hover:text-[#F2F4F8]'
          }`}
        >
          Orbit (O)
        </button>

        <button
          type="button"
          onClick={() => replayResetRef.current?.()}
          className="px-3 py-1.5 rounded-full border border-white/15 bg-[#060f14]/75 font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#A7AFBA] hover:text-[#F2F4F8] transition-colors backdrop-blur-md"
        >
          Replay (R)
        </button>

        {onSkip && (
          <button
            type="button"
            onClick={onSkip}
            className="px-3.5 py-1.5 rounded-full border border-[#C8A45C]/45 bg-[#C8A45C]/15 font-mono text-[10px] sm:text-xs uppercase tracking-[0.14em] text-[#E5C37A] hover:bg-[#C8A45C] hover:text-[#0B0C0F] transition-colors backdrop-blur-md"
          >
            Skip &rarr;
          </button>
        )}
      </div>

      {/* Bottom Progress Bar */}
      <div className="pointer-events-none absolute bottom-5 inset-x-0 flex flex-col items-center gap-2.5 z-20 px-4">
        <span className="font-mono text-[10px] sm:text-[11px] uppercase tracking-[0.2em] text-[#A7AFBA]/85">
          Tap storm for lightning &amp; wind gale · Setting Sail
        </span>
        <div className="w-48 sm:w-64 h-[2px] rounded-full bg-white/10 overflow-hidden">
          <div
            key={progressKey}
            className="h-full bg-gradient-to-r from-[#C8A45C] via-[#E5C37A] to-[#C8A45C] origin-left"
            style={{
              animation: `pirateIntroFill ${durationMs}ms linear forwards`
            }}
          />
        </div>
      </div>

      <style>{`
        @keyframes pirateIntroFill {
          from { transform: scaleX(0); }
          to { transform: scaleX(1); }
        }
      `}</style>
    </div>
  );
};

export default PirateShipIntro;
