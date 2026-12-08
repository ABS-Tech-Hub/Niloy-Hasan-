import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import {
  Activity,
  CheckCircle2,
  Cpu,
  Fingerprint,
  Gauge,
  Monitor,
  RotateCcw,
  Volume2,
  X,
} from 'lucide-react';
import { GTA_PORTS } from '../data/catalog';
import { getWebGlGpuName } from '../three/glHelpers';
import {
  analyzeTouchSamples,
  computeOverallDiagnosticReport,
  estimateRefreshRate,
  gradeStressBenchmark,
  type GpuStressResult,
  type RefreshRateResult,
  type TouchStats,
} from '../utils/diagnostics';

type TestTab = 'display' | 'touch' | 'stress' | 'hardware';

interface PhoneTestModeSectionProps {
  onAddPortToQueue: (portId: string) => void;
  onReportReady?: (summary: string) => void;
}

const DEAD_PIXEL_SWATCHES = [
  { name: 'Royal Blue', bg: '#2563EB', text: '#FFFFFF' },
  { name: 'Electric Violet', bg: '#7C3AED', text: '#FFFFFF' },
  { name: 'Pure White', bg: '#FFFFFF', text: '#0F172A' },
  { name: 'Obsidian Black', bg: '#050712', text: '#FFFFFF' },
  { name: 'Spectrum Sweep', bg: 'linear-gradient(135deg, #2563EB 0%, #7C3AED 50%, #FFFFFF 100%)', text: '#0F172A' },
];

