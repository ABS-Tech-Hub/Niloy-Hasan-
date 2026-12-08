import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PhoneModel } from '../data/catalog';
import { getGtaPortRecommendation } from '../utils/antutuEngine';
import {
  buildCompositeSmartphone,
  createAfterDraw,
  createContactShadowTexture,
  detectSoftwareGl,
  drawPhoneScreenCanvas,
} from '../three/glHelpers';

export type Hero3DMode = 'crystal' | 'grid' | 'antutu';

interface Hero3DStageProps {
  mode: Hero3DMode;
  isSpinning: boolean;
  selectedPhone: PhoneModel;
  onModeChange: (mode: Hero3DMode) => void;
  onToggleSpin: () => void;
}

const _dummy = new THREE.Object3D();
const _color = new THREE.Color();

export function Hero3DStage({
  mode,
  isSpinning,
  selectedPhone,
  onModeChange,
  onToggleSpin,
}: Hero3DStageProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const [webglFailed, setWebglFailed] = useState(false);

  const stateRef = useRef({
    mode,
    isSpinning,
    selectedPhone,
    pointerX: 0,
    pointerY: 0,
    dragRotY: 0,
    dragRotX: 0,
    isDragging: false,
    lastClientX: 0,
    lastClientY: 0,
    dirtyScreen: true,
  });

  useEffect(() => {
    stateRef.current.mode = mode;
    stateRef.current.selectedPhone = selectedPhone;
    stateRef.current.dirtyScreen = true;
  }, [mode, selectedPhone]);

  useEffect(() => {
    stateRef.current.isSpinning = isSpinning;
  }, [isSpinning]);

  useEffect(() => {
    const container = mountRef.current;
    if (!container) return;

    const isSoftwareGl = detectSoftwareGl();
    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: !isSoftwareGl,
        alpha: true,
        powerPreference: 'high-performance',
      });
    } catch {
      setWebglFailed(true);
      return;
    }

    const width = container.clientWidth || 1280;
    const height = container.clientHeight || 680;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.12;
    renderer.shadowMap.enabled = !isSoftwareGl;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'hero-3d-canvas');

    container.appendChild(renderer.domElement);

    const onContextLost = (e: Event) => {
      e.preventDefault();
      setWebglFailed(true);
    };
    const onContextRestored = () => {
      setWebglFailed(false);
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost);
    renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

    const scene = new THREE.Scene();
    scene.fog = new THREE.FogExp2(0x111234, 0.042);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(40, width / height, 0.1, 100);
    camera.position.set(0, 0.25, 7.6);

    // 3-point studio lighting with warm/cool contrast
    const hemi = new THREE.HemisphereLight(0xdbeafe, 0x2e1065, 1.05);
    scene.add(hemi);

    const keyLight = new THREE.DirectionalLight(0xfff4e6, 2.0);
    keyLight.position.set(5.5, 6.5, 6.0);
    if (!isSoftwareGl) {
      keyLight.castShadow = true;
      keyLight.shadow.mapSize.set(1024, 1024);
      keyLight.shadow.camera.near = 1;
      keyLight.shadow.camera.far = 24;
      keyLight.shadow.camera.left = -5;
      keyLight.shadow.camera.right = 5;
      keyLight.shadow.camera.top = 5;
      keyLight.shadow.camera.bottom = -5;
      keyLight.shadow.bias = -0.0005;
      keyLight.shadow.normalBias = 0.02;
    }
    scene.add(keyLight);

    const rimLight = new THREE.DirectionalLight(0x8b5cf6, 1.6);
    rimLight.position.set(-6, 2.5, -4);
    scene.add(rimLight);

    const fillLight = new THREE.PointLight(0x3b82f6, 6, 18, 2);
    fillLight.position.set(3.2, -1.5, 3.8);
    scene.add(fillLight);

    // Hero Subject Group centered cleanly inside its dedicated 3D viewport
    const stageGroup = new THREE.Group();
    stageGroup.position.set(0, 0.12, 0);
    scene.add(stageGroup);

    // 10-part Composite 3D Gaming Smartphone
    const phoneRig = buildCompositeSmartphone(
      renderer.capabilities.getMaxAnisotropy(),
      isSoftwareGl,
    );
    phoneRig.group.rotation.set(0.08, -0.32, 0.03);
    stageGroup.add(phoneRig.group);

    // Grounded Contact Shadow Plane beneath the floating smartphone
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(3.4, 3.4);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.55,
    });
    const contactShadow = new THREE.Mesh(shadowGeo, shadowMat);
    contactShadow.rotation.x = -Math.PI / 2;
    contactShadow.position.set(0, -2.18, 0);
    stageGroup.add(contactShadow);

    // Dual Gyroscopic Orbital Rings
    const outerRingGeo = new THREE.TorusGeometry(2.38, 0.028, 16, 72);
    const outerRingMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });
    const outerRing = new THREE.Mesh(outerRingGeo, outerRingMat);
    outerRing.rotation.set(Math.PI / 2.4, 0.28, 0);
    stageGroup.add(outerRing);

    const innerRingGeo = new THREE.TorusGeometry(1.98, 0.022, 16, 64);
    const innerRingMat = new THREE.MeshStandardMaterial({
      color: 0xc4b5fd,
      emissive: 0x7c3aed,
      emissiveIntensity: 0.65,
      metalness: 0.88,
      roughness: 0.18,
    });
    const innerRing = new THREE.Mesh(innerRingGeo, innerRingMat);
    innerRing.rotation.set(-Math.PI / 2.8, -0.4, 0.2);
    stageGroup.add(innerRing);

    // Mode 1: Crystal Core Instanced Shards (40 faceted octahedra)
    const shardCount = 40;
    const shardGeo = new THREE.OctahedronGeometry(0.16, 0);
    const shardMat = new THREE.MeshStandardMaterial({
      color: 0xffffff,
      metalness: 0.72,
      roughness: 0.18,
    });
    const shardInstanced = new THREE.InstancedMesh(shardGeo, shardMat, shardCount);
    shardInstanced.frustumCulled = false;

    const shardOrbits = Array.from({ length: shardCount }, (_, i) => {
      const angle = (i / shardCount) * Math.PI * 2;
      const radius = 2.15 + (i % 5) * 0.34;
      const heightOffset = ((i % 7) - 3) * 0.42;
      const scale = 0.65 + ((i * 19) % 10) * 0.08;
      const speed = 0.22 + (i % 4) * 0.09;
      return { angle, radius, heightOffset, scale, speed };
    });

    const palette = [0x3b82f6, 0x7c3aed, 0xe0e7ff, 0x60a5fa, 0xa78bfa];
    for (let i = 0; i < shardCount; i++) {
      _color.setHex(palette[i % palette.length]);
      shardInstanced.setColorAt(i, _color);
    }
    if (shardInstanced.instanceColor) shardInstanced.instanceColor.needsUpdate = true;
    stageGroup.add(shardInstanced);

    // Mode 2: Cyber Grid Floor + Architectural Nodes
    const gridGroup = new THREE.Group();
    const gridHelper = new THREE.GridHelper(28, 28, 0x60a5fa, 0x4c1d95);
    gridHelper.position.set(0, -2.35, -1.5);
    gridGroup.add(gridHelper);

    const pillarCount = 24;
    const pillarGeo = new THREE.BoxGeometry(0.24, 1, 0.24);
    const pillarMat = new THREE.MeshStandardMaterial({
      color: 0x93c5fd,
      emissive: 0x4338ca,
      emissiveIntensity: 0.45,
      metalness: 0.75,
      roughness: 0.25,
    });
    const pillarInstanced = new THREE.InstancedMesh(pillarGeo, pillarMat, pillarCount);
    pillarInstanced.frustumCulled = false;
    for (let i = 0; i < pillarCount; i++) {
      const ringA = (i / pillarCount) * Math.PI * 2;
      const rad = 3.4 + (i % 3) * 0.8;
      const ph = 0.6 + (i % 5) * 0.45;
      _dummy.position.set(Math.cos(ringA) * rad, -2.35 + ph / 2, Math.sin(ringA) * rad - 0.8);
      _dummy.scale.set(1, ph, 1);
      _dummy.rotation.set(0, ringA, 0);
      _dummy.updateMatrix();
      pillarInstanced.setMatrixAt(i, _dummy.matrix);
    }
    pillarInstanced.instanceMatrix.needsUpdate = true;
    gridGroup.add(pillarInstanced);
    gridGroup.visible = false;
    scene.add(gridGroup);

    // Mode 3: AnTuTu Core 4-Metric 3D Floating Bars orbiting phone
    const antutuGroup = new THREE.Group();
    const barGeo = new THREE.BoxGeometry(0.32, 1, 0.32);
    const barColors = [0x3b82f6, 0x7c3aed, 0x6366f1, 0xe0e7ff];
    const barMeshes: THREE.Mesh[] = [];
    const barMaterials: THREE.MeshStandardMaterial[] = [];
    barColors.forEach((hex, idx) => {
      const mat = new THREE.MeshStandardMaterial({
        color: hex,
        emissive: hex,
        emissiveIntensity: 0.35,
        metalness: 0.78,
        roughness: 0.22,
      });
      barMaterials.push(mat);
      const mesh = new THREE.Mesh(barGeo, mat);
      const xOff = idx < 2 ? -1.85 + idx * 0.48 : 1.38 + (idx - 2) * 0.48;
      mesh.position.set(xOff, -1.2, -0.3);
      antutuGroup.add(mesh);
      barMeshes.push(mesh);
    });
    antutuGroup.visible = false;
    stageGroup.add(antutuGroup);

    if (!isSoftwareGl) {
      renderer.compile(scene, camera);
    }

    // Pointer interaction (drag to inspect + gentle parallax)
    const onPointerDown = (e: PointerEvent) => {
      stateRef.current.isDragging = true;
      stateRef.current.lastClientX = e.clientX;
      stateRef.current.lastClientY = e.clientY;
    };
    const onPointerMove = (e: PointerEvent) => {
      const rect = container.getBoundingClientRect();
      stateRef.current.pointerX = ((e.clientX - rect.left) / Math.max(1, rect.width) - 0.5) * 2;
      stateRef.current.pointerY = ((e.clientY - rect.top) / Math.max(1, rect.height) - 0.5) * 2;
      if (stateRef.current.isDragging) {
        const dx = e.clientX - stateRef.current.lastClientX;
        const dy = e.clientY - stateRef.current.lastClientY;
        stateRef.current.dragRotY += dx * 0.008;
        stateRef.current.dragRotX = THREE.MathUtils.clamp(
          stateRef.current.dragRotX + dy * 0.006,
          -0.65,
          0.65,
        );
        stateRef.current.lastClientX = e.clientX;
        stateRef.current.lastClientY = e.clientY;
      }
    };
    const onPointerUp = () => {
      stateRef.current.isDragging = false;
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);

    const onResize = () => {
      const w = container.clientWidth || 640;
      const h = container.clientHeight || 480;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    };
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    // Animation loop with software WebGL fenceSync pacing
    let frameId = 0;
    let alive = true;
    const afterDraw = createAfterDraw(renderer);
    let lastTime = performance.now();
    let elapsed = 0;
    const currentBarHeights = [1.2, 1.8, 1.1, 1.0];

    const tick = () => {
      if (!alive) return;
      const now = performance.now();
      const dt = Math.min(0.08, (now - lastTime) / 1000);
      lastTime = now;

      const s = stateRef.current;
      if (s.isSpinning) {
        elapsed += dt;
      }

      if (s.dirtyScreen) {
        const rec = getGtaPortRecommendation(s.selectedPhone);
        const modeTitle =
          s.mode === 'crystal'
            ? 'Crystal Core'
            : s.mode === 'grid'
              ? 'Cyber Grid'
              : 'AnTuTu Core';
        drawPhoneScreenCanvas(
          phoneRig.screenCanvas,
          s.selectedPhone.name,
          s.selectedPhone.antutu.total,
          modeTitle,
          `${rec.minFps}-${rec.maxFps} FPS`,
        );
        phoneRig.screenTexture.needsUpdate = true;
        phoneRig.accentMaterial.color.set(s.selectedPhone.accentHex);
        phoneRig.accentMaterial.emissive.set(s.selectedPhone.accentHex);
        s.dirtyScreen = false;
      }

      // Smooth damped phone float & rotation
      const targetRotY = -0.32 + Math.sin(elapsed * 0.55) * 0.42 + s.dragRotY + s.pointerX * 0.14;
      const targetRotX = 0.08 + Math.cos(elapsed * 0.4) * 0.08 + s.dragRotX + s.pointerY * 0.1;
      phoneRig.group.rotation.y = THREE.MathUtils.damp(phoneRig.group.rotation.y, targetRotY, 5, dt);
      phoneRig.group.rotation.x = THREE.MathUtils.damp(phoneRig.group.rotation.x, targetRotX, 5, dt);
      phoneRig.group.position.y = Math.sin(elapsed * 1.15) * 0.14;

      // Mode visibility & smooth transitions
      shardInstanced.visible = s.mode === 'crystal';
      gridGroup.visible = s.mode === 'grid';
      antutuGroup.visible = s.mode === 'antutu';

      outerRing.rotation.z = elapsed * 0.35;
      innerRing.rotation.z = -elapsed * 0.48;
      const targetRingScale = s.mode === 'antutu' ? 1.14 : 1.0;
      const nextRingScale = THREE.MathUtils.damp(outerRing.scale.x, targetRingScale, 5, dt);
      outerRing.scale.setScalar(nextRingScale);

      if (shardInstanced.visible) {
        for (let i = 0; i < shardCount; i++) {
          const o = shardOrbits[i];
          const a = o.angle + elapsed * o.speed;
          _dummy.position.set(
            Math.cos(a) * o.radius,
            o.heightOffset + Math.sin(elapsed * 1.4 + i) * 0.18,
            Math.sin(a) * o.radius * 0.68,
          );
          _dummy.rotation.set(elapsed * 0.9 + i, elapsed * 0.6 + i * 0.4, 0);
          _dummy.scale.setScalar(o.scale);
          _dummy.updateMatrix();
          shardInstanced.setMatrixAt(i, _dummy.matrix);
        }
        shardInstanced.instanceMatrix.needsUpdate = true;
      }

      if (antutuGroup.visible) {
        const ant = s.selectedPhone.antutu;
        const targets = [
          Math.max(0.5, (ant.cpu / 700000) * 2.3),
          Math.max(0.5, (ant.gpu / 1300000) * 2.65),
          Math.max(0.5, (ant.mem / 600000) * 2.1),
          Math.max(0.5, (ant.ux / 550000) * 2.0),
        ];
        barMeshes.forEach((mesh, idx) => {
          currentBarHeights[idx] = THREE.MathUtils.damp(
            currentBarHeights[idx],
            targets[idx],
            6,
            dt,
          );
          mesh.scale.y = currentBarHeights[idx];
          mesh.position.y = -1.65 + currentBarHeights[idx] / 2;
        });
      }

      const targetCamZ = s.mode === 'grid' ? 8.4 : 7.6;
      camera.position.z = THREE.MathUtils.damp(camera.position.z, targetCamZ, 4, dt);
      camera.position.x = THREE.MathUtils.damp(camera.position.x, s.pointerX * 0.25, 4, dt);
      camera.lookAt(0, 0.08, 0);

      renderer.render(scene, camera);

      if (isSoftwareGl) {
        afterDraw.schedule(tick, 85);
      } else {
        frameId = requestAnimationFrame(tick);
      }
    };

    tick();

    return () => {
      alive = false;
      cancelAnimationFrame(frameId);
      afterDraw.cancel();
      resizeObserver?.disconnect();
      window.removeEventListener('resize', onResize);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);

      phoneRig.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      outerRingGeo.dispose();
      outerRingMat.dispose();
      innerRingGeo.dispose();
      innerRingMat.dispose();
      shardGeo.dispose();
      shardMat.dispose();
      pillarGeo.dispose();
      pillarMat.dispose();
      barGeo.dispose();
      barMaterials.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative w-full h-[360px] sm:h-[440px] lg:h-[520px] rounded-3xl overflow-hidden border border-indigo-400/25 bg-[#0c1230]/80">
      {webglFailed ? (
        <div className="w-full h-full flex items-center justify-center bg-gradient-to-br from-[#080d22] via-[#171645] to-[#2e1065]">
          <div className="text-center text-blue-100 px-6">
            <p className="font-display text-lg font-semibold">Interactive 3D Preview</p>
            <p className="text-sm text-indigo-200/80 mt-1">
              Enable WebGL hardware acceleration to inspect the live 3D phone core.
            </p>
          </div>
        </div>
      ) : (
        <div
          ref={mountRef}
          className="w-full h-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D gaming smartphone and orbital core viewport"
        />
      )}

      {/* Clean bottom inside-viewport control strip (zero overlap with external content) */}
      <div className="flex items-center justify-between gap-3 absolute bottom-3.5 left-3.5 right-3.5 z-20 px-4 py-2 rounded-xl bg-[#0b112b]/92 border border-indigo-400/25 text-xs text-blue-100">
        <span className="text-indigo-200/90 truncate">
          {selectedPhone.name} · Drag 3D Phone to Orbit
        </span>
        <div className="flex items-center gap-3 shrink-0">
          <button
            type="button"
            onClick={() =>
              onModeChange(
                mode === 'crystal' ? 'grid' : mode === 'grid' ? 'antutu' : 'crystal',
              )
            }
            className="font-semibold text-white hover:text-blue-300 transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            Cycle 3D Mode
          </button>
          <span aria-hidden="true" className="text-indigo-400/50">·</span>
          <button
            type="button"
            onClick={onToggleSpin}
            className="font-semibold text-blue-300 hover:text-white transition-colors whitespace-nowrap shrink-0 cursor-pointer"
          >
            {isSpinning ? 'Pause' : 'Resume'}
          </button>
        </div>
      </div>
    </div>
  );
}
