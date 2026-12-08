import type { FileVaultItem, GtaPortPackage, PhoneModel, StoreProduct } from '../data/catalog';

export type AnTuTuTier =
  | 'Flagship Ultra'
  | 'Flagship Pro'
  | 'Upper Mid-Range'
  | 'Mid-Range'
  | 'Entry';

export interface TierClassification {
  tier: AnTuTuTier;
  percentile: number;
  summary: string;
}

export interface PortRecommendation {
  recommendedPortTier: 'lite' | 'mid' | 'ultimate';
  recommendedPortId: string;
  hyperionPreset: 'standard' | 'balanced' | 'ultra';
  minFps: number;
  maxFps: number;
  resolution: string;
  thermalNote: string;
  adrenoBonus: boolean;
}

export interface PhoneComparison {
  winnerId: string | 'tie';
  totalDelta: number;
  percentFaster: number;
  metricDeltas: {
    cpu: number;
    gpu: number;
    mem: number;
    ux: number;
  };
}

export interface QueueSummary {
  itemCount: number;
  totalGb: number;
  totalBdt: number;
  estimatedMinutesAt50Mbps: number;
  orderMessage: string;
}

export type PhoneSortOption = 'score-desc' | 'gpu-desc' | 'name-asc';

export function searchAndFilterPhones(
  phones: PhoneModel[],
  query: string,
  brand: string,
  sortBy: PhoneSortOption = 'score-desc',
): PhoneModel[] {
  const normalizedQuery = query.trim().toLowerCase();
  const normalizedBrand = brand.trim().toLowerCase();

  const filtered = phones.filter((phone) => {
    const matchesBrand =
      !normalizedBrand ||
      normalizedBrand === 'all' ||
      phone.brand.toLowerCase() === normalizedBrand;

    if (!matchesBrand) return false;
    if (!normalizedQuery) return true;

    const haystack = `${phone.name} ${phone.brand} ${phone.chipset} ${phone.gpu}`.toLowerCase();
    return haystack.includes(normalizedQuery);
  });

  return [...filtered].sort((a, b) => {
    if (sortBy === 'gpu-desc') return b.antutu.gpu - a.antutu.gpu;
    if (sortBy === 'name-asc') return a.name.localeCompare(b.name);
    return b.antutu.total - a.antutu.total;
  });
}

export function classifyAnTuTuTier(totalScore: number): TierClassification {
  if (totalScore >= 2400000) {
    return {
      tier: 'Flagship Ultra',
      percentile: 99,
      summary: 'Next-gen flagship silicon capable of 1080p Ultimate GTA V + HyperionV Ultra.',
    };
  }
  if (totalScore >= 1800000) {
    return {
      tier: 'Flagship Pro',
      percentile: 95,
      summary: 'Top-tier gaming performance for 60+ FPS Ultimate or Mid-Pro ports.',
    };
  }
  if (totalScore >= 1300000) {
    return {
      tier: 'Upper Mid-Range',
      percentile: 85,
      summary: 'Strong GPU headroom suited for 35 GB Mid-Pro + HyperionV Balanced.',
    };
  }
  if (totalScore >= 850000) {
    return {
      tier: 'Mid-Range',
      percentile: 68,
      summary: 'Reliable daily performer ideal for Lite or tuned Mid-Pro builds.',
    };
  }
  return {
    tier: 'Entry',
    percentile: 45,
    summary: 'Best paired with the 19.4 GB Lite edition at 720p dynamic scaling.',
  };
}

export function getGtaPortRecommendation(phone: PhoneModel): PortRecommendation {
  const total = phone.antutu.total;
  const gpu = phone.antutu.gpu;
  const adrenoBonus = /adreno/i.test(phone.gpu);
  const fanBonus = phone.cooling === 'Active Fan' ? 6 : phone.cooling === 'Vapor Chamber' ? 2 : -3;
  const driverBonus = adrenoBonus ? 8 : 0;

  if (total >= 1850000 && phone.ramGb >= 12) {
    const baseMin = total >= 2500000 ? 64 : 54;
    const baseMax = total >= 2500000 ? 92 : 74;
    return {
      recommendedPortTier: 'ultimate',
      recommendedPortId: 'gta-v-ultimate-66gb',
      hyperionPreset: total >= 2000000 ? 'ultra' : 'balanced',
      minFps: Math.max(45, baseMin + driverBonus + fanBonus),
      maxFps: Math.min(120, baseMax + driverBonus + fanBonus),
      resolution: '1080p Native',
      thermalNote:
        phone.cooling === 'Active Fan'
          ? 'Active cooling fan holds peak clocks across 60+ min sessions.'
          : 'Vapor chamber handles sustained 1080p; external cooler unlocks 75+ FPS.',
      adrenoBonus,
    };
  }

  if (total >= 1200000 && phone.ramGb >= 8) {
    const baseMin = 42;
    const baseMax = 58;
    return {
      recommendedPortTier: 'mid',
      recommendedPortId: 'gta-v-mid-35gb',
      hyperionPreset: gpu >= 520000 ? 'balanced' : 'standard',
      minFps: Math.max(35, baseMin + Math.round(driverBonus * 0.7) + fanBonus),
      maxFps: Math.min(72, baseMax + Math.round(driverBonus * 0.8) + fanBonus),
      resolution: '900p Sharp',
      thermalNote: adrenoBonus
        ? 'Adreno Mesa Turnip driver gives crisp frame pacing on 35 GB Mid-Pro.'
        : 'Use VirGL / Vortek performance profile for stable 45+ FPS.',
      adrenoBonus,
    };
  }

  return {
    recommendedPortTier: 'lite',
    recommendedPortId: 'gta-v-lite-20gb',
    hyperionPreset: 'standard',
    minFps: Math.max(28, 32 + Math.round(driverBonus * 0.5) + Math.max(0, fanBonus)),
    maxFps: Math.min(56, 46 + Math.round(driverBonus * 0.6) + Math.max(0, fanBonus)),
    resolution: '720p Dynamic',
    thermalNote: '19.4 GB Lite edition minimizes RAM pressure and keeps thermals under 41°C.',
    adrenoBonus,
  };
}

