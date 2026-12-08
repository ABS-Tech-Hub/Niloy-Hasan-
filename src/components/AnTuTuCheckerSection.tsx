import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  ArrowLeftRight,
  Check,
  Plus,
  Search,
  Trophy,
  X,
} from 'lucide-react';
import { GTA_PORTS, PHONE_MODELS, type PhoneModel } from '../data/catalog';
import {
  classifyAnTuTuTier,
  comparePhones,
  getGtaPortRecommendation,
  searchAndFilterPhones,
  type PhoneSortOption,
} from '../utils/antutuEngine';
import { AnTuTu3DPrism } from './AnTuTu3DPrism';

interface AnTuTuCheckerSectionProps {
  selectedPhone: PhoneModel;
  onSelectPhone: (phone: PhoneModel) => void;
  onAddPortToQueue: (portId: string) => void;
  queuedIds: Set<string>;
}

const BRAND_FILTERS = ['All', 'RedMagic', 'ASUS', 'Samsung', 'POCO', 'Xiaomi', 'OnePlus', 'iQOO', 'Apple'];

const METRIC_ROWS: { key: keyof PhoneModel['antutu']; label: string; max: number; barClass: string }[] = [
  { key: 'cpu', label: 'CPU', max: 700000, barClass: 'from-blue-600 to-blue-400' },
  { key: 'gpu', label: 'GPU', max: 1350000, barClass: 'from-violet-600 to-indigo-500' },
  { key: 'mem', label: 'MEM', max: 600000, barClass: 'from-indigo-600 to-blue-500' },
  { key: 'ux', label: 'UX', max: 550000, barClass: 'from-purple-600 to-violet-400' },
];

