import * as THREE from 'three';

let cachedSoftwareGl: boolean | null = null;

export function detectSoftwareGl(): boolean {
  if (cachedSoftwareGl !== null) return cachedSoftwareGl;
  if (typeof document === 'undefined') return false;
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) {
      cachedSoftwareGl = true;
      return true;
    }
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    cachedSoftwareGl = /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
    return cachedSoftwareGl;
  } catch {
    cachedSoftwareGl = true;
    return true;
  }
}

export function getWebGlGpuName(): string {
  if (typeof document === 'undefined') return 'Unavailable';
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2') || canvas.getContext('webgl');
    if (!gl) return 'Software Renderer';
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) ?? 'WebGL Graphics Engine');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return gpu;
  } catch {
    return 'WebGL Graphics Engine';
  }
}

export function createAfterDraw(renderer: THREE.WebGLRenderer) {
  let timerId = 0;
  let cancelled = false;

  const schedule = (cb: () => void, pauseMs = 80) => {
    if (cancelled) return;
    const rawGl = renderer.getContext();
    if ('fenceSync' in rawGl && typeof rawGl.fenceSync === 'function') {
      const gl = rawGl as WebGL2RenderingContext;
      const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
      gl.flush();
      const poll = () => {
        if (cancelled) {
          if (sync) gl.deleteSync(sync);
          return;
        }
        const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
        if (state === gl.UNSIGNALED) {
          timerId = window.setTimeout(poll, 5);
        } else {
          if (sync) gl.deleteSync(sync);
          timerId = window.setTimeout(cb, pauseMs);
        }
      };
      timerId = window.setTimeout(poll, 5);
    } else {
      timerId = window.setTimeout(cb, pauseMs);
    }
  };

  const cancel = () => {
    cancelled = true;
    window.clearTimeout(timerId);
  };

  return { schedule, cancel };
}

