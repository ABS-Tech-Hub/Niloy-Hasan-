import { useEffect, useRef, useState } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import type { PhoneModel } from '../data/catalog';
import {
  createAfterDraw,
  createContactShadowTexture,
  detectSoftwareGl,
} from '../three/glHelpers';

interface AnTuTu3DPrismProps {
  primaryPhone: PhoneModel;
  comparePhone: PhoneModel | null;
}

const METRIC_MAX = {
  cpu: 700000,
  gpu: 1350000,
  mem: 600000,
  ux: 550000,
};

export function AnTuTu3DPrism({ primaryPhone, comparePhone }: AnTuTu3DPrismProps) {
  const mountRef = useRef<HTMLDivElement | null>(null);
  const requestRenderRef = useRef<(() => void) | null>(null);
  const [webglError, setWebglError] = useState(false);

  const dataRef = useRef({
    primaryPhone,
    comparePhone,
    rotY: -0.42,
    targetRotY: -0.42,
    isDragging: false,
    lastX: 0,
  });

  useEffect(() => {
    dataRef.current.primaryPhone = primaryPhone;
    dataRef.current.comparePhone = comparePhone;
    requestRenderRef.current?.();
  }, [primaryPhone, comparePhone]);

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
      setWebglError(true);
      return;
    }

    const width = container.clientWidth || 560;
    const height = container.clientHeight || 300;
    renderer.setSize(width, height);
    renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.1;
    renderer.domElement.style.display = 'block';
    renderer.domElement.style.width = '100%';
    renderer.domElement.style.height = '100%';
    renderer.domElement.setAttribute('data-testid', 'antutu-3d-canvas');
    container.appendChild(renderer.domElement);

    const scene = new THREE.Scene();
    const pmrem = new THREE.PMREMGenerator(renderer);
    const envTarget = pmrem.fromScene(new RoomEnvironment(), 0.04);
    scene.environment = envTarget.texture;
    pmrem.dispose();

    const camera = new THREE.PerspectiveCamera(38, width / height, 0.1, 60);
    camera.position.set(0, 3.1, 7.2);
    camera.lookAt(0, 0.75, 0);

    const hemi = new THREE.HemisphereLight(0xe0e7ff, 0x312e81, 1.1);
    scene.add(hemi);
    const keyLight = new THREE.DirectionalLight(0xfff7ed, 1.9);
    keyLight.position.set(5, 8, 6);
    scene.add(keyLight);
    const rimLight = new THREE.DirectionalLight(0x7c3aed, 1.4);
    rimLight.position.set(-5, 4, -5);
    scene.add(rimLight);

    const pivot = new THREE.Group();
    scene.add(pivot);

    // Pedestal base (beveled dark indigo disc)
    const baseGeo = new THREE.CylinderGeometry(3.2, 3.45, 0.26, 48);
    const baseMat = new THREE.MeshStandardMaterial({
      color: 0x131636,
      metalness: 0.7,
      roughness: 0.35,
    });
    const baseMesh = new THREE.Mesh(baseGeo, baseMat);
    baseMesh.position.y = -0.15;
    pivot.add(baseMesh);

    const rimGeo = new THREE.TorusGeometry(3.22, 0.03, 12, 64);
    const rimMat = new THREE.MeshStandardMaterial({
      color: 0x60a5fa,
      emissive: 0x2563eb,
      emissiveIntensity: 0.55,
      metalness: 0.85,
      roughness: 0.2,
    });
    const rimMesh = new THREE.Mesh(rimGeo, rimMat);
    rimMesh.rotation.x = Math.PI / 2;
    rimMesh.position.y = -0.01;
    pivot.add(rimMesh);

    // Grounded Contact Shadow
    const shadowTex = createContactShadowTexture();
    const shadowGeo = new THREE.PlaneGeometry(7.2, 7.2);
    const shadowMat = new THREE.MeshBasicMaterial({
      map: shadowTex,
      transparent: true,
      depthWrite: false,
      opacity: 0.5,
    });
    const shadowPlane = new THREE.Mesh(shadowGeo, shadowMat);
    shadowPlane.rotation.x = -Math.PI / 2;
    shadowPlane.position.y = -0.29;
    pivot.add(shadowPlane);

    // 4 Primary Prism Columns (CPU, GPU, MEM, UX) + 4 Compare Columns
    const colGeo = new THREE.BoxGeometry(0.62, 1, 0.62);
    const primaryColors = [0x2563eb, 0x3b82f6, 0x60a5fa, 0x93c5fd];
    const compareColors = [0x7c3aed, 0x8b5cf6, 0xa855f7, 0xc084fc];

    const primaryBars: THREE.Mesh[] = [];
    const compareBars: THREE.Mesh[] = [];
    const barMats: THREE.MeshStandardMaterial[] = [];

    const xPositions = [-1.65, -0.55, 0.55, 1.65];
    xPositions.forEach((x, idx) => {
      const pMat = new THREE.MeshStandardMaterial({
        color: primaryColors[idx],
        emissive: primaryColors[idx],
        emissiveIntensity: 0.28,
        metalness: 0.72,
        roughness: 0.22,
      });
      barMats.push(pMat);
      const pBar = new THREE.Mesh(colGeo, pMat);
      pBar.position.set(x, 0.5, 0.36);
      pivot.add(pBar);
      primaryBars.push(pBar);

      const cMat = new THREE.MeshStandardMaterial({
        color: compareColors[idx],
        emissive: compareColors[idx],
        emissiveIntensity: 0.28,
        metalness: 0.72,
        roughness: 0.22,
      });
      barMats.push(cMat);
      const cBar = new THREE.Mesh(colGeo, cMat);
      cBar.position.set(x, 0.5, -0.54);
      cBar.visible = false;
      pivot.add(cBar);
      compareBars.push(cBar);
    });

    const curPrimary = [0.2, 0.2, 0.2, 0.2];
    const curCompare = [0.1, 0.1, 0.1, 0.1];

    const afterDraw = createAfterDraw(renderer);
    let frameId = 0;
    let renderBusy = false;
    let renderDirty = false;
    let alive = true;
    let lastTime = performance.now();

    const stepFrame = () => {
      if (!alive) return;
      const now = performance.now();
      const dt = Math.min(0.08, Math.max(0.012, (now - lastTime) / 1000));
      lastTime = now;

      const s = dataRef.current;
      const p = s.primaryPhone.antutu;
      const pTargets = [
        Math.max(0.35, (p.cpu / METRIC_MAX.cpu) * 2.55),
        Math.max(0.35, (p.gpu / METRIC_MAX.gpu) * 2.85),
        Math.max(0.35, (p.mem / METRIC_MAX.mem) * 2.4),
        Math.max(0.35, (p.ux / METRIC_MAX.ux) * 2.3),
      ];

      const hasCmp = Boolean(s.comparePhone);
      const c = s.comparePhone?.antutu;
      const cTargets = c
        ? [
            Math.max(0.35, (c.cpu / METRIC_MAX.cpu) * 2.55),
            Math.max(0.35, (c.gpu / METRIC_MAX.gpu) * 2.85),
            Math.max(0.35, (c.mem / METRIC_MAX.mem) * 2.4),
            Math.max(0.35, (c.ux / METRIC_MAX.ux) * 2.3),
          ]
        : [0.05, 0.05, 0.05, 0.05];

      let stillMoving = false;
      const lambda = isSoftwareGl ? 14 : 8;

      for (let i = 0; i < 4; i++) {
        curPrimary[i] = THREE.MathUtils.damp(curPrimary[i], pTargets[i], lambda, dt);
        if (Math.abs(curPrimary[i] - pTargets[i]) > 0.015) stillMoving = true;
        primaryBars[i].scale.y = curPrimary[i];
        primaryBars[i].position.y = curPrimary[i] / 2;
        primaryBars[i].position.z = hasCmp ? 0.42 : 0;

        compareBars[i].visible = hasCmp;
        if (hasCmp) {
          curCompare[i] = THREE.MathUtils.damp(curCompare[i], cTargets[i], lambda, dt);
          if (Math.abs(curCompare[i] - cTargets[i]) > 0.015) stillMoving = true;
          compareBars[i].scale.y = curCompare[i];
          compareBars[i].position.y = curCompare[i] / 2;
        }
      }

      s.rotY = THREE.MathUtils.damp(s.rotY, s.targetRotY, lambda, dt);
      if (Math.abs(s.rotY - s.targetRotY) > 0.005) stillMoving = true;
      pivot.rotation.y = s.rotY;

      renderer.render(scene, camera);

      const finish = () => {
        renderBusy = false;
        if (!alive) return;
        if (renderDirty || stillMoving) {
          requestRender();
        }
      };

      if (isSoftwareGl) {
        afterDraw.schedule(finish, 60);
      } else {
        finish();
      }
    };

    const requestRender = () => {
      if (!alive) return;
      if (renderBusy) {
        renderDirty = true;
        return;
      }
      renderBusy = true;
      renderDirty = false;
      frameId = requestAnimationFrame(stepFrame);
    };

    requestRenderRef.current = requestRender;
    requestRender();

    const onPointerDown = (e: PointerEvent) => {
      dataRef.current.isDragging = true;
      dataRef.current.lastX = e.clientX;
    };
    const onPointerMove = (e: PointerEvent) => {
      if (!dataRef.current.isDragging) return;
      const dx = e.clientX - dataRef.current.lastX;
      dataRef.current.lastX = e.clientX;
      dataRef.current.targetRotY += dx * 0.012;
      requestRender();
    };
    const onPointerUp = () => {
      dataRef.current.isDragging = false;
    };

    const onResize = () => {
      const w = container.clientWidth || 560;
      const h = container.clientHeight || 300;
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
      requestRender();
    };

    renderer.domElement.addEventListener('pointerdown', onPointerDown);
    window.addEventListener('pointermove', onPointerMove);
    window.addEventListener('pointerup', onPointerUp);
    window.addEventListener('resize', onResize);
    const resizeObserver =
      typeof ResizeObserver !== 'undefined' ? new ResizeObserver(onResize) : null;
    resizeObserver?.observe(container);

    return () => {
      alive = false;
      requestRenderRef.current = null;
      cancelAnimationFrame(frameId);
      afterDraw.cancel();
      resizeObserver?.disconnect();
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      window.removeEventListener('pointermove', onPointerMove);
      window.removeEventListener('pointerup', onPointerUp);
      window.removeEventListener('resize', onResize);
      baseGeo.dispose();
      baseMat.dispose();
      rimGeo.dispose();
      rimMat.dispose();
      shadowTex.dispose();
      shadowGeo.dispose();
      shadowMat.dispose();
      colGeo.dispose();
      barMats.forEach((m) => m.dispose());
      envTarget.dispose();
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    };
  }, []);

  return (
    <div className="relative rounded-2xl overflow-hidden bg-gradient-to-br from-[#0b112c] via-[#171543] to-[#281359] border border-indigo-400/20">
      <div className="flex items-center justify-between px-4 pt-3.5 text-xs text-blue-100">
        <span className="font-display font-semibold tracking-tight">
          Interactive 3D AnTuTu Prism
        </span>
        <span className="text-indigo-200/80">Drag to rotate · CPU / GPU / MEM / UX</span>
      </div>
      {webglError ? (
        <div className="h-[240px] flex items-center justify-center text-sm text-indigo-200">
          3D Visualizer unavailable in current browser context
        </div>
      ) : (
        <div
          ref={mountRef}
          className="h-[240px] w-full cursor-grab active:cursor-grabbing"
          aria-label="Interactive 3D AnTuTu score bar visualizer"
        />
      )}
      <div className="flex items-center justify-between px-4 pb-3 text-[11px] font-mono text-indigo-200/90">
        <span>CPU</span>
        <span>GPU</span>
        <span>MEM</span>
        <span>UX</span>
      </div>
    </div>
  );
}