export function comparePhones(phoneA: PhoneModel, phoneB: PhoneModel): PhoneComparison {
  const totalDelta = phoneA.antutu.total - phoneB.antutu.total;
  const base = Math.min(phoneA.antutu.total, phoneB.antutu.total);
  const percentFaster = base > 0 ? Math.round((Math.abs(totalDelta) / base) * 1000) / 10 : 0;

  return {
    winnerId: totalDelta > 0 ? phoneA.id : totalDelta < 0 ? phoneB.id : 'tie',
    totalDelta,
    percentFaster,
    metricDeltas: {
      cpu: phoneA.antutu.cpu - phoneB.antutu.cpu,
      gpu: phoneA.antutu.gpu - phoneB.antutu.gpu,
      mem: phoneA.antutu.mem - phoneB.antutu.mem,
      ux: phoneA.antutu.ux - phoneB.antutu.ux,
    },
  };
}

export interface QueueItem {
  id: string;
  name: string;
  sizeGb: number;
  category: string;
  priceBdt?: number;
  bonusNote?: string;
}

export function toQueueItemFromPort(port: GtaPortPackage): QueueItem {
  return {
    id: port.id,
    name: port.name,
    sizeGb: port.sizeGb,
    category: 'GTA V Ports',
    priceBdt: port.priceBdt,
  };
}

export function toQueueItemFromVault(item: FileVaultItem): QueueItem {
  return {
    id: item.id,
    name: item.name,
    sizeGb: item.sizeGb,
    category: item.category,
    priceBdt: item.priceBdt,
    bonusNote:
      item.id === 'hyperionv-special-pack'
        ? 'Buy 1 Get 1 Free · Extra RPF Included'
        : undefined,
  };
}

export function toQueueItemFromStoreProduct(product: StoreProduct): QueueItem {
  return {
    id: product.id,
    name: product.name,
    sizeGb: product.sizeGb,
    category: product.category,
    priceBdt: product.priceBdt,
    bonusNote: product.bonusOffer
      ? 'Buy 1 Get 1 Free · Extra RPF Included'
      : undefined,
  };
}

export function calculateQueueSummary(
  items: QueueItem[],
  selectedPhoneName?: string,
  phoneAnTuTu?: number,
): QueueSummary {
  const totalGb = Math.round(items.reduce((sum, item) => sum + item.sizeGb, 0) * 100) / 100;
  const totalBdt = items.reduce((sum, item) => sum + (item.priceBdt ?? 0), 0);
  // 50 Mbps ~= 6.25 MB/s ~= 0.375 GB/min
  const estimatedMinutesAt50Mbps = totalGb > 0 ? Math.max(1, Math.round(totalGb / 0.375)) : 0;

  const lines: string[] = [
    'Hi Niloy Hasan, I want to order self-hosted download access & setup:',
  ];

  if (selectedPhoneName) {
    lines.push(
      `Device: ${selectedPhoneName}${phoneAnTuTu ? ` (AnTuTu v10: ${phoneAnTuTu.toLocaleString('en-US')})` : ''}`,
    );
  }

  if (items.length > 0) {
    const totalLabel =
      totalBdt > 0
        ? `Total: ৳${totalBdt} · ${totalGb.toFixed(1)} GB`
        : `${totalGb.toFixed(1)} GB`;
    lines.push(`Selected Packages (${items.length} · ${totalLabel}):`);
    items.forEach((item, idx) => {
      const priceStr =
        typeof item.priceBdt === 'number' && item.priceBdt > 0
          ? ` — ৳${item.priceBdt}`
          : '';
      const bonusStr = item.bonusNote ? ` [${item.bonusNote}]` : '';
      lines.push(`${idx + 1}. ${item.name} (${item.sizeGb.toFixed(1)} GB)${priceStr}${bonusStr}`);
    });
  } else {
    lines.push('Selected Packages: Need recommendation for my phone.');
  }

  return {
    itemCount: items.length,
    totalGb,
    totalBdt,
    estimatedMinutesAt50Mbps,
    orderMessage: lines.join('\n'),
  };
}