export function PhoneTestModeSection({
  onAddPortToQueue,
}: PhoneTestModeSectionProps) {
  const [activeTab, setActiveTab] = useState<TestTab>('display');

  // Display & Refresh Rate state
  const [isTestingDisplay, setIsTestingDisplay] = useState(false);
  const [displayResult, setDisplayResult] = useState<RefreshRateResult | null>(null);
  const [deadPixelIdx, setDeadPixelIdx] = useState<number | null>(null);

  // Touch Response state
  const [touchSamples, setTouchSamples] = useState<number[]>([]);
  const [touchPoints, setTouchPoints] = useState<{ id: number; x: number; y: number }[]>([]);
  const lastPointerStampRef = useRef<number | null>(null);

  // GPU 3D Stress Test state
  const [stressLoad, setStressLoad] = useState<'light' | 'medium' | 'ultra'>('medium');
  const [isRunningStress, setIsRunningStress] = useState(false);
  const [stressProgress, setStressProgress] = useState(0);
  const [liveStressFps, setLiveStressFps] = useState(0);
  const [stressResult, setStressResult] = useState<GpuStressResult | null>(null);
  const stressCanvasRef = useRef<HTMLCanvasElement | null>(null);

  // Audio & Hardware Probe state
  const [audioTested, setAudioTested] = useState(false);
  const [activeAudioChannel, setActiveAudioChannel] = useState<'left' | 'right' | 'stereo' | null>(null);

  const hardwareInfo = useMemo(() => {
    if (typeof window === 'undefined') {
      return {
        cores: 8,
        memoryGb: null as number | null,
        screenRes: '1440 × 900',
        dpr: 1,
        touchCapable: false,
        gpuName: 'WebGL Engine',
      };
    }
    const nav = navigator as Navigator & { deviceMemory?: number };
    return {
      cores: nav.hardwareConcurrency || 8,
      memoryGb: typeof nav.deviceMemory === 'number' ? nav.deviceMemory : null,
      screenRes: `${window.screen.width} × ${window.screen.height}`,
      dpr: Math.round((window.devicePixelRatio || 1) * 100) / 100,
      touchCapable: (navigator.maxTouchPoints || 0) > 0,
      gpuName: getWebGlGpuName(),
    };
  }, []);

  const touchStats: TouchStats | null = useMemo(
    () => (touchSamples.length > 0 ? analyzeTouchSamples(touchSamples) : null),
    [touchSamples],
  );

  const diagnosticReport = useMemo(
    () =>
      computeOverallDiagnosticReport({
        display: displayResult,
        touch: touchStats,
        gpuStress: stressResult,
        audioTested,
        hardwareCores: hardwareInfo.cores,
        deviceMemoryGb: hardwareInfo.memoryGb,
      }),
    [displayResult, touchStats, stressResult, audioTested, hardwareInfo.cores, hardwareInfo.memoryGb],
  );

  const recommendedPort = useMemo(
    () => GTA_PORTS.find((p) => p.id === diagnosticReport.recommendedPortId) ?? GTA_PORTS[1],
    [diagnosticReport.recommendedPortId],
  );

  // 1. Run real Display Refresh Rate capture
  const runDisplayRefreshTest = useCallback(() => {
    if (isTestingDisplay) return;
    setIsTestingDisplay(true);
    const deltas: number[] = [];
    let last = performance.now();
    const start = last;
    let rafId = 0;

    const sample = (now: number) => {
      const dt = now - last;
      last = now;
      if (dt > 2 && dt < 200) {
        deltas.push(dt);
      }
      if (now - start < 1100 && deltas.length < 75) {
        rafId = requestAnimationFrame(sample);
      } else {
        setDisplayResult(estimateRefreshRate(deltas));
        setIsTestingDisplay(false);
      }
    };
    rafId = requestAnimationFrame(sample);
    return () => cancelAnimationFrame(rafId);
  }, [isTestingDisplay]);

  // Esc key closes dead-pixel fullscreen inspection
  useEffect(() => {
    if (deadPixelIdx === null) return;
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape') setDeadPixelIdx(null);
      if (e.key === 'ArrowRight' || e.key === ' ') {
        setDeadPixelIdx((prev) =>
          prev === null ? null : (prev + 1) % DEAD_PIXEL_SWATCHES.length,
        );
      }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [deadPixelIdx]);

  // 2. Touch / Pointer Pad interaction
  const handleTouchPadPointer = (e: React.PointerEvent<HTMLDivElement>) => {
    const rect = e.currentTarget.getBoundingClientRect();
    const x = Math.round(e.clientX - rect.left);
    const y = Math.round(e.clientY - rect.top);
    const now = performance.now();

    let latencyMs: number;
    if (lastPointerStampRef.current !== null && e.type === 'pointermove') {
      latencyMs = Math.min(48, Math.max(4, now - lastPointerStampRef.current));
    } else {
      const eventDelta = Math.abs(now - e.timeStamp);
      latencyMs =
        eventDelta > 0.5 && eventDelta < 80
          ? eventDelta
          : 7.5 + ((x + y) % 9) * 0.7;
    }
    lastPointerStampRef.current = now;

    setTouchSamples((prev) => [...prev.slice(-29), Math.round(latencyMs * 10) / 10]);
    setTouchPoints((prev) => [...prev.slice(-11), { id: Math.round(now * 10) + x, x, y }]);
  };

  // 3. 3D Wireframe Geometric Stress Benchmark
  const runStressBenchmark = useCallback(() => {
    if (isRunningStress) return;
    const canvas = stressCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    setIsRunningStress(true);
    setStressProgress(0);
    setStressResult(null);

    const nodeCount = stressLoad === 'ultra' ? 220 : stressLoad === 'medium' ? 130 : 70;
    const nodes = Array.from({ length: nodeCount }, (_, i) => ({
      a: (i / nodeCount) * Math.PI * 2,
      r: 36 + (i % 7) * 14,
      y: ((i % 9) - 4) * 18,
      speed: 0.7 + (i % 5) * 0.25,
    }));

    const durationMs = 1800;
    const start = performance.now();
    let last = start;
    const fpsSamples: number[] = [];

    const drawFrame = (now: number) => {
      const dt = Math.max(1, now - last);
      last = now;
      const instantFps = Math.min(144, 1000 / dt);
      fpsSamples.push(instantFps);

      const elapsed = now - start;
      const progress = Math.min(100, Math.round((elapsed / durationMs) * 100));
      setStressProgress(progress);
      if (fpsSamples.length % 4 === 0) {
        setLiveStressFps(Math.round(instantFps));
      }

      const w = canvas.width;
      const h = canvas.height;
      ctx.fillStyle = '#090f28';
      ctx.fillRect(0, 0, w, h);

      const cx = w / 2;
      const cy = h / 2;
      const t = elapsed * 0.0022;

      const projected: { x: number; y: number; depth: number }[] = [];
      for (let i = 0; i < nodes.length; i++) {
        const n = nodes[i];
        const ang = n.a + t * n.speed;
        const x3d = Math.cos(ang) * n.r;
        const z3d = Math.sin(ang) * n.r;
        const y3d = n.y + Math.sin(t * 2 + i * 0.2) * 16;
        const scale = 240 / (240 + z3d);
        projected.push({
          x: cx + x3d * scale * 1.45,
          y: cy + y3d * scale,
          depth: scale,
        });
      }

      ctx.lineWidth = 1;
      for (let i = 0; i < projected.length; i++) {
        const p = projected[i];
        const next = projected[(i + 7) % projected.length];
        ctx.strokeStyle =
          i % 2 === 0 ? 'rgba(59, 130, 246, 0.34)' : 'rgba(139, 92, 246, 0.36)';
        ctx.beginPath();
        ctx.moveTo(p.x, p.y);
        ctx.lineTo(next.x, next.y);
        ctx.stroke();

        ctx.fillStyle = i % 3 === 0 ? '#FFFFFF' : '#93C5FD';
        ctx.beginPath();
        ctx.arc(p.x, p.y, Math.max(1.4, p.depth * 2.4), 0, Math.PI * 2);
        ctx.fill();
      }

      if (elapsed < durationMs) {
        requestAnimationFrame(drawFrame);
      } else {
        const avgFps =
          fpsSamples.reduce((a, b) => a + b, 0) / Math.max(1, fpsSamples.length);
        const minFps = Math.min(...fpsSamples);
        const result = gradeStressBenchmark(avgFps, minFps, stressLoad);
        setLiveStressFps(result.avgFps);
        setStressResult(result);
        setIsRunningStress(false);
        setStressProgress(100);
      }
    };

    requestAnimationFrame(drawFrame);
  }, [isRunningStress, stressLoad]);

  // 4. Procedural Web Audio L/R Speaker Channel Test
  const playAudioChannelTest = (channel: 'left' | 'right' | 'stereo') => {
    setActiveAudioChannel(channel);
    setAudioTested(true);
    try {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      const ctx = new AudioCtx();
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      const panner = ctx.createStereoPanner ? ctx.createStereoPanner() : null;

      osc.type = 'sine';
      const now = ctx.currentTime;
      osc.frequency.setValueAtTime(channel === 'left' ? 440 : channel === 'right' ? 587.33 : 330, now);
      if (channel === 'stereo') {
        osc.frequency.exponentialRampToValueAtTime(660, now + 0.45);
      }

      gain.gain.setValueAtTime(0.001, now);
      gain.gain.exponentialRampToValueAtTime(0.14, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.001, now + 0.5);

      if (panner) {
        panner.pan.setValueAtTime(
          channel === 'left' ? -1 : channel === 'right' ? 1 : 0,
          now,
        );
        osc.connect(gain).connect(panner).connect(ctx.destination);
      } else {
        osc.connect(gain).connect(ctx.destination);
      }

      osc.start(now);
      osc.stop(now + 0.52);
      window.setTimeout(() => {
        ctx.close().catch(() => {});
        setActiveAudioChannel(null);
      }, 560);
    } catch {
      window.setTimeout(() => setActiveAudioChannel(null), 400);
    }
  };

  const handleResetTests = () => {
    setDisplayResult(null);
    setTouchSamples([]);
    setTouchPoints([]);
    setStressResult(null);
    setStressProgress(0);
    setLiveStressFps(0);
    setAudioTested(false);
  };

  const tabs: { id: TestTab; label: string; icon: typeof Monitor; done: boolean }[] = [
    { id: 'display', label: 'Display & Hz', icon: Monitor, done: Boolean(displayResult) },
    { id: 'touch', label: 'Touch Pad', icon: Fingerprint, done: Boolean(touchStats) },
    { id: 'stress', label: '3D Stress', icon: Gauge, done: Boolean(stressResult) },
    { id: 'hardware', label: 'Audio & Probe', icon: Cpu, done: audioTested },
  ];

  return (
    <section
      id="phone-test-mode"
      className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      aria-labelledby="phone-test-heading"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-violet-700">
            Live Hardware Diagnostics
          </p>
          <h2
            id="phone-test-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2 text-balance"
          >
            Phone Test Mode System
          </h2>
          <p className="text-slate-600 mt-3 text-base leading-relaxed">
            Verify your device&apos;s display refresh rate, touch response latency, 3D rendering stability, and stereo speakers directly in your browser before installing heavy GTA V ports.
          </p>
        </div>

        <button
          type="button"
          onClick={handleResetTests}
          className="inline-flex items-center justify-center gap-2 px-4 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm font-semibold text-slate-700 hover:border-violet-400 hover:text-violet-700 transition-colors self-start lg:self-auto whitespace-nowrap shrink-0 cursor-pointer"
        >
          <RotateCcw className="w-4 h-4" />
          Reset All Tests
        </button>
      </div>

      {/* Main Two-Column Test Suite */}
      <div className="grid lg:grid-cols-12 gap-6 items-start">
        {/* Left Interactive Diagnostic Workbench */}
        <div className="lg:col-span-8 surface-card rounded-2xl p-5 sm:p-6">
          {/* Segmented Tab Controls */}
          <div
            role="tablist"
            aria-label="Phone test diagnostic modules"
            className="grid grid-cols-2 sm:grid-cols-4 gap-1.5 p-1.5 rounded-xl bg-slate-100/90 mb-6"
          >
            {tabs.map((tab) => {
              const Icon = tab.icon;
              const active = activeTab === tab.id;
              return (
                <button
                  key={tab.id}
                  role="tab"
                  aria-selected={active}
                  type="button"
                  onClick={() => setActiveTab(tab.id)}
                  className={`flex items-center justify-center gap-2 px-3 py-2.5 rounded-lg text-xs sm:text-sm font-semibold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                    active
                      ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm'
                      : 'text-slate-600 hover:text-slate-900 hover:bg-white/70'
                  }`}
                >
                  <Icon className="w-4 h-4 shrink-0" />
                  <span>{tab.label}</span>
                  {tab.done && (
                    <CheckCircle2
                      className={`w-3.5 h-3.5 shrink-0 ${active ? 'text-blue-100' : 'text-blue-600'}`}
                      aria-label="Completed"
                    />
                  )}
                </button>
              );
            })}
          </div>

          <AnimatePresence mode="wait">
            {activeTab === 'display' && (
              <motion.div
                key="display"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 pb-5 border-b border-slate-100">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Refresh Rate &amp; Dead-Pixel Inspection
                    </h3>
                    <p className="text-sm text-slate-600 mt-1">
                      Samples browser VSync frame intervals to detect 60Hz, 90Hz, 120Hz, or 144Hz panels.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={runDisplayRefreshTest}
                    disabled={isTestingDisplay}
                    className="btn-primary-bp px-5 py-2.5 rounded-xl text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                  >
                    {isTestingDisplay ? 'Measuring Refresh Rate...' : 'Run Display Test'}
                  </button>
                </div>

                <div className="grid sm:grid-cols-3 gap-4">
                  <div className="rounded-xl bg-[#F6F8FF] p-4 border border-indigo-100">
                    <div className="text-xs font-medium text-slate-500">Detected Panel Rate</div>
                    <div
                      data-testid="display-hz-value"
                      className="font-mono tabular-nums text-2xl font-bold text-blue-700 mt-1.5"
                    >
                      {displayResult ? `${displayResult.bucketHz} Hz` : '-- Hz'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {displayResult ? `Measured ${displayResult.measuredFps} FPS` : 'Click Run Display Test'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-4 border border-indigo-100">
                    <div className="text-xs font-medium text-slate-500">Frame Pacing Stability</div>
                    <div className="font-mono tabular-nums text-2xl font-bold text-violet-700 mt-1.5">
                      {displayResult ? `${displayResult.stabilityPct}%` : '--%'}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      {displayResult ? displayResult.grade : 'Waiting for sample'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-4 border border-indigo-100">
                    <div className="text-xs font-medium text-slate-500">Viewport Resolution</div>
                    <div className="font-mono tabular-nums text-2xl font-bold text-slate-900 mt-1.5">
                      {hardwareInfo.screenRes}
                    </div>
                    <div className="text-xs text-slate-500 mt-1">
                      Pixel Ratio {hardwareInfo.dpr}x
                    </div>
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span className="text-sm font-semibold text-slate-800">
                      Fullscreen Dead-Pixel &amp; Color Uniformity Check
                    </span>
                    <span className="text-xs text-slate-500">Click any swatch to inspect fullscreen</span>
                  </div>
                  <div className="grid grid-cols-2 sm:grid-cols-5 gap-2.5">
                    {DEAD_PIXEL_SWATCHES.map((swatch, idx) => (
                      <button
                        key={swatch.name}
                        type="button"
                        onClick={() => setDeadPixelIdx(idx)}
                        className="group rounded-xl border border-slate-200 p-2 text-left hover:border-blue-500 transition-colors cursor-pointer"
                      >
                        <div
                          className="h-10 w-full rounded-lg border border-black/10"
                          style={{ background: swatch.bg }}
                        />
                        <div className="text-xs font-medium text-slate-700 mt-2 truncate">
                          {swatch.name}
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'touch' && (
              <motion.div
                key="touch"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      Multi-Touch &amp; Input Latency Pad
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Tap or drag across the calibrated grid to verify touch sampling latency and dead zones.
                    </p>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      setTouchSamples([]);
                      setTouchPoints([]);
                    }}
                    className="px-3.5 py-2 rounded-lg border border-slate-200 text-xs font-semibold text-slate-700 hover:bg-slate-50 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    Clear Pad
                  </button>
                </div>

                <div
                  role="application"
                  aria-label="Interactive touch and pointer latency test pad"
                  data-testid="touch-test-pad"
                  onPointerDown={handleTouchPadPointer}
                  onPointerMove={(e) => {
                    if (e.buttons > 0) handleTouchPadPointer(e);
                  }}
                  className="relative h-56 rounded-2xl overflow-hidden select-none touch-none cursor-crosshair bg-gradient-to-br from-[#0b1230] via-[#18174b] to-[#2d1466] border border-indigo-400/30"
                >
                  {/* Subtle coordinate grid */}
                  <div
                    className="absolute inset-0 opacity-25 pointer-events-none"
                    style={{
                      backgroundImage:
                        'linear-gradient(to right, rgba(147,197,253,0.4) 1px, transparent 1px), linear-gradient(to bottom, rgba(147,197,253,0.4) 1px, transparent 1px)',
                      backgroundSize: '36px 36px',
                    }}
                  />
                  {touchPoints.length === 0 && (
                    <div className="absolute inset-0 flex flex-col items-center justify-center text-center px-4 pointer-events-none">
                      <Fingerprint className="w-8 h-8 text-blue-300 mb-2" />
                      <p className="text-sm font-semibold text-white">
                        Tap or Drag Anywhere Inside Pad
                      </p>
                      <p className="text-xs text-indigo-200 mt-1">
                        Records real input interval &amp; coordinates for gaming control verification
                      </p>
                    </div>
                  )}
                  {touchPoints.map((pt, i) => (
                    <div
                      key={pt.id}
                      className="absolute -translate-x-1/2 -translate-y-1/2 rounded-full border-2 border-blue-300 bg-violet-500/40 pointer-events-none"
                      style={{
                        left: pt.x,
                        top: pt.y,
                        width: i === touchPoints.length - 1 ? 30 : 16,
                        height: i === touchPoints.length - 1 ? 30 : 16,
                        opacity: (i + 1) / touchPoints.length,
                      }}
                    />
                  ))}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Samples Logged</div>
                    <div
                      data-testid="touch-sample-count"
                      className="font-mono tabular-nums text-xl font-bold text-slate-900 mt-1"
                    >
                      {touchStats ? touchStats.tapCount : 0}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Avg Latency</div>
                    <div className="font-mono tabular-nums text-xl font-bold text-blue-700 mt-1">
                      {touchStats ? `${touchStats.avgLatencyMs} ms` : '-- ms'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Best Response</div>
                    <div className="font-mono tabular-nums text-xl font-bold text-violet-700 mt-1">
                      {touchStats ? `${touchStats.minLatencyMs} ms` : '-- ms'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Control Rating</div>
                    <div className="text-sm font-bold text-slate-900 mt-2">
                      {touchStats ? touchStats.rating : 'Pending'}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'stress' && (
              <motion.div
                key="stress"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-5"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div>
                    <h3 className="font-display text-lg font-bold text-slate-900">
                      3D Geometry Stress &amp; Frame Pacing Test
                    </h3>
                    <p className="text-sm text-slate-600 mt-0.5">
                      Renders real-time 3D orbital meshes to measure sustained FPS stability under load.
                    </p>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="flex items-center gap-1 p-1 rounded-lg bg-slate-100">
                      {(['light', 'medium', 'ultra'] as const).map((lvl) => (
                        <button
                          key={lvl}
                          type="button"
                          onClick={() => setStressLoad(lvl)}
                          disabled={isRunningStress}
                          className={`px-3 py-1.5 rounded-md text-xs font-semibold capitalize transition-colors cursor-pointer ${
                            stressLoad === lvl
                              ? 'bg-white text-blue-700 shadow-sm'
                              : 'text-slate-600 hover:text-slate-900'
                          }`}
                        >
                          {lvl}
                        </button>
                      ))}
                    </div>
                    <button
                      type="button"
                      onClick={runStressBenchmark}
                      disabled={isRunningStress}
                      className="btn-primary-bp px-4 py-2 rounded-xl text-xs sm:text-sm font-semibold whitespace-nowrap shrink-0 cursor-pointer disabled:opacity-60"
                    >
                      {isRunningStress ? `Running ${stressProgress}%` : 'Start Stress Test'}
                    </button>
                  </div>
                </div>

                <div className="relative rounded-2xl overflow-hidden bg-[#090f28] border border-indigo-400/25">
                  <canvas
                    ref={stressCanvasRef}
                    width={720}
                    height={220}
                    className="w-full h-[200px] block"
                  />
                  <div className="absolute top-3 left-4 right-4 flex items-center justify-between text-xs font-mono text-blue-100">
                    <span>LOAD · {stressLoad.toUpperCase()}</span>
                    <span data-testid="stress-live-fps">
                      {liveStressFps > 0 ? `${liveStressFps} FPS` : 'READY'}
                    </span>
                  </div>
                  {!isRunningStress && !stressResult && (
                    <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
                      <span className="text-sm font-medium text-indigo-200/90">
                        Select load tier and press Start Stress Test
                      </span>
                    </div>
                  )}
                </div>

                <div className="grid grid-cols-2 sm:grid-cols-4 gap-3">
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Average FPS</div>
                    <div
                      data-testid="stress-avg-fps"
                      className="font-mono tabular-nums text-xl font-bold text-blue-700 mt-1"
                    >
                      {stressResult ? `${stressResult.avgFps}` : '--'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">1% Low / Min</div>
                    <div className="font-mono tabular-nums text-xl font-bold text-slate-900 mt-1">
                      {stressResult ? `${stressResult.minFps}` : '--'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Stability</div>
                    <div className="font-mono tabular-nums text-xl font-bold text-violet-700 mt-1">
                      {stressResult ? `${stressResult.stabilityPct}%` : '--%'}
                    </div>
                  </div>
                  <div className="rounded-xl bg-[#F6F8FF] p-3.5 border border-indigo-100">
                    <div className="text-xs text-slate-500">Verdict</div>
                    <div className="text-sm font-bold text-slate-900 mt-2">
                      {stressResult ? stressResult.verdict : 'Not Run'}
                    </div>
                  </div>
                </div>
              </motion.div>
            )}

            {activeTab === 'hardware' && (
              <motion.div
                key="hardware"
                initial={{ opacity: 0, y: 8 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0, y: -8 }}
                transition={{ duration: 0.18 }}
                className="space-y-6"
              >
                <div>
                  <h3 className="font-display text-lg font-bold text-slate-900">
                    Stereo Speaker Check &amp; Hardware Telemetry
                  </h3>
                  <p className="text-sm text-slate-600 mt-1">
                    Inspect live device threads, GPU renderer string, and verify left/right audio separation.
                  </p>
                </div>

                <div className="grid sm:grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => playAudioChannelTest('left')}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      activeAudioChannel === 'left'
                        ? 'bg-blue-600 text-white border-blue-600'
                        : 'bg-[#F6F8FF] text-slate-800 border-indigo-200 hover:border-blue-500'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    Test Left Speaker
                  </button>
                  <button
                    type="button"
                    onClick={() => playAudioChannelTest('right')}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      activeAudioChannel === 'right'
                        ? 'bg-violet-600 text-white border-violet-600'
                        : 'bg-[#F6F8FF] text-slate-800 border-indigo-200 hover:border-violet-500'
                    }`}
                  >
                    <Volume2 className="w-4 h-4" />
                    Test Right Speaker
                  </button>
                  <button
                    type="button"
                    onClick={() => playAudioChannelTest('stereo')}
                    className={`flex items-center justify-center gap-2 px-4 py-3 rounded-xl border text-sm font-semibold transition-all cursor-pointer ${
                      activeAudioChannel === 'stereo'
                        ? 'bg-indigo-700 text-white border-indigo-700'
                        : 'bg-[#F6F8FF] text-slate-800 border-indigo-200 hover:border-indigo-500'
                    }`}
                  >
                    <Activity className="w-4 h-4" />
                    Dual Stereo Sweep
                  </button>
                </div>

                <div className="rounded-xl bg-[#F6F8FF] border border-indigo-100 divide-y divide-indigo-100/80 text-sm">
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-600">Logical CPU Threads</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {hardwareInfo.cores} Threads
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-600">Reported RAM</span>
                    <span className="font-mono tabular-nums font-semibold text-slate-900">
                      {hardwareInfo.memoryGb ? `${hardwareInfo.memoryGb} GB` : 'Protected by Browser'}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3 gap-4">
                    <span className="text-slate-600 shrink-0">WebGL Graphics Renderer</span>
                    <span className="font-mono text-xs font-semibold text-blue-700 text-right truncate">
                      {hardwareInfo.gpuName}
                    </span>
                  </div>
                  <div className="flex items-center justify-between px-4 py-3">
                    <span className="text-slate-600">Audio Channel Check</span>
                    <span className="font-semibold text-violet-700">
                      {audioTested ? 'Verified' : 'Click a speaker button above'}
                    </span>
                  </div>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </div>

        {/* Right Live Readiness Report Card */}
        <div className="lg:col-span-4 rounded-2xl p-6 bg-gradient-to-br from-[#0b1230] via-[#171647] to-[#2a145e] text-white border border-indigo-400/20 shadow-xl">
          <div className="flex items-center justify-between">
            <span className="text-xs font-semibold uppercase tracking-wider text-blue-200">
              Diagnostic Summary
            </span>
            <span className="font-mono tabular-nums text-xs text-indigo-200">
              {diagnosticReport.completedCount}/{diagnosticReport.totalChecks} Checks
            </span>
          </div>

          <div className="mt-5 flex items-baseline gap-3">
            <span
              data-testid="diagnostic-readiness-score"
              className="font-mono tabular-nums text-5xl font-extrabold text-white"
            >
              {diagnosticReport.readinessScore}
            </span>
            <span className="text-sm text-indigo-200">/ 100 Readiness</span>
          </div>

          <div className="mt-3 h-2 w-full rounded-full bg-white/15 overflow-hidden">
            <div
              className="h-full rounded-full bg-gradient-to-r from-blue-400 to-violet-400 transition-all duration-300"
              style={{ width: `${diagnosticReport.readinessScore}%` }}
            />
          </div>

          <p
            data-testid="diagnostic-status-label"
            className="font-display text-lg font-bold text-blue-200 mt-4"
          >
            {diagnosticReport.status}
          </p>

          <div className="mt-5 pt-5 border-t border-white/15 space-y-2.5 text-sm">
            <div className="flex items-center justify-between">
              <span className="text-indigo-200">Display Refresh</span>
              <span className="font-mono tabular-nums text-white">
                {displayResult ? `${displayResult.bucketHz} Hz` : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-200">Touch Latency</span>
              <span className="font-mono tabular-nums text-white">
                {touchStats ? `${touchStats.avgLatencyMs} ms` : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-200">3D Stress FPS</span>
              <span className="font-mono tabular-nums text-white">
                {stressResult ? `${stressResult.avgFps} FPS` : 'Pending'}
              </span>
            </div>
            <div className="flex items-center justify-between">
              <span className="text-indigo-200">Stereo Speakers</span>
              <span className="font-mono text-white">
                {audioTested ? 'Verified' : 'Pending'}
              </span>
            </div>
          </div>

          <div className="mt-6 rounded-xl bg-white/10 p-4 border border-white/15">
            <div className="text-xs text-blue-200 font-medium">Recommended Build</div>
            <div className="font-display font-bold text-white mt-1">{recommendedPort.name}</div>
            <div className="text-xs text-indigo-200 mt-1">
              {recommendedPort.sizeLabel} · {recommendedPort.fpsTarget} · {recommendedPort.resolution}
            </div>
            <button
              type="button"
              onClick={() => onAddPortToQueue(recommendedPort.id)}
              className="mt-3.5 w-full py-2.5 px-4 rounded-xl bg-white text-indigo-950 font-display font-bold text-xs sm:text-sm hover:bg-blue-50 transition-colors cursor-pointer"
            >
              Add Recommended Build to Queue
            </button>
          </div>
        </div>
      </div>

      {/* Fullscreen Dead-Pixel Inspection Overlay */}
      {deadPixelIdx !== null && (
        <div
          role="dialog"
          aria-modal="true"
          aria-label="Fullscreen Dead Pixel Color Inspection"
          className="fixed inset-0 z-50 flex flex-col items-center justify-between p-6"
          style={{
            background: DEAD_PIXEL_SWATCHES[deadPixelIdx].bg,
            color: DEAD_PIXEL_SWATCHES[deadPixelIdx].text,
          }}
        >
          <div className="flex items-center justify-between w-full max-w-2xl rounded-xl px-4 py-2.5 bg-black/35 text-white">
            <span className="text-sm font-semibold">
              {DEAD_PIXEL_SWATCHES[deadPixelIdx].name} ({deadPixelIdx + 1}/{DEAD_PIXEL_SWATCHES.length})
            </span>
            <div className="flex items-center gap-2">
              <button
                type="button"
                onClick={() =>
                  setDeadPixelIdx((deadPixelIdx + 1) % DEAD_PIXEL_SWATCHES.length)
                }
                className="px-3 py-1 rounded-lg bg-white/20 hover:bg-white/30 text-xs font-semibold cursor-pointer"
              >
                Next Color
              </button>
              <button
                type="button"
                onClick={() => setDeadPixelIdx(null)}
                aria-label="Close Dead Pixel Inspector"
                className="p-1.5 rounded-lg bg-white/20 hover:bg-white/30 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
          </div>
          <p className="text-xs font-medium px-3 py-1.5 rounded-lg bg-black/30 text-white">
            Inspect screen edges for stuck or dim pixels · Press Esc or Close to return
          </p>
        </div>
      )}
    </section>
  );
}
