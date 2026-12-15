import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates a high-resolution woven linen canvas texture with Georgia serif
 * quotation typography and double inset borders modeled on Woven Cloth.
 */
const createWovenClothTexture = (maxAnisotropy = 4) => {
  const width = 2048;
  const height = 1360;
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d');

  // 1. Warm woven linen base gradient
  const baseGrad = ctx.createRadialGradient(
    width * 0.48,
    height * 0.45,
    120,
    width * 0.5,
    height * 0.5,
    width * 0.72
  );
  baseGrad.addColorStop(0, '#E3D7C4');
  baseGrad.addColorStop(0.65, '#D7C8B3');
  baseGrad.addColorStop(1, '#C4B39D');
  ctx.fillStyle = baseGrad;
  ctx.fillRect(0, 0, width, height);

  // 2. Subtle cross-hatch linen textile weave pattern
  ctx.strokeStyle = 'rgba(90, 72, 52, 0.055)';
  ctx.lineWidth = 2;
  for (let x = 0; x < width; x += 6) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, height);
    ctx.stroke();
  }
  ctx.strokeStyle = 'rgba(255, 248, 236, 0.065)';
  for (let y = 0; y < height; y += 6) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(width, y);
    ctx.stroke();
  }

  // Soft fabric fiber speckles
  for (let i = 0; i < 4500; i++) {
    const sx = Math.random() * width;
    const sy = Math.random() * height;
    ctx.fillStyle = i % 2 === 0 ? 'rgba(85, 65, 45, 0.045)' : 'rgba(255, 252, 245, 0.055)';
    ctx.fillRect(sx, sy, 2, 2);
  }

  // 3. Double crimson border frame
  const inkColor = '#8E1E24';
  ctx.strokeStyle = inkColor;

  ctx.lineWidth = 10;
  ctx.strokeRect(72, 72, width - 144, height - 144);

  ctx.lineWidth = 3.5;
  ctx.strokeRect(98, 98, width - 196, height - 196);

  // 4. Typography in Georgia Serif
  ctx.fillStyle = inkColor;
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';

  // Top Monogram ("Y S")
  ctx.font = 'bold 84px Georgia, "Times New Roman", serif';
  ctx.fillText('Y S', width / 2, 245);

  // Eyebrow Sub-label
  ctx.font = '600 26px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(142, 30, 36, 0.85)';
  ctx.fillText('·  D E V E L O P E R   M A N I F E S T O  ·', width / 2, 318);

  // Main Centerpiece Quotation in Georgia Serif
  ctx.fillStyle = inkColor;
  ctx.font = 'bold 94px Georgia, "Times New Roman", serif';

  const lines = [
    '“A developer who knows',
    'how to build,',
    'not just those who',
    'know how to code”'
  ];

  const startY = 505;
  const lineHeight = 118;
  lines.forEach((line, idx) => {
    ctx.fillText(line, width / 2, startY + idx * lineHeight);
  });

  // Bottom Author Attribution
  ctx.font = '600 34px Georgia, "Times New Roman", serif';
  ctx.fillStyle = 'rgba(142, 30, 36, 0.9)';
  ctx.fillText('S .   Y U V R A J   S I N G H', width / 2, 1110);

  const texture = new THREE.CanvasTexture(canvas);
  texture.colorSpace = THREE.SRGBColorSpace;
  texture.anisotropy = maxAnisotropy;
  texture.needsUpdate = true;
  return texture;
};

/**
 * WovenClothQuote
 * Interactive 3D Three.js Verlet cloth simulation displaying the Georgia
 * developer manifesto quotation woven onto a floating billowing linen banner.
 */
