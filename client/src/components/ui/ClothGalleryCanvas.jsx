import { useEffect, useRef } from 'react';
import * as THREE from 'three';

/**
 * Generates clean full-bleed woven cloth textures for the front and back faces
 * of each project tapestry (front = crisp artwork + subtle linen weave,
 * back = warm linen cloth with faint reversed artwork bleed-through).
 */
const createBannerTextures = (img, maxAnisotropy = 4, isCompact = false) => {
  const width = isCompact ? 512 : 1024;
  const height = isCompact ? 370 : 740;

  // Front face canvas
  const frontCanvas = document.createElement('canvas');
  frontCanvas.width = width;
  frontCanvas.height = height;
  const fCtx = frontCanvas.getContext('2d');

  fCtx.fillStyle = '#12151C';
  fCtx.fillRect(0, 0, width, height);

  const imgAspect = img.naturalWidth / Math.max(1, img.naturalHeight);
  const targetAspect = width / height;
  let drawW = width;
  let drawH = height;
  let offsetX = 0;
  let offsetY = 0;

  if (imgAspect > targetAspect) {
    drawW = height * imgAspect;
    offsetX = (width - drawW) / 2;
  } else {
    drawH = width / imgAspect;
    offsetY = (height - drawH) / 2;
  }

  fCtx.drawImage(img, offsetX, offsetY, drawW, drawH);

  // Subtle woven textile cross-hatch grain across artwork
  fCtx.strokeStyle = 'rgba(255, 250, 240, 0.032)';
  fCtx.lineWidth = 1;
  for (let x = 0; x < width; x += 6) {
    fCtx.beginPath();
    fCtx.moveTo(x, 0);
    fCtx.lineTo(x, height);
    fCtx.stroke();
  }
  for (let y = 0; y < height; y += 6) {
    fCtx.beginPath();
    fCtx.moveTo(0, y);
    fCtx.lineTo(width, y);
    fCtx.stroke();
  }

  // Soft top seam shadow where fabric hangs off the rail
  const topGrad = fCtx.createLinearGradient(0, 0, 0, 36);
  topGrad.addColorStop(0, 'rgba(10, 10, 12, 0.34)');
  topGrad.addColorStop(1, 'rgba(10, 10, 12, 0)');
  fCtx.fillStyle = topGrad;
  fCtx.fillRect(0, 0, width, 36);

  // Back face canvas (warm translucent cloth backing with subtle bleed-through)
  const backCanvas = document.createElement('canvas');
  backCanvas.width = 512;
  backCanvas.height = 370;
  const bCtx = backCanvas.getContext('2d');

  bCtx.fillStyle = '#DCD6C8';
  bCtx.fillRect(0, 0, 512, 370);

  bCtx.save();
  bCtx.globalAlpha = 0.16;
  bCtx.translate(512, 0);
  bCtx.scale(-1, 1);
  bCtx.drawImage(frontCanvas, 0, 0, 512, 370);
  bCtx.restore();

  bCtx.strokeStyle = 'rgba(80, 65, 48, 0.065)';
  bCtx.lineWidth = 1;
  for (let x = 0; x < 512; x += 5) {
    bCtx.beginPath();
    bCtx.moveTo(x, 0);
    bCtx.lineTo(x, 370);
    bCtx.stroke();
  }
  for (let y = 0; y < 370; y += 5) {
    bCtx.beginPath();
    bCtx.moveTo(0, y);
    bCtx.lineTo(512, y);
    bCtx.stroke();
  }

  const frontTex = new THREE.CanvasTexture(frontCanvas);
  frontTex.colorSpace = THREE.SRGBColorSpace;
  frontTex.anisotropy = maxAnisotropy;
  frontTex.needsUpdate = true;

  const backTex = new THREE.CanvasTexture(backCanvas);
  backTex.colorSpace = THREE.SRGBColorSpace;
  backTex.anisotropy = maxAnisotropy;
  backTex.needsUpdate = true;

  return { frontTex, backTex };
};

const createFallbackBackTexture = (maxAnisotropy = 4) => {
  const canvas = document.createElement('canvas');
  canvas.width = 256;
  canvas.height = 256;
  const ctx = canvas.getContext('2d');
  ctx.fillStyle = '#DFD9CB';
  ctx.fillRect(0, 0, 256, 256);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAnisotropy;
  return tex;
};

/**
 * Verlet cloth grid simulator (cols x rows).
 * Top row stays pinned along the curved ring rail; gravity, breeze, spin air-drag,
 * and cursor deflection create realistic organic fabric ripples.
 */
