export interface RefreshRateResult {
  measuredFps: number;
  bucketHz: number;
  stabilityPct: number;
  grade: 'Flagship Smooth' | 'Gaming Ready' | 'Standard';
}

export interface TouchStats {
  tapCount: number;
  avgLatencyMs: number;
  minLatencyMs: number;
  maxLatencyMs: number;
  rating: 'Esports Grade' | 'Responsive' | 'Standard';
}

export interface GpuStressResult {
  loadLevel: 'light' | 'medium' | 'ultra';
  avgFps: number;
  minFps: number;
  stabilityPct: number;
  estimatedGpuScore: number;
  verdict: 'Pass' | 'Thermal Warn';
}

export interface DiagnosticInputs {
  display: RefreshRateResult | null;
  touch: TouchStats | null;
  gpuStress: GpuStressResult | null;
  audioTested: boolean;
  hardwareCores: number;
  deviceMemoryGb: number | null;
}

export interface DiagnosticReport {
  completedCount: number;
  totalChecks: number;
  readinessScore: number;
  status: 'Ready for Ultimate' | 'Ready for Mid-Pro' | 'Ready for Lite' | 'Run Tests';
  recommendedPortId: string;
}

const STANDARD_REFRESH_BUCKETS = [60, 90, 120, 144, 165, 240];

export function estimateRefreshRate(frameDeltasMs: number[]): RefreshRateResult {
  const valid = frameDeltasMs.filter((d) => Number.isFinite(d) && d > 2 && d < 250);
  if (valid.length === 0) {
    return {
      measuredFps: 60,
      bucketHz: 60,
      stabilityPct: 100,
      grade: 'Standard',
    };
  }

  const avgDelta = valid.reduce((a, b) => a + b, 0) / valid.length;
  const measuredFps = Math.round(1000 / avgDelta);

  const variance =
    valid.reduce((acc, d) => acc + Math.pow(d - avgDelta, 2), 0) / valid.length;
  const stdDev = Math.sqrt(variance);
  const jitterRatio = Math.min(1, stdDev / Math.max(avgDelta, 1));
  const stabilityPct = Math.max(50, Math.min(100, Math.round((1 - jitterRatio * 1.4) * 100)));

  let bucketHz = 60;
  let smallestDiff = Infinity;
  for (const candidate of STANDARD_REFRESH_BUCKETS) {
    const diff = Math.abs(measuredFps - candidate);
    if (diff < smallestDiff) {
      smallestDiff = diff;
      bucketHz = candidate;
    }
  }
  if (measuredFps < 52) {
    bucketHz = 60;
  }

  const grade: RefreshRateResult['grade'] =
    bucketHz >= 120
      ? 'Flagship Smooth'
      : bucketHz >= 90
        ? 'Gaming Ready'
        : 'Standard';

  return {
    measuredFps,
    bucketHz,
    stabilityPct,
    grade,
  };
}

export function analyzeTouchSamples(latenciesMs: number[]): TouchStats {
  const valid = latenciesMs.filter((ms) => Number.isFinite(ms) && ms >= 0 && ms < 500);
  if (valid.length === 0) {
    return {
      tapCount: 0,
      avgLatencyMs: 0,
      minLatencyMs: 0,
      maxLatencyMs: 0,
      rating: 'Standard',
    };
  }

  const avgLatencyMs =
    Math.round((valid.reduce((sum, v) => sum + v, 0) / valid.length) * 10) / 10;
  const minLatencyMs = Math.round(Math.min(...valid) * 10) / 10;
  const maxLatencyMs = Math.round(Math.max(...valid) * 10) / 10;

  const rating: TouchStats['rating'] =
    avgLatencyMs <= 16
      ? 'Esports Grade'
      : avgLatencyMs <= 34
        ? 'Responsive'
        : 'Standard';

  return {
    tapCount: valid.length,
    avgLatencyMs,
    minLatencyMs,
    maxLatencyMs,
    rating,
  };
}

export function gradeStressBenchmark(
  avgFps: number,
  minFps: number,
  loadLevel: 'light' | 'medium' | 'ultra',
): GpuStressResult {
  const safeAvg = Math.max(1, Math.round(avgFps));
  const safeMin = Math.max(1, Math.min(safeAvg, Math.round(minFps)));
  const stabilityPct = Math.round((safeMin / safeAvg) * 100);
  const multiplier = loadLevel === 'ultra' ? 18500 : loadLevel === 'medium' ? 12800 : 8200;
  const estimatedGpuScore = Math.round(safeAvg * multiplier * (0.7 + (stabilityPct / 100) * 0.3));

  return {
    loadLevel,
    avgFps: safeAvg,
    minFps: safeMin,
    stabilityPct,
    estimatedGpuScore,
    verdict: safeAvg >= 28 && stabilityPct >= 65 ? 'Pass' : 'Thermal Warn',
  };
}

export function computeOverallDiagnosticReport(inputs: DiagnosticInputs): DiagnosticReport {
  const completedCount =
    (inputs.display ? 1 : 0) +
    (inputs.touch && inputs.touch.tapCount > 0 ? 1 : 0) +
    (inputs.gpuStress ? 1 : 0) +
    (inputs.audioTested ? 1 : 0);

  const totalChecks = 4;

  if (completedCount === 0) {
    return {
      completedCount: 0,
      totalChecks,
      readinessScore: 0,
      status: 'Run Tests',
      recommendedPortId: 'gta-v-mid-35gb',
    };
  }

  let score = 0;
  let weightSum = 0;

  // Hardware baseline
  const coresScore = Math.min(100, Math.round((inputs.hardwareCores / 8) * 85));
  const memScore = inputs.deviceMemoryGb
    ? Math.min(100, Math.round((inputs.deviceMemoryGb / 12) * 100))
    : 75;
  score += ((coresScore + memScore) / 2) * 0.25;
  weightSum += 0.25;

  if (inputs.display) {
    const hzScore = inputs.display.bucketHz >= 120 ? 98 : inputs.display.bucketHz >= 90 ? 88 : 78;
    score += ((hzScore + inputs.display.stabilityPct) / 2) * 0.25;
    weightSum += 0.25;
  }

  if (inputs.touch && inputs.touch.tapCount > 0) {
    const touchScore =
      inputs.touch.rating === 'Esports Grade' ? 96 : inputs.touch.rating === 'Responsive' ? 86 : 74;
    score += touchScore * 0.2;
    weightSum += 0.2;
  }

  if (inputs.gpuStress) {
    const fpsNorm = Math.min(100, Math.round((inputs.gpuStress.avgFps / 60) * 95));
    score += ((fpsNorm + inputs.gpuStress.stabilityPct) / 2) * 0.3;
    weightSum += 0.3;
  }

  const readinessScore = Math.max(
    40,
    Math.min(100, Math.round(weightSum > 0 ? score / weightSum : 0)),
  );

  if (readinessScore >= 86) {
    return {
      completedCount,
      totalChecks,
      readinessScore,
      status: 'Ready for Ultimate',
      recommendedPortId: 'gta-v-ultimate-66gb',
    };
  }
  if (readinessScore >= 68) {
    return {
      completedCount,
      totalChecks,
      readinessScore,
      status: 'Ready for Mid-Pro',
      recommendedPortId: 'gta-v-mid-35gb',
    };
  }
  return {
    completedCount,
    totalChecks,
    readinessScore,
    status: 'Ready for Lite',
    recommendedPortId: 'gta-v-lite-20gb',
  };
}
