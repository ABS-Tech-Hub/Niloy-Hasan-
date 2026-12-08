import test from 'node:test';
import assert from 'node:assert/strict';
import { FEATURED_STORE_PRODUCTS, PHONE_MODELS } from '../data/catalog';
import {
  calculateQueueSummary,
  classifyAnTuTuTier,
  comparePhones,
  getGtaPortRecommendation,
  searchAndFilterPhones,
  toQueueItemFromStoreProduct,
} from './antutuEngine';

test('searchAndFilterPhones filters by brand and chipset query and sorts descending', () => {
  const pocoResults = searchAndFilterPhones(PHONE_MODELS, 'Snapdragon', 'POCO', 'score-desc');
  assert.ok(pocoResults.length >= 2);
  assert.equal(pocoResults[0].id, 'poco-f6-pro');
  assert.ok(pocoResults[0].antutu.total >= pocoResults[1].antutu.total);

  const emptyResults = searchAndFilterPhones(PHONE_MODELS, 'nonexistent-xyz-999', 'All');
  assert.equal(emptyResults.length, 0);
});

test('classifyAnTuTuTier classifies flagship, upper mid-range, and entry correctly', () => {
  assert.equal(classifyAnTuTuTier(2900000).tier, 'Flagship Ultra');
  assert.equal(classifyAnTuTuTier(1950000).tier, 'Flagship Pro');
  assert.equal(classifyAnTuTuTier(1500000).tier, 'Upper Mid-Range');
  assert.equal(classifyAnTuTuTier(920000).tier, 'Mid-Range');
  assert.equal(classifyAnTuTuTier(680000).tier, 'Entry');
});

test('getGtaPortRecommendation maps flagship to Ultimate and mid-range to Lite/Mid', () => {
  const redmagic = PHONE_MODELS.find((p) => p.id === 'redmagic-10-pro')!;
  const recFlagship = getGtaPortRecommendation(redmagic);
  assert.equal(recFlagship.recommendedPortTier, 'ultimate');
  assert.equal(recFlagship.hyperionPreset, 'ultra');
  assert.ok(recFlagship.maxFps >= 80);

  const pocoF6Pro = PHONE_MODELS.find((p) => p.id === 'poco-f6-pro')!;
  const recMid = getGtaPortRecommendation(pocoF6Pro);
  assert.equal(recMid.recommendedPortTier, 'mid');
  assert.equal(recMid.adrenoBonus, true);

  const a55 = PHONE_MODELS.find((p) => p.id === 'galaxy-a55')!;
  const recLite = getGtaPortRecommendation(a55);
  assert.equal(recLite.recommendedPortTier, 'lite');
  assert.equal(recLite.hyperionPreset, 'standard');
});

test('comparePhones computes accurate deltas and winner', () => {
  const redmagic = PHONE_MODELS.find((p) => p.id === 'redmagic-10-pro')!;
  const s24 = PHONE_MODELS.find((p) => p.id === 'galaxy-s24-ultra')!;
  const cmp = comparePhones(redmagic, s24);

  assert.equal(cmp.winnerId, 'redmagic-10-pro');
  assert.equal(cmp.totalDelta, redmagic.antutu.total - s24.antutu.total);
  assert.ok(cmp.percentFaster > 40);
  assert.ok(cmp.metricDeltas.gpu > 0);
});

test('calculateQueueSummary aggregates GB sizes, Taka totals, and BOGO bonus note', () => {
  const gta35 = FEATURED_STORE_PRODUCTS.find((p) => p.id === 'gta-v-mid-35gb')!;
  const hyperionSpecial = FEATURED_STORE_PRODUCTS.find((p) => p.id === 'hyperionv-special-pack')!;

  const summary = calculateQueueSummary(
    [toQueueItemFromStoreProduct(gta35), toQueueItemFromStoreProduct(hyperionSpecial)],
    'POCO F6 Pro',
    1642800,
  );

  assert.equal(summary.itemCount, 2);
  assert.equal(summary.totalGb, 39.6);
  assert.equal(summary.totalBdt, 300);
  assert.ok(summary.estimatedMinutesAt50Mbps > 0);
  assert.match(summary.orderMessage, /POCO F6 Pro/);
  assert.match(summary.orderMessage, /৳300/);
  assert.match(summary.orderMessage, /39\.6 GB/);
  assert.match(summary.orderMessage, /Buy 1 Get 1 Free · Extra RPF Included/);
});