export function AnTuTuCheckerSection({
  selectedPhone,
  onSelectPhone,
  onAddPortToQueue,
  queuedIds,
}: AnTuTuCheckerSectionProps) {
  const [query, setQuery] = useState('');
  const [brand, setBrand] = useState('All');
  const [sortBy, setSortBy] = useState<PhoneSortOption>('score-desc');
  const [comparePhoneId, setComparePhoneId] = useState<string>('');

  const filteredPhones = useMemo(
    () => searchAndFilterPhones(PHONE_MODELS, query, brand, sortBy),
    [query, brand, sortBy],
  );

  const comparePhone = useMemo(
    () => PHONE_MODELS.find((p) => p.id === comparePhoneId) ?? null,
    [comparePhoneId],
  );

  const tierInfo = useMemo(
    () => classifyAnTuTuTier(selectedPhone.antutu.total),
    [selectedPhone.antutu.total],
  );

  const recommendation = useMemo(
    () => getGtaPortRecommendation(selectedPhone),
    [selectedPhone],
  );

  const recommendedPort = useMemo(
    () => GTA_PORTS.find((p) => p.id === recommendation.recommendedPortId) ?? GTA_PORTS[1],
    [recommendation.recommendedPortId],
  );

  const comparison = useMemo(
    () => (comparePhone ? comparePhones(selectedPhone, comparePhone) : null),
    [selectedPhone, comparePhone],
  );

  const isRecommendedInQueue = queuedIds.has(recommendedPort.id);

  return (
    <section
      id="antutu-checker"
      className="py-20 lg:py-24 bg-white border-y border-indigo-100/80"
      aria-labelledby="antutu-heading"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* Header */}
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-10">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-blue-700">
              Smartphone Benchmark Database
            </p>
            <h2
              id="antutu-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2 text-balance"
            >
              Phone Model AnTuTu v10 Score Checker
            </h2>
            <p className="text-slate-600 mt-3 text-base leading-relaxed">
              Search any smartphone model or chipset to inspect verified AnTuTu v10 CPU, GPU, Memory, and UX scores in interactive 3D and get an exact GTA V port &amp; FPS match.
            </p>
          </div>

          <div className="flex items-center gap-2 text-xs font-medium text-slate-500">
            <span>{PHONE_MODELS.length} Verified Models</span>
            <span aria-hidden="true">·</span>
            <span>AnTuTu v10 Suite</span>
            <span aria-hidden="true">·</span>
            <span>3D Live Sync</span>
          </div>
        </div>

        {/* Search, Brand Tabs & Sort Toolbar */}
        <div className="flex flex-col lg:flex-row gap-4 justify-between mb-6">
          <div className="relative flex-1 max-w-md">
            <label htmlFor="antutu-search" className="sr-only">
              Search phone model or chipset
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="antutu-search"
              type="text"
              value={query}
              onChange={(e) => setQuery(e.target.value)}
              placeholder="Search phone model, Snapdragon, Dimensity, Adreno..."
              className="w-full pl-10 pr-9 py-2.5 rounded-xl border border-indigo-200/80 bg-[#F6F8FF] text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
            {query && (
              <button
                type="button"
                onClick={() => setQuery('')}
                aria-label="Clear phone search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>

          <div className="flex flex-wrap items-center gap-2">
            <label htmlFor="antutu-sort" className="text-xs font-semibold text-slate-600">
              Sort:
            </label>
            <select
              id="antutu-sort"
              value={sortBy}
              onChange={(e) => setSortBy(e.target.value as PhoneSortOption)}
              className="px-3 py-2 rounded-xl border border-indigo-200/80 bg-[#F6F8FF] text-xs sm:text-sm font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-blue-600/30"
            >
              <option value="score-desc">Highest AnTuTu Score</option>
              <option value="gpu-desc">Highest GPU Score</option>
              <option value="name-asc">Model Name (A–Z)</option>
            </select>
          </div>
        </div>

        {/* Brand Filter Bar */}
        <div
          role="group"
          aria-label="Filter phones by brand"
          className="flex flex-wrap items-center gap-1.5 mb-8"
        >
          {BRAND_FILTERS.map((b) => {
            const active = brand === b;
            return (
              <button
                key={b}
                type="button"
                onClick={() => setBrand(b)}
                className={`px-3.5 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm'
                    : 'bg-[#F6F8FF] text-slate-700 hover:bg-indigo-100/70'
                }`}
              >
                {b}
              </button>
            );
          })}
        </div>

        {/* Main 12-Col Layout: Phone List + 3D & Compatibility Deep-Dive */}
        <div className="grid lg:grid-cols-12 gap-6 items-start">
          {/* Left Phone Catalog List + Quick Chipset Filters (Sticky) */}
          <div className="lg:col-span-5 lg:sticky lg:top-24 space-y-4">
          <div className="rounded-2xl border border-indigo-100 bg-[#F6F8FF] overflow-hidden">
            <div className="px-4 py-3 border-b border-indigo-100 flex items-center justify-between text-xs font-semibold text-slate-600">
              <span>Phone Model ({filteredPhones.length})</span>
              <span>AnTuTu v10</span>
            </div>

            {filteredPhones.length === 0 ? (
              <div className="p-8 text-center">
                <p className="font-display font-bold text-slate-900 text-base">
                  No matching phone models
                </p>
                <p className="text-sm text-slate-500 mt-1">
                  Try another chipset or reset the brand filter to view all {PHONE_MODELS.length} models.
                </p>
                <button
                  type="button"
                  onClick={() => {
                    setQuery('');
                    setBrand('All');
                  }}
                  className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 transition-colors cursor-pointer"
                >
                  Reset Search &amp; Filters
                </button>
              </div>
            ) : (
              <div className="max-h-[580px] overflow-y-auto divide-y divide-indigo-100/80">
                {filteredPhones.map((phone) => {
                  const isSelected = phone.id === selectedPhone.id;
                  return (
                    <button
                      key={phone.id}
                      type="button"
                      onClick={() => onSelectPhone(phone)}
                      className={`w-full text-left px-4 py-3.5 flex items-center justify-between gap-3 transition-colors cursor-pointer ${
                        isSelected
                          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white'
                          : 'bg-white hover:bg-blue-50/60 text-slate-900'
                      }`}
                    >
                      <div className="min-w-0">
                        <div className="font-display font-bold text-sm truncate">
                          {phone.name}
                        </div>
                        <div
                          className={`text-xs mt-0.5 truncate ${
                            isSelected ? 'text-blue-100' : 'text-slate-500'
                          }`}
                        >
                          {phone.chipset} · {phone.ramGb} GB · {phone.displayHz}Hz
                        </div>
                      </div>
                      <div className="text-right shrink-0">
                        <div className="font-mono tabular-nums font-bold text-sm">
                          {phone.antutu.total.toLocaleString('en-US')}
                        </div>
                        <div
                          className={`text-[11px] font-mono ${
                            isSelected ? 'text-indigo-200' : 'text-violet-700'
                          }`}
                        >
                          GPU {(phone.antutu.gpu / 1000).toFixed(0)}K
                        </div>
                      </div>
                    </button>
                  );
                })}
              </div>
            )}
          </div>

          {/* Quick Chipset Filter Card keeps left column visually anchored even with short search results */}
          <div className="rounded-2xl border border-indigo-100 bg-[#F6F8FF] p-4 space-y-3">
            <div className="flex items-center justify-between text-xs font-semibold text-slate-700">
              <span>Quick Chipset Lookup</span>
              <span className="text-slate-400">AnTuTu v10</span>
            </div>
            <div className="flex flex-wrap gap-1.5">
              {['Snapdragon 8 Elite', 'Snapdragon 8 Gen 3', 'Snapdragon 8 Gen 2', 'Dimensity', 'Adreno'].map(
                (chip) => (
                  <button
                    key={chip}
                    type="button"
                    onClick={() => {
                      setBrand('All');
                      setQuery(chip);
                    }}
                    className="px-2.5 py-1.5 rounded-lg bg-white border border-indigo-100 text-xs font-medium text-slate-700 hover:border-blue-400 hover:text-blue-700 transition-colors cursor-pointer"
                  >
                    {chip}
                  </button>
                ),
              )}
            </div>
          </div>
          </div>

          {/* Right Selected Model 3D Inspector + Comparison + GTA V Verdict */}
          <div className="lg:col-span-7 space-y-6">
            <div className="surface-card rounded-2xl p-5 sm:p-6">
              {/* Top Phone Spec Header */}
              <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-4 pb-5 border-b border-slate-100">
                <div>
                  <div className="flex items-center gap-2 text-xs font-semibold text-violet-700">
                    <span>{selectedPhone.brand}</span>
                    <span aria-hidden="true">·</span>
                    <span>{tierInfo.tier}</span>
                    <span aria-hidden="true">·</span>
                    <span>Top {100 - tierInfo.percentile}% Tier</span>
                  </div>
                  <h3
                    data-testid="selected-phone-name"
                    className="font-display text-2xl font-extrabold text-slate-900 mt-1"
                  >
                    {selectedPhone.name}
                  </h3>
                  <p className="text-xs sm:text-sm text-slate-600 mt-1">
                    {selectedPhone.chipset} · {selectedPhone.gpu} · {selectedPhone.ramGb} GB RAM · {selectedPhone.cooling}
                  </p>
                </div>

                <div className="sm:text-right shrink-0">
                  <div className="text-xs font-medium text-slate-500">AnTuTu v10 Total</div>
                  <div
                    data-testid="selected-phone-score"
                    className="font-mono tabular-nums text-3xl font-extrabold text-grad-bp mt-0.5"
                  >
                    {selectedPhone.antutu.total.toLocaleString('en-US')}
                  </div>
                </div>
              </div>

              {/* Compare Phone Control Row */}
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3 py-4 border-b border-slate-100">
                <div className="flex items-center gap-2 text-xs font-semibold text-slate-700">
                  <ArrowLeftRight className="w-4 h-4 text-violet-600" />
                  <span>Compare Against Another Model:</span>
                </div>
                <div className="flex items-center gap-2">
                  <label htmlFor="compare-phone-select" className="sr-only">
                    Select second phone model to compare
                  </label>
                  <select
                    id="compare-phone-select"
                    value={comparePhoneId}
                    onChange={(e) => setComparePhoneId(e.target.value)}
                    className="px-3 py-1.5 rounded-lg border border-indigo-200 bg-[#F6F8FF] text-xs font-semibold text-slate-800 focus:outline-none focus:ring-2 focus:ring-violet-500/30"
                  >
                    <option value="">Single Device Mode</option>
                    {PHONE_MODELS.filter((p) => p.id !== selectedPhone.id).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.antutu.total.toLocaleString('en-US')})
                      </option>
                    ))}
                  </select>
                  {comparePhone && (
                    <button
                      type="button"
                      onClick={() => setComparePhoneId('')}
                      aria-label="Clear comparison model"
                      className="p-1.5 rounded-lg border border-slate-200 text-slate-500 hover:text-slate-900 cursor-pointer"
                    >
                      <X className="w-3.5 h-3.5" />
                    </button>
                  )}
                </div>
              </div>

              {/* Comparison Winner Banner */}
              {comparePhone && comparison && (
                <div
                  data-testid="compare-verdict-banner"
                  className="mt-4 rounded-xl px-4 py-3 bg-[#F6F8FF] border border-indigo-200/80 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs sm:text-sm"
                >
                  <div className="flex items-center gap-2 font-semibold text-slate-900">
                    <Trophy className="w-4 h-4 text-blue-600 shrink-0" />
                    <span>
                      {comparison.winnerId === selectedPhone.id
                        ? `${selectedPhone.name} leads by +${comparison.percentFaster}%`
                        : comparison.winnerId === comparePhone.id
                          ? `${comparePhone.name} leads by +${comparison.percentFaster}%`
                          : 'Models are evenly matched'}
                    </span>
                  </div>
                  <span className="font-mono tabular-nums text-xs font-bold text-violet-700">
                    Delta: {comparison.totalDelta >= 0 ? '+' : ''}
                    {comparison.totalDelta.toLocaleString('en-US')} pts
                  </span>
                </div>
              )}

              {/* Interactive 3D AnTuTu Prism Visualizer */}
              <div className="mt-5">
                <AnTuTu3DPrism primaryPhone={selectedPhone} comparePhone={comparePhone} />
              </div>

              {/* CPU / GPU / MEM / UX Breakdown Bars */}
              <div className="mt-6 space-y-3.5">
                {METRIC_ROWS.map((metric) => {
                  const valA = selectedPhone.antutu[metric.key];
                  const pctA = Math.min(100, Math.round((valA / metric.max) * 100));
                  const valB = comparePhone ? comparePhone.antutu[metric.key] : null;
                  const pctB = valB ? Math.min(100, Math.round((valB / metric.max) * 100)) : null;

                  return (
                    <div key={metric.key} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span className="font-mono font-bold text-slate-700">{metric.label}</span>
                        <div className="flex items-center gap-3 font-mono tabular-nums">
                          <span className="font-bold text-blue-700">
                            {valA.toLocaleString('en-US')}
                          </span>
                          {valB !== null && (
                            <>
                              <span className="text-slate-300">vs</span>
                              <span className="font-bold text-violet-700">
                                {valB.toLocaleString('en-US')}
                              </span>
                            </>
                          )}
                        </div>
                      </div>
                      <div className="h-2.5 w-full rounded-full bg-slate-100 overflow-hidden">
                        <motion.div
                          initial={false}
                          animate={{ width: `${pctA}%` }}
                          transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                          className={`h-full rounded-full bg-gradient-to-r ${metric.barClass}`}
                        />
                      </div>
                      {pctB !== null && (
                        <div className="h-2 w-full rounded-full bg-violet-50 overflow-hidden">
                          <motion.div
                            initial={false}
                            animate={{ width: `${pctB}%` }}
                            transition={{ duration: 0.35, ease: [0.16, 1, 0.3, 1] }}
                            className="h-full rounded-full bg-gradient-to-r from-violet-500 to-purple-400"
                          />
                        </div>
                      )}
                    </div>
                  );
                })}
              </div>
            </div>

            {/* GTA V Compatibility & FPS Prediction Box */}
            <div className="rounded-2xl p-6 bg-gradient-to-br from-[#0c1333] via-[#1a184f] to-[#31146b] text-white border border-indigo-400/20">
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                <div>
                  <div className="text-xs font-semibold text-blue-200">
                    GTA V Compatibility Verdict · {selectedPhone.name}
                  </div>
                  <h4 className="font-display text-xl font-extrabold text-white mt-1">
                    {recommendedPort.name} ({recommendedPort.sizeLabel})
                  </h4>
                  <p className="text-xs sm:text-sm text-indigo-200 mt-1.5 leading-relaxed">
                    {recommendation.thermalNote}
                  </p>
                </div>

                <div className="shrink-0 sm:text-right rounded-xl bg-white/10 px-4 py-3 border border-white/15">
                  <div className="text-xs text-blue-200">
                    Predicted FPS
                  </div>
                  <div
                    data-testid="predicted-fps-range"
                    className="font-mono tabular-nums text-2xl font-extrabold text-white mt-0.5"
                  >
                    {recommendation.minFps}–{recommendation.maxFps} FPS
                  </div>
                  <div className="text-[11px] text-indigo-200 capitalize">
                    {recommendation.resolution} · HyperionV {recommendation.hyperionPreset}
                  </div>
                </div>
              </div>

              <div className="mt-5 flex flex-wrap items-center justify-between gap-3 pt-4 border-t border-white/15">
                <div className="text-xs text-indigo-200">
                  {recommendation.adrenoBonus
                    ? 'Adreno GPU detected · Mesa Turnip Vulkan driver boost supported'
                    : 'Non-Adreno GPU · Tuned Vortek / VirGL container profile recommended'}
                </div>
                <button
                  type="button"
                  onClick={() => onAddPortToQueue(recommendedPort.id)}
                  className={`inline-flex items-center gap-2 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-display font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isRecommendedInQueue
                      ? 'bg-blue-500/30 text-blue-100 border border-blue-300/40'
                      : 'bg-white text-indigo-950 hover:bg-blue-50'
                  }`}
                >
                  {isRecommendedInQueue ? (
                    <>
                      <Check className="w-4 h-4" />
                      In Download Queue
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add Recommended Port
                    </>
                  )}
                </button>
              </div>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