export function createContactShadowTexture(): THREE.CanvasTexture {
  const size = 256;
  const canvas = document.createElement('canvas');
  canvas.width = size;
  canvas.height = size;
  const ctx = canvas.getContext('2d')!;
  const grad = ctx.createRadialGradient(
    size / 2,
    size / 2,
    size * 0.06,
    size / 2,
    size / 2,
    size * 0.48,
  );
  grad.addColorStop(0, 'rgba(8, 12, 34, 0.62)');
  grad.addColorStop(0.55, 'rgba(37, 25, 92, 0.24)');
  grad.addColorStop(1, 'rgba(8, 12, 34, 0)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, size, size);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  return tex;
}

export function drawPhoneScreenCanvas(
  canvas: HTMLCanvasElement,
  phoneName: string,
  antutuTotal: number,
  modeLabel: string,
  fpsText: string,
) {
  const ctx = canvas.getContext('2d');
  if (!ctx) return;
  const w = canvas.width;
  const h = canvas.height;

  // Deep indigo-blue-violet gradient OLED surface
  const bg = ctx.createLinearGradient(0, 0, w, h);
  bg.addColorStop(0, '#0B1230');
  bg.addColorStop(0.52, '#1A1752');
  bg.addColorStop(1, '#2D1466');
  ctx.fillStyle = bg;
  ctx.fillRect(0, 0, w, h);

  // Subtle architectural grid lines
  ctx.strokeStyle = 'rgba(147, 197, 253, 0.12)';
  ctx.lineWidth = 1;
  for (let x = 32; x < w; x += 48) {
    ctx.beginPath();
    ctx.moveTo(x, 0);
    ctx.lineTo(x, h);
    ctx.stroke();
  }
  for (let y = 32; y < h; y += 48) {
    ctx.beginPath();
    ctx.moveTo(0, y);
    ctx.lineTo(w, y);
    ctx.stroke();
  }

  // Luminous radial halo behind score ring
  const glow = ctx.createRadialGradient(w * 0.5, h * 0.42, 10, w * 0.5, h * 0.42, 165);
  glow.addColorStop(0, 'rgba(59, 130, 246, 0.42)');
  glow.addColorStop(0.6, 'rgba(124, 58, 237, 0.22)');
  glow.addColorStop(1, 'rgba(124, 58, 237, 0)');
  ctx.fillStyle = glow;
  ctx.fillRect(0, 0, w, h);

  // Top header bar
  ctx.fillStyle = '#BFDBFE';
  ctx.font = '600 18px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText('NILOY HASAN LAB', 28, 44);

  ctx.fillStyle = '#DDD6FE';
  ctx.font = '600 16px "JetBrains Mono", monospace';
  ctx.textAlign = 'right';
  ctx.fillText(modeLabel.toUpperCase(), w - 28, 44);

  // Score Gauge Ring
  const cx = w / 2;
  const cy = h * 0.41;
  const radius = 112;

  ctx.strokeStyle = 'rgba(255, 255, 255, 0.12)';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, 0, Math.PI * 2);
  ctx.stroke();

  const ratio = Math.min(1, Math.max(0.2, antutuTotal / 3100000));
  const arcGrad = ctx.createLinearGradient(cx - radius, cy, cx + radius, cy);
  arcGrad.addColorStop(0, '#38BDF8');
  arcGrad.addColorStop(0.5, '#6366F1');
  arcGrad.addColorStop(1, '#C084FC');
  ctx.strokeStyle = arcGrad;
  ctx.lineCap = 'round';
  ctx.lineWidth = 14;
  ctx.beginPath();
  ctx.arc(cx, cy, radius, -Math.PI / 2, -Math.PI / 2 + Math.PI * 2 * ratio);
  ctx.stroke();

  // AnTuTu Score inside gauge
  ctx.fillStyle = '#FFFFFF';
  ctx.font = '800 38px "JetBrains Mono", monospace';
  ctx.textAlign = 'center';
  ctx.fillText(antutuTotal.toLocaleString('en-US'), cx, cy + 8);

  ctx.fillStyle = '#93C5FD';
  ctx.font = '600 15px "Plus Jakarta Sans", sans-serif';
  ctx.fillText('ANTUTU v10 SCORE', cx, cy + 36);

  // Phone model card area
  ctx.fillStyle = 'rgba(255, 255, 255, 0.08)';
  ctx.fillRect(28, h * 0.64, w - 56, 170);
  ctx.strokeStyle = 'rgba(191, 219, 254, 0.22)';
  ctx.lineWidth = 1.5;
  ctx.strokeRect(28, h * 0.64, w - 56, 170);

  ctx.fillStyle = '#FFFFFF';
  ctx.font = '700 22px "Plus Jakarta Sans", sans-serif';
  ctx.textAlign = 'left';
  ctx.fillText(phoneName.slice(0, 24), 46, h * 0.64 + 44);

  ctx.fillStyle = '#C4B5FD';
  ctx.font = '600 17px "JetBrains Mono", monospace';
  ctx.fillText(`GTA V TARGET · ${fpsText}`, 46, h * 0.64 + 82);

  // Mini performance bars
  const labels = ['CPU', 'GPU', 'MEM', 'UX'];
  const values = [0.84, Math.min(1, ratio * 1.05), 0.78, 0.81];
  labels.forEach((lbl, i) => {
    const bx = 46 + i * 82;
    const by = h * 0.64 + 132;
    ctx.fillStyle = 'rgba(255, 255, 255, 0.14)';
    ctx.fillRect(bx, by, 64, 10);
    ctx.fillStyle = i % 2 === 0 ? '#60A5FA' : '#A78BFA';
    ctx.fillRect(bx, by, 64 * values[i], 10);
    ctx.fillStyle = '#E2E8F0';
    ctx.font = '600 13px "JetBrains Mono", monospace';
    ctx.fillText(lbl, bx, by - 8);
  });
}