export const WovenClothQuote = () => {
  const mountRef = useRef(null);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    let animationId = null;
    let renderer = null;

    const pointer = { x: 999, y: 999, vx: 0, vy: 0, active: false };
    const handlePointerMove = (e) => {
      const nx = (e.clientX / window.innerWidth) * 2 - 1;
      const ny = -(e.clientY / window.innerHeight) * 2 + 1;
      pointer.vx = nx - pointer.x;
      pointer.vy = ny - pointer.y;
      pointer.x = nx;
      pointer.y = ny;
      pointer.active = true;
    };
    window.addEventListener('pointermove', handlePointerMove, { passive: true });

    try {
      const width = container.clientWidth || window.innerWidth;
      const height = container.clientHeight || window.innerHeight;

      const scene = new THREE.Scene();

      const COLS = 40;
      const ROWS = 26;
      const CLOTH_W = 4.65;
      const CLOTH_H = 3.02;
      const restX = CLOTH_W / COLS;
      const restY = CLOTH_H / ROWS;
      const restDiag = Math.hypot(restX, restY);

      const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 50);
      const getCamZ = (aspect) => {
        const halfTan = Math.tan((38 * Math.PI) / 360);
        const zForHeight = (CLOTH_H * 1.12) / (2 * halfTan);
        const zForWidth = (CLOTH_W * 1.14) / (2 * halfTan * Math.max(0.45, aspect));
        return Math.max(zForHeight, zForWidth);
      };
      camera.position.set(0, -0.08, getCamZ(width / height));

      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: true,
        powerPreference: 'high-performance'
      });
      renderer.setSize(width, height);
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.outputColorSpace = THREE.SRGBColorSpace;
      container.appendChild(renderer.domElement);

      // Warm museum gallery lighting to accentuate cloth folds & weave
      const ambientLight = new THREE.AmbientLight('#FFF6EA', 0.95);
      scene.add(ambientLight);

      const keyLight = new THREE.DirectionalLight('#FFF3DF', 1.65);
      keyLight.position.set(-2.6, 3.2, 4.2);
      scene.add(keyLight);

      const rimLight = new THREE.DirectionalLight('#E5C37A', 0.75);
      rimLight.position.set(3.4, -1.8, 2.2);
      scene.add(rimLight);

      // ========================================================
      // VERLET CLOTH GRID SIMULATION
      // ========================================================

      const geometry = new THREE.PlaneGeometry(CLOTH_W, CLOTH_H, COLS, ROWS);
      const posAttr = geometry.attributes.position;
      const numVerts = posAttr.count;

      const curPos = new Float32Array(numVerts * 3);
      const prevPos = new Float32Array(numVerts * 3);
      const pinned = new Uint8Array(numVerts);

      for (let r = 0; r <= ROWS; r++) {
        for (let c = 0; c <= COLS; c++) {
          const idx = r * (COLS + 1) + c;
          const x = (c / COLS - 0.5) * CLOTH_W;
          const y = (0.5 - r / ROWS) * CLOTH_H;
          // Initial gentle billow depth so folds appear immediately on frame 1
          const z = Math.sin((c / COLS) * Math.PI * 1.4) * 0.16 * (r / ROWS);

          curPos[idx * 3] = x;
          curPos[idx * 3 + 1] = y;
          curPos[idx * 3 + 2] = z;

          prevPos[idx * 3] = x;
          prevPos[idx * 3 + 1] = y;
          prevPos[idx * 3 + 2] = z;

          // Pin the top edge cleanly so cloth suspends and billows below like a flag/tapestry
          if (r === 0) {
            pinned[idx] = 1;
          }
        }
      }

      // Build structural & shear constraints
      const constraints = [];
      const addConstraint = (a, b, restLen) => constraints.push([a, b, restLen]);

      for (let r = 0; r <= ROWS; r++) {
        for (let c = 0; c <= COLS; c++) {
          const idx = r * (COLS + 1) + c;
          if (c < COLS) addConstraint(idx, idx + 1, restX);
          if (r < ROWS) addConstraint(idx, idx + (COLS + 1), restY);
          if (c < COLS && r < ROWS) {
            addConstraint(idx, idx + (COLS + 1) + 1, restDiag);
            addConstraint(idx + 1, idx + (COLS + 1), restDiag);
          }
          // Bend constraints (skip-1) for silky smooth linen folds without sharp creases
          if (c < COLS - 1) addConstraint(idx, idx + 2, restX * 2);
          if (r < ROWS - 1) addConstraint(idx, idx + (COLS + 1) * 2, restY * 2);
        }
      }

      const maxAniso = renderer.capabilities.getMaxAnisotropy?.() || 4;
      const clothTexture = createWovenClothTexture(maxAniso);

      const clothMaterial = new THREE.MeshStandardMaterial({
        map: clothTexture,
        roughness: 0.88,
        metalness: 0.03,
        side: THREE.DoubleSide
      });

      const clothMesh = new THREE.Mesh(geometry, clothMaterial);
      clothMesh.rotation.set(0.06, -0.06, 0);
      scene.add(clothMesh);

      const handleResize = () => {
        if (!container || !renderer) return;
        const w = container.clientWidth || window.innerWidth;
        const h = container.clientHeight || window.innerHeight;
        const aspect = w / h;
        camera.aspect = aspect;
        camera.position.z = getCamZ(aspect);
        camera.updateProjectionMatrix();
        renderer.setSize(w, h);
      };
      window.addEventListener('resize', handleResize);

      const startTime = performance.now();
      const DAMPING = 0.975;
      const DT = 0.016;
      const DT_SQ = DT * DT;

      const animate = () => {
        const t = (performance.now() - startTime) / 1000;

        // 1. Verlet integration + 3D wind gusts + subtle pointer breeze
        for (let r = 0; r <= ROWS; r++) {
          for (let c = 0; c <= COLS; c++) {
            const idx = r * (COLS + 1) + c;
            if (pinned[idx]) continue;

            const i3 = idx * 3;
            const x = curPos[i3];
            const y = curPos[i3 + 1];
            const z = curPos[i3 + 2];

            const vx = (x - prevPos[i3]) * DAMPING;
            const vy = (y - prevPos[i3 + 1]) * DAMPING;
            const vz = (z - prevPos[i3 + 2]) * DAMPING;

            prevPos[i3] = x;
            prevPos[i3 + 1] = y;
            prevPos[i3 + 2] = z;

            // Gentle gravity + swirling fabric wind
            const windX = Math.sin(t * 1.45 + y * 1.1) * 1.15 + 0.55;
            const windY = Math.cos(t * 1.2 + x * 0.9) * 0.45 - 6.8;
            const windZ =
              Math.sin(t * 2.1 + x * 1.35 + y * 0.85) * 3.1 +
              Math.cos(t * 1.3 - x * 0.7) * 1.6;

            // Interactive cursor wind push
            let pushZ = 0;
            if (pointer.active) {
              const px = pointer.x * (CLOTH_W * 0.65);
              const py = pointer.y * (CLOTH_H * 0.65);
              const distSq = (x - px) * (x - px) + (y - py) * (y - py);
              if (distSq < 1.3) {
                pushZ = (1.3 - distSq) * 4.5;
              }
            }

            curPos[i3] = x + vx + windX * DT_SQ;
            curPos[i3 + 1] = y + vy + windY * DT_SQ;
            curPos[i3 + 2] = z + vz + (windZ + pushZ) * DT_SQ;
          }
        }

        // 2. Relax spring constraints (5 iterations for crisp non-stretchy linen)
        for (let iter = 0; iter < 5; iter++) {
          for (let k = 0; k < constraints.length; k++) {
            const [a, b, restLen] = constraints[k];
            const a3 = a * 3;
            const b3 = b * 3;

            const dx = curPos[b3] - curPos[a3];
            const dy = curPos[b3 + 1] - curPos[a3 + 1];
            const dz = curPos[b3 + 2] - curPos[a3 + 2];
            const dist = Math.sqrt(dx * dx + dy * dy + dz * dz) || 0.0001;
            const diff = (dist - restLen) / dist;

            const pinA = pinned[a];
            const pinB = pinned[b];
            if (pinA && pinB) continue;

            if (pinA) {
              curPos[b3] -= dx * diff;
              curPos[b3 + 1] -= dy * diff;
              curPos[b3 + 2] -= dz * diff;
            } else if (pinB) {
              curPos[a3] += dx * diff;
              curPos[a3 + 1] += dy * diff;
              curPos[a3 + 2] += dz * diff;
            } else {
              const halfDiff = diff * 0.5;
              curPos[a3] += dx * halfDiff;
              curPos[a3 + 1] += dy * halfDiff;
              curPos[a3 + 2] += dz * halfDiff;
              curPos[b3] -= dx * halfDiff;
              curPos[b3 + 1] -= dy * halfDiff;
              curPos[b3 + 2] -= dz * halfDiff;
            }
          }
        }

        // Upload updated vertex positions & recalculate smooth cloth normals
        posAttr.array.set(curPos);
        posAttr.needsUpdate = true;
        geometry.computeVertexNormals();

        // Subtle organic overall tilt
        clothMesh.rotation.y = -0.06 + Math.sin(t * 0.7) * 0.04;
        clothMesh.rotation.x = 0.05 + Math.cos(t * 0.55) * 0.025;

        renderer.render(scene, camera);
        animationId = requestAnimationFrame(animate);
      };

      animationId = requestAnimationFrame(animate);

      return () => {
        if (animationId) cancelAnimationFrame(animationId);
        window.removeEventListener('pointermove', handlePointerMove);
        window.removeEventListener('resize', handleResize);
        geometry.dispose();
        clothMaterial.dispose();
        clothTexture.dispose();
        if (renderer) {
          renderer.dispose();
          if (renderer.domElement && renderer.domElement.parentNode === container) {
            container.removeChild(renderer.domElement);
          }
        }
      };
    } catch (err) {
      console.warn('WovenClothQuote WebGL skipped:', err);
      return () => {
        window.removeEventListener('pointermove', handlePointerMove);
      };
    }
  }, []);

  return (
    <div
      ref={mountRef}
      className="relative w-full h-[76vh] min-h-[440px] max-h-[820px] flex items-center justify-center"
      aria-label="“A developer who knows how to build, not just those who know how to code” — S. Yuvraj Singh"
    />
  );
};

export default WovenClothQuote;