const createVerletCloth = (cols, rows, restW, restH, ringRadius) => {
  const count = (cols + 1) * (rows + 1);
  const pos = new Float32Array(count * 3);
  const old = new Float32Array(count * 3);
  const pinned = new Uint8Array(count);

  const dx = restW / cols;
  const dy = restH / rows;

  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const idx = r * (cols + 1) + c;
      const u = c / cols;
      const v = 1 - r / rows;
      const localX = (u - 0.5) * restW;
      const localY = (v - 0.5) * restH;

      const arcAngle = localX / ringRadius;
      const px = Math.sin(arcAngle) * ringRadius;
      const pz = Math.cos(arcAngle) * ringRadius;

      pos[idx * 3] = px;
      pos[idx * 3 + 1] = localY;
      pos[idx * 3 + 2] = pz;
      old[idx * 3] = px;
      old[idx * 3 + 1] = localY;
      old[idx * 3 + 2] = pz;
      pinned[idx] = r === 0 ? 1 : 0;
    }
  }

  const constraints = [];
  const addConstraint = (a, b, rest) => {
    constraints.push(a, b, rest);
  };

  const diag = Math.hypot(dx, dy);
  for (let r = 0; r <= rows; r++) {
    for (let c = 0; c <= cols; c++) {
      const i = r * (cols + 1) + c;
      if (c < cols) addConstraint(i, i + 1, dx);
      if (r < rows) addConstraint(i, i + (cols + 1), dy);
      if (c < cols && r < rows) {
        addConstraint(i, i + (cols + 1) + 1, diag);
        addConstraint(i + 1, i + (cols + 1), diag);
      }
      if (c < cols - 1) addConstraint(i, i + 2, dx * 2);
      if (r < rows - 1) addConstraint(i, i + (cols + 1) * 2, dy * 2);
    }
  }

  return { cols, rows, count, pos, old, pinned, constraints };
};