function createRoundedRectShape(width: number, height: number, radius: number): THREE.Shape {
  const shape = new THREE.Shape();
  const x = -width / 2;
  const y = -height / 2;
  shape.moveTo(x + radius, y);
  shape.lineTo(x + width - radius, y);
  shape.quadraticCurveTo(x + width, y, x + width, y + radius);
  shape.lineTo(x + width, y + height - radius);
  shape.quadraticCurveTo(x + width, y + height, x + width - radius, y + height);
  shape.lineTo(x + radius, y + height);
  shape.quadraticCurveTo(x, y + height, x, y + height - radius);
  shape.lineTo(x, y + radius);
  shape.quadraticCurveTo(x, y, x + radius, y);
  return shape;
}

export interface CompositePhoneRig {
  group: THREE.Group;
  screenTexture: THREE.CanvasTexture;
  screenCanvas: HTMLCanvasElement;
  accentMaterial: THREE.MeshStandardMaterial;
  dispose: () => void;
}

export function buildCompositeSmartphone(
  maxAnisotropy: number,
  isSoftwareGl: boolean,
): CompositePhoneRig {
  const group = new THREE.Group();
  const geometries: THREE.BufferGeometry[] = [];
  const materials: THREE.Material[] = [];

  const screenCanvas = document.createElement('canvas');
  screenCanvas.width = 420;
  screenCanvas.height = 820;
  drawPhoneScreenCanvas(screenCanvas, 'RedMagic 10 Pro', 2924800, 'Crystal Core', '78-96 FPS');

  const screenTexture = new THREE.CanvasTexture(screenCanvas);
  screenTexture.colorSpace = THREE.SRGBColorSpace;
  screenTexture.anisotropy = Math.min(8, maxAnisotropy);

  // 1. Primary silhouette: Beveled titanium/cobalt phone chassis
  const bodyShape = createRoundedRectShape(1.56, 3.16, 0.22);
  const bodyGeo = new THREE.ExtrudeGeometry(bodyShape, {
    depth: 0.14,
    bevelEnabled: true,
    bevelThickness: 0.035,
    bevelSize: 0.03,
    bevelSegments: 4,
    curveSegments: 16,
  });
  bodyGeo.center();
  geometries.push(bodyGeo);

  const chassisMat = new THREE.MeshStandardMaterial({
    color: 0xdbeafe,
    metalness: 0.88,
    roughness: 0.24,
  });
  materials.push(chassisMat);

  const chassisMesh = new THREE.Mesh(bodyGeo, chassisMat);
  chassisMesh.castShadow = !isSoftwareGl;
  chassisMesh.receiveShadow = !isSoftwareGl;
  group.add(chassisMesh);

  // 2. Front obsidian glass bezel
  const bezelShape = createRoundedRectShape(1.48, 3.08, 0.19);
  const bezelGeo = new THREE.ShapeGeometry(bezelShape, 16);
  geometries.push(bezelGeo);
  const bezelMat = new THREE.MeshStandardMaterial({
    color: 0x090d20,
    metalness: 0.2,
    roughness: 0.12,
  });
  materials.push(bezelMat);
  const bezelMesh = new THREE.Mesh(bezelGeo, bezelMat);
  bezelMesh.position.z = 0.106;
  group.add(bezelMesh);

  // 3. Active OLED Display panel
  const screenGeo = new THREE.PlaneGeometry(1.38, 2.94);
  geometries.push(screenGeo);
  const screenMat = new THREE.MeshStandardMaterial({
    map: screenTexture,
    emissive: 0xffffff,
    emissiveMap: screenTexture,
    emissiveIntensity: 0.62,
    roughness: 0.14,
    metalness: 0.05,
  });
  materials.push(screenMat);
  const screenMesh = new THREE.Mesh(screenGeo, screenMat);
  screenMesh.position.z = 0.112;
  group.add(screenMesh);

  // 4. Pearl-white frosted ceramic backplate (roughness delta >= 0.4 from glossy bezel)
  const backShape = createRoundedRectShape(1.46, 3.04, 0.18);
  const backGeo = new THREE.ShapeGeometry(backShape, 16);
  geometries.push(backGeo);
  const backMat = new THREE.MeshPhysicalMaterial({
    color: 0xf1f5ff,
    metalness: 0.15,
    roughness: 0.48,
    clearcoat: 0.85,
    clearcoatRoughness: 0.16,
  });
  materials.push(backMat);
  const backMesh = new THREE.Mesh(backGeo, backMat);
  backMesh.rotation.y = Math.PI;
  backMesh.position.z = -0.108;
  group.add(backMesh);

  // 5. Rear camera island plateau (beveled)
  const islandShape = createRoundedRectShape(0.66, 1.04, 0.12);
  const islandGeo = new THREE.ExtrudeGeometry(islandShape, {
    depth: 0.05,
    bevelEnabled: true,
    bevelThickness: 0.015,
    bevelSize: 0.015,
    bevelSegments: 3,
    curveSegments: 12,
  });
  islandGeo.center();
  geometries.push(islandGeo);
  const islandMat = new THREE.MeshStandardMaterial({
    color: 0x1e1b4b,
    metalness: 0.78,
    roughness: 0.28,
  });
  materials.push(islandMat);
  const islandMesh = new THREE.Mesh(islandGeo, islandMat);
  islandMesh.position.set(0.32, 0.88, -0.13);
  group.add(islandMesh);

  // 6-8. Triple optical camera lenses + metallic trim rings
  const ringGeo = new THREE.TorusGeometry(0.13, 0.02, 12, 24);
  const lensGeo = new THREE.CylinderGeometry(0.115, 0.115, 0.03, 24);
  lensGeo.rotateX(Math.PI / 2);
  geometries.push(ringGeo, lensGeo);

  const ringMat = new THREE.MeshStandardMaterial({
    color: 0x60a5fa,
    metalness: 0.95,
    roughness: 0.18,
  });
  const lensMat = new THREE.MeshPhysicalMaterial({
    color: 0x0f172a,
    metalness: 0.1,
    roughness: 0.06,
    clearcoat: 1.0,
  });
  materials.push(ringMat, lensMat);

  const lensOffsets: [number, number][] = [
    [0.32, 1.18],
    [0.32, 0.88],
    [0.32, 0.58],
  ];
  lensOffsets.forEach(([lx, ly]) => {
    const ring = new THREE.Mesh(ringGeo, ringMat);
    ring.position.set(lx, ly, -0.168);
    group.add(ring);

    const lens = new THREE.Mesh(lensGeo, lensMat);
    lens.position.set(lx, ly, -0.158);
    group.add(lens);
  });

  // 9. Machined side volume & power buttons
  const volGeo = new THREE.BoxGeometry(0.05, 0.54, 0.06);
  const pwrGeo = new THREE.BoxGeometry(0.05, 0.28, 0.06);
  geometries.push(volGeo, pwrGeo);
  const btnMat = new THREE.MeshStandardMaterial({
    color: 0x93c5fd,
    metalness: 0.92,
    roughness: 0.18,
  });
  materials.push(btnMat);

  const volMesh = new THREE.Mesh(volGeo, btnMat);
  volMesh.position.set(0.82, 0.52, 0);
  group.add(volMesh);

  const pwrMesh = new THREE.Mesh(pwrGeo, btnMat);
  pwrMesh.position.set(0.82, -0.06, 0);
  group.add(pwrMesh);

  // 10. Luminous vapor-chamber accent strip on rear
  const stripGeo = new THREE.BoxGeometry(0.09, 1.45, 0.02);
  geometries.push(stripGeo);
  const accentMaterial = new THREE.MeshStandardMaterial({
    color: 0x7c3aed,
    emissive: 0x7c3aed,
    emissiveIntensity: 1.35,
    roughness: 0.25,
    metalness: 0.4,
  });
  materials.push(accentMaterial);
  const stripMesh = new THREE.Mesh(stripGeo, accentMaterial);
  stripMesh.position.set(-0.34, -0.35, -0.115);
  group.add(stripMesh);

  return {
    group,
    screenTexture,
    screenCanvas,
    accentMaterial,
    dispose: () => {
      geometries.forEach((g) => g.dispose());
      materials.forEach((m) => m.dispose());
      screenTexture.dispose();
    },
  };
}
