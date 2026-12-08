import test from 'node:test';
import assert from 'node:assert/strict';
import {
  analyzeTouchSamples,
  computeOverallDiagnosticReport,
  estimateRefreshRate,
  gradeStressBenchmark,
} from './diagnostics';

test('estimateRefreshRate identifies 120Hz and 60Hz displays accurately', () => {
  const deltas120 = Array.from({ length: 30 }, () => 8.33);
  const res120 = estimateRefreshRate(deltas120);
  assert.equal(res120.bucketHz, 120);
  assert.equal(res120.grade, 'Flagship Smooth');
  assert.equal(res120.stabilityPct, 100);

  const deltas60 = Array.from({ length: 30 }, () => 16.67);
  const res60 = estimateRefreshRate(deltas60);
  assert.equal(res60.bucketHz, 60);
  assert.equal(res60.grade, 'Standard');
});

test('analyzeTouchSamples calculates latency stats and ratings', () => {
  const fast = analyzeTouchSamples([8.2, 9.4, 11.0, 10.2]);
  assert.equal(fast.tapCount, 4);
  assert.equal(fast.rating, 'Esports Grade');
  assert.equal(fast.minLatencyMs, 8.2);
  assert.equal(fast.maxLatencyMs, 11);

  const empty = analyzeTouchSamples([]);
  assert.equal(empty.tapCount, 0);
});

test('gradeStressBenchmark evaluates stability and estimated GPU score', () => {
  const pass = gradeStressBenchmark(58, 52, 'ultra');
  assert.equal(pass.verdict, 'Pass');
  assert.ok(pass.stabilityPct >= 89);
  assert.ok(pass.estimatedGpuScore > 900000);

  const warn = gradeStressBenchmark(20, 10, 'ultra');
  assert.equal(warn.verdict, 'Thermal Warn');
});

test('computeOverallDiagnosticReport aggregates completed checks into a readiness tier', () => {
  const emptyReport = computeOverallDiagnosticReport({
    display: null,
    touch: null,
    gpuStress: null,
    audioTested: false,
    hardwareCores: 8,
    deviceMemoryGb: 8,
  });
  assert.equal(emptyReport.status, 'Run Tests');
  assert.equal(emptyReport.completedCount, 0);

  const fullReport = computeOverallDiagnosticReport({
    display: estimateRefreshRate(Array(20).fill(8.3)),
    touch: analyzeTouchSamples([9, 10, 11]),
    gpuStress: gradeStressBenchmark(60, 56, 'ultra'),
    audioTested: true,
    hardwareCores: 8,
    deviceMemoryGb: 12,
  });
  assert.equal(fullReport.completedCount, 4);
  assert.equal(fullReport.status, 'Ready for Ultimate');
  assert.equal(fullReport.recommendedPortId, 'gta-v-ultimate-66gb');
});