export const ClothGalleryCanvas = ({
  projects,
  rotationDegRef,
  velocityRef,
  highlightedId,
  onSelectProject,
  onStepByWheel,
  onPointerDownStage,
  onHoverChange
}) => {
  const mountRef = useRef(null);
  const highlightedIdRef = useRef(highlightedId);
  const dragMovedRef = useRef(0);
  const pointerDownPosRef = useRef({ x: 0, y: 0 });
  const isPointerDownRef = useRef(false);

  useEffect(() => {
    highlightedIdRef.current = highlightedId;
  }, [highlightedId]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container || !projects.length) return;

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 520;
    const isMobileCanvas = width < 768;

    const scene = new THREE.Scene();

    const camera = new THREE.PerspectiveCamera(34, width / height, 0.1, 70);
    const updateCameraFraming = (w, h) => {
      camera.aspect = w / Math.max(1, h);
      if (w < 520) {
        camera.fov = 45;
        camera.position.set(0, 1.38, 8.95);
      } else if (w < 920) {
        camera.fov = 38;
        camera.position.set(0, 1.24, 7.25);
      } else {
        camera.fov = 34;
        camera.position.set(0, 1.12, 6.25);
      }
      camera.lookAt(0, -0.06, 0);
      camera.updateProjectionMatrix();
    };
    updateCameraFraming(width, height);

    const renderer = new THREE.WebGLRenderer({
      antialias: !isMobileCanvas,
      alpha: true,
      powerPreference: 'high-performance'
    });
    renderer.setSize(width, height);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, isMobileCanvas ? 1.35 : 1.75));
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    container.appendChild(renderer.domElement);

    const maxAnisotropy = Math.min(8, renderer.capabilities.getMaxAnisotropy?.() || 4);

    // Balanced studio lighting for crisp project colors and natural cloth folds
    const ambientLight = new THREE.AmbientLight(0xfaf6ee, 1.65);
    scene.add(ambientLight);

    const keyLight = new THREE.DirectionalLight(0xfff6e5, 1.4);
    keyLight.position.set(2.2, 4.5, 5.8);
    scene.add(keyLight);

    const fillLight = new THREE.DirectionalLight(0xdbe2f0, 0.7);
    fillLight.position.set(-4.2, 1.8, 3.8);
    scene.add(fillLight);

    const backRim = new THREE.DirectionalLight(0xe5c37a, 0.55);
    backRim.position.set(0, 2.4, -4.8);
    scene.add(backRim);

    const carouselGroup = new THREE.Group();
    carouselGroup.position.y = -0.02;
    scene.add(carouselGroup);

    // Wider 3D Cloth Ring Carousel proportions (leaner mesh on mobile for 60fps)
    const ringRadius = 2.85;
    const bannerWidth = 2.12;
    const bannerHeight = 1.42;
    const segX = isMobileCanvas ? 9 : 14;
    const segY = isMobileCanvas ? 7 : 12;
    const verletIterations = isMobileCanvas ? 2 : 3;

    // Sleek circular warm bronze rail (#8A6F4D)
    const ringRailGeo = new THREE.CylinderGeometry(ringRadius, ringRadius, 0.048, 128, 1, true);
    const railMat = new THREE.MeshStandardMaterial({
      color: 0x8a6f4d,
      roughness: 0.42,
      metalness: 0.48,
      side: THREE.DoubleSide
    });
    const ringRailMesh = new THREE.Mesh(ringRailGeo, railMat);
    ringRailMesh.position.y = bannerHeight * 0.5 + 0.014;
    carouselGroup.add(ringRailMesh);

    const fallbackBackTex = createFallbackBackTexture(maxAnisotropy);
    const disposables = [ringRailGeo, railMat, fallbackBackTex];

    const angleStep = (Math.PI * 2) / projects.length;
    const clothItems = [];
    const pickTargets = [];

    projects.forEach((project, index) => {
      const centerAngle = index * angleStep;
      const geo = new THREE.PlaneGeometry(bannerWidth, bannerHeight, segX, segY);
      const cloth = createVerletCloth(segX, segY, bannerWidth, bannerHeight, ringRadius);

      const frontMat = new THREE.MeshStandardMaterial({
        color: 0xffffff,
        roughness: 0.72,
        metalness: 0.04,
        side: THREE.FrontSide,
        transparent: true,
        opacity: 1
      });

      const backMat = new THREE.MeshStandardMaterial({
        map: fallbackBackTex,
        color: 0xffffff,
        roughness: 0.85,
        metalness: 0.02,
        side: THREE.BackSide,
        transparent: true,
        opacity: 1
      });

      const holder = new THREE.Group();
      holder.rotation.y = centerAngle;

      const frontMesh = new THREE.Mesh(geo, frontMat);
      frontMesh.userData = { projectIndex: index, projectId: project.id };
      const backMesh = new THREE.Mesh(geo, backMat);
      backMesh.userData = { projectIndex: index, projectId: project.id };

      holder.add(frontMesh);
      holder.add(backMesh);
      carouselGroup.add(holder);

      pickTargets.push(frontMesh, backMesh);
      disposables.push(geo, frontMat, backMat);

      const img = new Image();
      img.decoding = 'async';
      img.crossOrigin = 'anonymous';
      img.onload = () => {
        const { frontTex, backTex } = createBannerTextures(img, maxAnisotropy, isMobileCanvas);
        frontMat.map = frontTex;
        frontMat.needsUpdate = true;
        backMat.map = backTex;
        backMat.needsUpdate = true;
        disposables.push(frontTex, backTex);
      };
      img.src = project.image;

      clothItems.push({
        index,
        projectId: project.id,
        holder,
        geometry: geo,
        cloth,
        frontMat,
        backMat,
        centerAngle,
        phase: index * 1.37
      });
    });

    // Pointer hover ripple & click raycasting
    const raycaster = new THREE.Raycaster();
    const pointerNdc = new THREE.Vector2(-99, -99);
    const hoverWorldPoint = new THREE.Vector3(999, 999, 999);
    let hasHoverHit = false;

    const updateNdcFromClient = (clientX, clientY) => {
      const rect = renderer.domElement.getBoundingClientRect();
      if (!rect.width || !rect.height) return;
      pointerNdc.x = ((clientX - rect.left) / rect.width) * 2 - 1;
      pointerNdc.y = -((clientY - rect.top) / rect.height) * 2 + 1;
    };

    const handlePointerDown = (e) => {
      if (e.button !== 0 && e.pointerType === 'mouse') return;
      isPointerDownRef.current = true;
      dragMovedRef.current = 0;
      pointerDownPosRef.current = { x: e.clientX, y: e.clientY };
      updateNdcFromClient(e.clientX, e.clientY);
      onPointerDownStage?.(e);
    };

    const handlePointerMove = (e) => {
      updateNdcFromClient(e.clientX, e.clientY);
      if (!isPointerDownRef.current) return;
      const dx = Math.abs(e.clientX - pointerDownPosRef.current.x);
      const dy = Math.abs(e.clientY - pointerDownPosRef.current.y);
      dragMovedRef.current = Math.max(dragMovedRef.current, Math.hypot(dx, dy));
    };

    const handlePointerUp = (e) => {
      if (!isPointerDownRef.current) return;
      isPointerDownRef.current = false;

      if (dragMovedRef.current < 7) {
        updateNdcFromClient(e.clientX, e.clientY);
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        if (hits.length > 0) {
          const hitIndex = hits[0].object?.userData?.projectIndex;
          if (typeof hitIndex === 'number') {
            onSelectProject?.(hitIndex);
          }
        }
      }
    };

    const handlePointerEnter = (e) => {
      if (e.pointerType !== 'touch') {
        hasHoverHit = true;
        onHoverChange?.(true);
      }
    };

    const handlePointerLeave = (e) => {
      if (e.pointerType !== 'touch') {
        hasHoverHit = false;
        hoverWorldPoint.set(999, 999, 999);
        onHoverChange?.(false);
      }
    };

    const domEl = renderer.domElement;
    domEl.addEventListener('pointerdown', handlePointerDown);
    domEl.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointermove', handlePointerMove);
    window.addEventListener('pointerup', handlePointerUp);
    domEl.addEventListener('pointerenter', handlePointerEnter);
    domEl.addEventListener('pointerleave', handlePointerLeave);
    if (onStepByWheel) {
      domEl.addEventListener('wheel', onStepByWheel, { passive: false });
    }

    const resizeObserver = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const nextW = entry.contentRect.width;
        const nextH = entry.contentRect.height;
        if (nextW > 0 && nextH > 0) {
          renderer.setSize(nextW, nextH);
          updateCameraFraming(nextW, nextH);
        }
      }
    });
    resizeObserver.observe(container);

    const clock = new THREE.Clock();
    const tmpVec = new THREE.Vector3();
    let animFrameId = null;

    const animate = () => {
      animFrameId = requestAnimationFrame(animate);
      const dt = Math.min(0.025, Math.max(0.008, clock.getDelta()));
      const elapsed = clock.elapsedTime;

      if (hasHoverHit) {
        raycaster.setFromCamera(pointerNdc, camera);
        const hits = raycaster.intersectObjects(pickTargets, false);
        if (hits.length > 0) {
          hoverWorldPoint.copy(hits[0].point);
        } else {
          hoverWorldPoint.set(999, 999, 999);
        }
      }

      const currentDeg = rotationDegRef.current || 0;
      const currentRad = THREE.MathUtils.degToRad(currentDeg);
      carouselGroup.rotation.y = currentRad;

      const spinVel = THREE.MathUtils.clamp(velocityRef.current || 0, -5, 5);

      for (let itemIdx = 0; itemIdx < clothItems.length; itemIdx++) {
        const item = clothItems[itemIdx];
        const { cloth, geometry, holder, frontMat, backMat, centerAngle, phase, projectId } = item;
        const { cols, rows, count, pos, old, pinned, constraints } = cloth;

        const worldAngle = centerAngle + currentRad;
        const frontness = (Math.cos(worldAngle) + 1) * 0.5;
        const opacity = 0.72 + 0.28 * frontness;

        frontMat.opacity = opacity;
        backMat.opacity = opacity * 0.92;
        frontMat.emissive.setHex(highlightedIdRef.current === projectId ? 0x3b2a0a : 0x000000);

        let localHoverX = 999;
        let localHoverY = 999;
        let localHoverZ = 999;
        if (hasHoverHit && hoverWorldPoint.x < 500) {
          tmpVec.copy(hoverWorldPoint);
          holder.worldToLocal(tmpVec);
          localHoverX = tmpVec.x;
          localHoverY = tmpVec.y;
          localHoverZ = tmpVec.z;
        }

        const damping = 0.94;
        const dtSq = dt * dt;

        for (let i = 0; i < count; i++) {
          if (pinned[i]) continue;
          const ix = i * 3;
          const px = pos[ix];
          const py = pos[ix + 1];
          const pz = pos[ix + 2];

          const vx = (px - old[ix]) * damping;
          const vy = (py - old[ix + 1]) * damping;
          const vz = (pz - old[ix + 2]) * damping;

          old[ix] = px;
          old[ix + 1] = py;
          old[ix + 2] = pz;

          const r = Math.floor(i / (cols + 1));
          const c = i % (cols + 1);
          const u = c / cols;
          const v = r / rows;

          const breezeMain = Math.sin(u * 4.4 + elapsed * 2.1 + phase + v * 1.7) * 2.2;
          const breezeCross = Math.cos(u * 7.1 - elapsed * 1.55 + phase * 0.6) * 0.95;
          const flutter = breezeMain + breezeCross;

          const nx = px / ringRadius;
          const nz = pz / ringRadius;
          let fx = nx * flutter - nz * spinVel * 1.65;
          const fy = -9.8;
          let fz = nz * flutter + nx * spinVel * 1.65;

          if (localHoverX < 500) {
            const dxH = px - localHoverX;
            const dyH = py - localHoverY;
            const dzH = pz - localHoverZ;
            const distSq = dxH * dxH + dyH * dyH + dzH * dzH;
            if (distSq < 0.55) {
              const push = (1 - distSq / 0.55) * 14;
              fx -= nx * push;
              fz -= nz * push;
            }
          }

          pos[ix] = px + vx + fx * dtSq;
          pos[ix + 1] = py + vy + fy * dtSq;
          pos[ix + 2] = pz + vz + fz * dtSq;
        }

        for (let iter = 0; iter < verletIterations; iter++) {
          for (let k = 0; k < constraints.length; k += 3) {
            const ia = constraints[k];
            const ib = constraints[k + 1];
            const restLen = constraints[k + 2];

            const ax = ia * 3;
            const bx = ib * 3;
            const dxC = pos[bx] - pos[ax];
            const dyC = pos[bx + 1] - pos[ax + 1];
            const dzC = pos[bx + 2] - pos[ax + 2];
            const dist = Math.hypot(dxC, dyC, dzC) || 0.0001;
            const diff = (dist - restLen) / dist;

            const pinA = pinned[ia];
            const pinB = pinned[ib];
            if (pinA && pinB) continue;

            if (pinA) {
              pos[bx] -= dxC * diff;
              pos[bx + 1] -= dyC * diff;
              pos[bx + 2] -= dzC * diff;
            } else if (pinB) {
              pos[ax] += dxC * diff;
              pos[ax + 1] += dyC * diff;
              pos[ax + 2] += dzC * diff;
            } else {
              const half = diff * 0.5;
              pos[ax] += dxC * half;
              pos[ax + 1] += dyC * half;
              pos[ax + 2] += dzC * half;
              pos[bx] -= dxC * half;
              pos[bx + 1] -= dyC * half;
              pos[bx + 2] -= dzC * half;
            }
          }
        }

        const geomPos = geometry.attributes.position;
        geomPos.array.set(pos);
        geomPos.needsUpdate = true;
        geometry.computeVertexNormals();
      }

      renderer.render(scene, camera);
    };

    // Pause WebGL + Verlet cloth simulation automatically when scrolled off-screen
    let isCanvasInView = true;
    const startLoop = () => {
      if (!animFrameId && isCanvasInView) {
        clock.getDelta();
        animate();
      }
    };
    const stopLoop = () => {
      if (animFrameId) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
    };

    const visibilityObserver = new IntersectionObserver(
      (entries) => {
        const visible = entries.some((entry) => entry.isIntersecting);
        isCanvasInView = visible;
        if (visible) {
          startLoop();
        } else {
          stopLoop();
        }
      },
      { rootMargin: '180px 0px' }
    );
    visibilityObserver.observe(container);

    startLoop();

    return () => {
      stopLoop();
      visibilityObserver.disconnect();
      resizeObserver.disconnect();
      domEl.removeEventListener('pointerdown', handlePointerDown);
      domEl.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointermove', handlePointerMove);
      window.removeEventListener('pointerup', handlePointerUp);
      domEl.removeEventListener('pointerenter', handlePointerEnter);
      domEl.removeEventListener('pointerleave', handlePointerLeave);
      if (onStepByWheel) {
        domEl.removeEventListener('wheel', onStepByWheel);
      }

      disposables.forEach((resource) => {
        if (resource && typeof resource.dispose === 'function') {
          resource.dispose();
        }
      });
      renderer.dispose();
      if (domEl.parentNode === container) {
        container.removeChild(domEl);
      }
    };
  }, [
    projects,
    rotationDegRef,
    velocityRef,
    onSelectProject,
    onStepByWheel,
    onPointerDownStage,
    onHoverChange
  ]);

  return <div ref={mountRef} className="w-full h-full" />;
};

export default ClothGalleryCanvas;
