import { useMemo, useState } from 'react';
import { motion } from 'motion/react';
import {
  Check,
  CheckCircle2,
  Download,
  ExternalLink,
  HardDrive,
  Headset,
  Plus,
  Search,
  Send,
  SlidersHorizontal,
  X,
} from 'lucide-react';
import {
  FACEBOOK_PAGE_URL,
  FILE_VAULT_ITEMS,
  GENERATED_IMAGES,
  GTA_PORTS,
  HYPERION_PRESETS,
  type FileVaultItem,
  type HyperionPreset,
} from '../data/catalog';

interface GameServiceSectionsProps {
  queuedIds: Set<string>;
  onTogglePort: (portId: string) => void;
  onToggleVaultItem: (item: FileVaultItem) => void;
  onOpenOrderDrawer: () => void;
}

const VAULT_CATEGORIES = [
  'All',
  'GTA V Ports',
  'Graphics Mods',
  'Drivers & Tools',
  'Emulator Configs',
] as const;

export function GameServiceSections({
  queuedIds,
  onTogglePort,
  onToggleVaultItem,
  onOpenOrderDrawer,
}: GameServiceSectionsProps) {
  const [vaultCategory, setVaultCategory] = useState<(typeof VAULT_CATEGORIES)[number]>('All');
  const [vaultQuery, setVaultQuery] = useState('');
  const [selectedPresetId, setSelectedPresetId] = useState<HyperionPreset['id']>('ultra');
  const [compareSlider, setCompareSlider] = useState(54);
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  const filteredVault = useMemo(() => {
    const q = vaultQuery.trim().toLowerCase();
    return FILE_VAULT_ITEMS.filter((item) => {
      const catOk = vaultCategory === 'All' || item.category === vaultCategory;
      if (!catOk) return false;
      if (!q) return true;
      return `${item.name} ${item.description} ${item.compatibleWith}`.toLowerCase().includes(q);
    });
  }, [vaultCategory, vaultQuery]);

  const activePreset = useMemo(
    () => HYPERION_PRESETS.find((p) => p.id === selectedPresetId) ?? HYPERION_PRESETS[2],
    [selectedPresetId],
  );

  const markImageBroken = (key: string) => {
    setBrokenImages((prev) => ({ ...prev, [key]: true }));
  };

  return (
    <>
      {/* 1. GTA V Legacy Port Suite */}
      <section
        id="gta-ports"
        className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-labelledby="gta-ports-heading"
      >
        <div className="grid lg:grid-cols-12 gap-8 items-stretch mb-12">
          <div className="lg:col-span-6 flex flex-col justify-center">
            <p className="text-sm font-semibold text-blue-700">
              Self-Hosted GTA V Android &amp; Emulator Builds
            </p>
            <h2
              id="gta-ports-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2 text-balance"
            >
              GTA V Legacy Port Suite
            </h2>
            <p className="text-slate-600 mt-3 text-base leading-relaxed">
              Every build is archived on our own direct nodes with verified SHA-256 checksums, zero broken links, and multi-thread 1DM / ADM resume support. Choose the tier that matches your device&apos;s AnTuTu score.
            </p>
            <div className="mt-5 flex flex-wrap items-center gap-3 text-xs font-semibold text-slate-600">
              <span>19.4 GB Lite</span>
              <span aria-hidden="true">·</span>
              <span>35.2 GB Mid-Pro</span>
              <span aria-hidden="true">·</span>
              <span>65.8 GB Ultimate</span>
              <span aria-hidden="true">·</span>
              <span>Winlator &amp; Mobox Ready</span>
            </div>
          </div>

          <div className="lg:col-span-6">
            <div className="relative rounded-2xl overflow-hidden h-56 sm:h-64 lg:h-full border border-indigo-200/70 bg-gradient-to-br from-[#0b1230] via-[#1c1a54] to-[#341670]">
              {!brokenImages.showcase ? (
                <img
                  src={GENERATED_IMAGES.gtaShowcase}
                  alt="GTA V Legacy Port coastal twilight highway gameplay preview"
                  referrerPolicy="no-referrer"
                  onError={() => markImageBroken('showcase')}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-indigo-100 font-display font-bold">
                  GTA V Legacy Port Suite Preview
                </div>
              )}
              <div className="absolute inset-0 bg-gradient-to-t from-[#090e24]/85 via-[#090e24]/25 to-transparent" />
              <div className="absolute bottom-4 left-5 right-5 flex items-end justify-between gap-4 text-white">
                <div>
                  <div className="text-xs font-medium text-blue-200">Verified 2026 Builds</div>
                  <div className="font-display text-lg font-bold">
                    60+ FPS Tuned · Direct Self-Host
                  </div>
                </div>
                <span className="font-mono text-xs text-indigo-200 shrink-0">SG-01 / EU-02</span>
              </div>
            </div>
          </div>
        </div>

        {/* 3 Port Cards */}
        <div className="grid md:grid-cols-3 gap-6">
          {GTA_PORTS.map((port) => {
            const inQueue = queuedIds.has(port.id);
            const isFeatured = port.tier === 'mid';

            return (
              <motion.article
                key={port.id}
                whileHover={{ y: -3 }}
                transition={{ duration: 0.18 }}
                className={`rounded-2xl p-6 flex flex-col justify-between transition-shadow ${
                  isFeatured
                    ? 'bg-gradient-to-b from-[#0e1538] via-[#171647] to-[#231554] text-white border border-indigo-400/30 shadow-xl'
                    : 'surface-card text-slate-900'
                }`}
              >
                <div>
                  <div
                    className={`flex items-center justify-between text-xs font-semibold ${
                      isFeatured ? 'text-blue-200' : 'text-violet-700'
                    }`}
                  >
                    <span>
                      {port.tier === 'lite'
                        ? '01. Mid-Range Tier'
                        : port.tier === 'mid'
                          ? '02. Most Popular Tier'
                          : '03. Flagship Tier'}
                    </span>
                    <span className="font-mono tabular-nums">
                      {port.sizeLabel} · ৳{port.priceBdt}
                    </span>
                  </div>

                  <h3
                    className={`font-display text-xl font-extrabold mt-2 ${
                      isFeatured ? 'text-white' : 'text-slate-900'
                    }`}
                  >
                    {port.name}
                  </h3>

                  <p
                    className={`text-sm mt-2.5 leading-relaxed ${
                      isFeatured ? 'text-indigo-200' : 'text-slate-600'
                    }`}
                  >
                    {port.summary}
                  </p>

                  <div
                    className={`mt-5 pt-4 border-t grid grid-cols-2 gap-3 text-xs ${
                      isFeatured ? 'border-white/15' : 'border-slate-100'
                    }`}
                  >
                    <div>
                      <div className={isFeatured ? 'text-indigo-300' : 'text-slate-500'}>
                        Min AnTuTu
                      </div>
                      <div className="font-mono tabular-nums font-bold mt-0.5">
                        {(port.minAnTuTu / 1000).toFixed(0)}K+
                      </div>
                    </div>
                    <div>
                      <div className={isFeatured ? 'text-indigo-300' : 'text-slate-500'}>
                        Target Output
                      </div>
                      <div className="font-mono tabular-nums font-bold mt-0.5">
                        {port.fpsTarget}
                      </div>
                    </div>
                  </div>

                  <ul className="mt-5 space-y-2 text-xs sm:text-sm">
                    {port.highlights.map((h) => (
                      <li key={h} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isFeatured ? 'text-blue-300' : 'text-blue-600'
                          }`}
                        />
                        <span className={isFeatured ? 'text-blue-50' : 'text-slate-700'}>{h}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="mt-6 pt-4 border-t border-current/10 flex items-center justify-between gap-3">
                  <span
                    className={`font-mono text-[11px] truncate ${
                      isFeatured ? 'text-indigo-300' : 'text-slate-400'
                    }`}
                  >
                    SHA {port.sha256}
                  </span>
                  <button
                    type="button"
                    onClick={() => onTogglePort(port.id)}
                    aria-label={inQueue ? `Remove ${port.name} from queue` : `Add ${port.name} to queue`}
                    className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-xs sm:text-sm font-display font-bold transition-all whitespace-nowrap shrink-0 cursor-pointer ${
                      inQueue
                        ? isFeatured
                          ? 'bg-blue-500/30 text-white border border-blue-300/40'
                          : 'bg-violet-100 text-violet-800 border border-violet-300'
                        : isFeatured
                          ? 'bg-white text-indigo-950 hover:bg-blue-50'
                          : 'btn-primary-bp'
                    }`}
                  >
                    {inQueue ? (
                      <>
                        <Check className="w-4 h-4" />
                        Added
                      </>
                    ) : (
                      <>
                        <Plus className="w-4 h-4" />
                        Add to Queue
                      </>
                    )}
                  </button>
                </div>
              </motion.article>
            );
          })}
        </div>
      </section>

      {/* 2. Self-Hosted File Vault */}
      <section
        id="file-vault"
        className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-labelledby="file-vault-heading"
      >
        <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-6 mb-8">
          <div className="max-w-2xl">
            <p className="text-sm font-semibold text-violet-700">
              Direct Resumable Archive Nodes
            </p>
            <h2
              id="file-vault-heading"
              className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2"
            >
              Self-Hosted File Vault
            </h2>
            <p className="text-slate-600 mt-2.5 text-base leading-relaxed">
              Browse GTA V builds, HyperionV graphics packs, Mesa Turnip Vulkan drivers, and pre-tuned Winlator containers hosted directly without expiring mirrors.
            </p>
          </div>

          <div className="relative w-full lg:w-80">
            <label htmlFor="vault-search" className="sr-only">
              Search self-hosted files
            </label>
            <Search className="w-4 h-4 text-slate-400 absolute left-3.5 top-1/2 -translate-y-1/2 pointer-events-none" />
            <input
              id="vault-search"
              type="text"
              value={vaultQuery}
              onChange={(e) => setVaultQuery(e.target.value)}
              placeholder="Search archive, driver, or mod..."
              className="w-full pl-10 pr-8 py-2.5 rounded-xl border border-indigo-200 bg-white text-sm text-slate-900 placeholder:text-slate-400 focus:outline-none focus:ring-2 focus:ring-blue-600/30 focus:border-blue-600"
            />
            {vaultQuery && (
              <button
                type="button"
                onClick={() => setVaultQuery('')}
                aria-label="Clear file vault search"
                className="absolute right-2.5 top-1/2 -translate-y-1/2 p-1 text-slate-400 hover:text-slate-700 cursor-pointer"
              >
                <X className="w-4 h-4" />
              </button>
            )}
          </div>
        </div>

        {/* Vault Category Filter Tabs */}
        <div
          role="group"
          aria-label="Filter file vault by category"
          className="flex flex-wrap items-center gap-1.5 mb-6"
        >
          {VAULT_CATEGORIES.map((cat) => {
            const active = vaultCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                onClick={() => setVaultCategory(cat)}
                className={`px-3.5 py-2 rounded-lg text-xs sm:text-sm font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                  active
                    ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white shadow-sm'
                    : 'bg-white border border-indigo-100 text-slate-700 hover:bg-blue-50/70'
                }`}
              >
                {cat}
              </button>
            );
          })}
        </div>

        {/* Archive List */}
        <div className="surface-card rounded-2xl overflow-hidden">
          {filteredVault.length === 0 ? (
            <div className="p-10 text-center">
              <p className="font-display font-bold text-slate-900">No files match this filter</p>
              <p className="text-sm text-slate-500 mt-1">
                Clear your search or switch back to All categories.
              </p>
              <button
                type="button"
                onClick={() => {
                  setVaultCategory('All');
                  setVaultQuery('');
                }}
                className="mt-4 px-4 py-2 rounded-xl bg-blue-600 text-white text-xs font-semibold hover:bg-blue-700 cursor-pointer"
              >
                Show All Files
              </button>
            </div>
          ) : (
            <div className="divide-y divide-indigo-100/80">
              {filteredVault.map((item) => {
                const inQueue = queuedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="p-4 sm:px-6 sm:py-4 flex flex-col md:flex-row md:items-center justify-between gap-4 hover:bg-[#F6F8FF]/70 transition-colors"
                  >
                    <div className="min-w-0 space-y-1">
                      <div className="flex flex-wrap items-center gap-x-2.5 gap-y-0.5 text-xs text-slate-500">
                        <span className="font-semibold text-blue-700">{item.category}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono">{item.version}</span>
                        <span aria-hidden="true">·</span>
                        <span>{item.node}</span>
                        <span aria-hidden="true">·</span>
                        <span className="font-mono text-slate-400">SHA {item.sha256}</span>
                      </div>
                      <h3 className="font-mono text-sm sm:text-base font-bold text-slate-900 truncate">
                        {item.name}
                      </h3>
                      <p className="text-xs sm:text-sm text-slate-600">
                        {item.description} <span className="text-violet-700 font-medium">({item.compatibleWith})</span>
                      </p>
                    </div>

                    <div className="flex items-center justify-between md:justify-end gap-4 shrink-0">
                      <div className="text-right">
                        <div className="font-mono tabular-nums text-sm font-bold text-slate-900">
                          {item.sizeLabel}
                        </div>
                        <div className="text-[11px] text-slate-500">1DM / ADM Ready</div>
                      </div>
                      <button
                        type="button"
                        onClick={() => onToggleVaultItem(item)}
                        aria-label={inQueue ? `Remove ${item.name} from queue` : `Queue ${item.name}`}
                        className={`inline-flex items-center gap-1.5 px-3.5 py-2 rounded-xl text-xs font-display font-bold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                          inQueue
                            ? 'bg-violet-100 text-violet-800 border border-violet-300'
                            : 'bg-slate-900 text-white hover:bg-blue-700'
                        }`}
                      >
                        {inQueue ? (
                          <>
                            <Check className="w-3.5 h-3.5" />
                            Queued
                          </>
                        ) : (
                          <>
                            <Download className="w-3.5 h-3.5" />
                            Queue File
                          </>
                        )}
                      </button>
                    </div>
                  </div>
                );
              })}
            </div>
          )}
        </div>
      </section>

      {/* 3. HyperionV Graphics Mod Comparison */}
      <section
        id="graphics-mods"
        className="py-20 lg:py-24 bg-white border-y border-indigo-100/80"
        aria-labelledby="hyperion-heading"
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-5 space-y-5">
              <div>
                <p className="text-sm font-semibold text-blue-700">
                  Visual Shader Engineering
                </p>
                <h2
                  id="hyperion-heading"
                  className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-2 text-balance"
                >
                  HyperionV Graphics Presets
                </h2>
                <p className="text-slate-600 mt-3 text-base leading-relaxed">
                  Drag the live visual divider to compare vanilla lighting against HyperionV Ultra reflections, or inspect VRAM and FPS impact per preset.
                </p>
              </div>

              <div className="space-y-2.5" role="radiogroup" aria-label="HyperionV graphics presets">
                {HYPERION_PRESETS.map((preset) => {
                  const active = preset.id === activePreset.id;
                  return (
                    <button
                      key={preset.id}
                      type="button"
                      role="radio"
                      aria-checked={active}
                      onClick={() => {
                        setSelectedPresetId(preset.id);
                        setCompareSlider(preset.id === 'standard' ? 15 : preset.id === 'balanced' ? 54 : 85);
                      }}
                      className={`w-full text-left p-4 rounded-xl border transition-all cursor-pointer ${
                        active
                          ? 'bg-gradient-to-r from-blue-600 to-violet-600 text-white border-transparent shadow-md'
                          : 'bg-[#F6F8FF] text-slate-900 border-indigo-100 hover:border-blue-300'
                      }`}
                    >
                      <div className="flex items-center justify-between gap-2">
                        <span className="font-display font-bold text-sm">{preset.name}</span>
                        <span
                          className={`font-mono text-xs ${
                            active ? 'text-blue-100' : 'text-violet-700'
                          }`}
                        >
                          {preset.fpsImpact}
                        </span>
                      </div>
                      <div className={`text-xs mt-1 ${active ? 'text-indigo-100' : 'text-slate-500'}`}>
                        {preset.subtitle}
                      </div>
                    </button>
                  );
                })}
              </div>

              <div className="rounded-xl bg-[#F6F8FF] border border-indigo-100 p-4 grid grid-cols-2 gap-3 text-xs">
                <div>
                  <span className="text-slate-500">VRAM Footprint</span>
                  <div className="font-mono font-bold text-slate-900 mt-0.5">{activePreset.vramUsage}</div>
                </div>
                <div>
                  <span className="text-slate-500">Min AnTuTu</span>
                  <div className="font-mono tabular-nums font-bold text-blue-700 mt-0.5">
                    {(activePreset.minAnTuTu / 1000).toFixed(0)}K+
                  </div>
                </div>
                <div className="col-span-2 pt-2 border-t border-indigo-100 text-slate-600">
                  {activePreset.lightingProfile} · {activePreset.reflectionQuality}
                </div>
              </div>
            </div>

            {/* Interactive Before / After Comparison Viewport */}
            <div className="lg:col-span-7 space-y-4">
              <div className="relative rounded-2xl overflow-hidden aspect-video border border-indigo-200/80 bg-[#0b1230] select-none">
                {!brokenImages.standard ? (
                  <img
                    src={GENERATED_IMAGES.hyperionStandard}
                    alt="Standard Vanilla city street lighting"
                    referrerPolicy="no-referrer"
                    onError={() => markImageBroken('standard')}
                    className="absolute inset-0 w-full h-full object-cover"
                  />
                ) : (
                  <div className="absolute inset-0 flex items-center justify-center bg-slate-800 text-white text-sm">
                    Standard Vanilla Rendering
                  </div>
                )}

                <div
                  className="absolute inset-0 overflow-hidden"
                  style={{ clipPath: `inset(0 ${100 - compareSlider}% 0 0)` }}
                >
                  {!brokenImages.ultra ? (
                    <img
                      src={GENERATED_IMAGES.hyperionUltra}
                      alt="HyperionV Ultra ray-traced twilight reflections"
                      referrerPolicy="no-referrer"
                      onError={() => markImageBroken('ultra')}
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center bg-indigo-950 text-white text-sm">
                      HyperionV Ultra Reflections
                    </div>
                  )}
                </div>

                {/* Vertical Divider Line */}
                <div
                  className="absolute top-0 bottom-0 w-0.5 bg-white shadow-[0_0_12px_rgba(255,255,255,0.9)] pointer-events-none"
                  style={{ left: `${compareSlider}%` }}
                />

                <div className="absolute bottom-3 left-3 px-3 py-1 rounded-lg bg-[#0b112b]/85 text-xs font-semibold text-blue-100">
                  HyperionV Ultra RT
                </div>
                <div className="absolute bottom-3 right-3 px-3 py-1 rounded-lg bg-[#0b112b]/85 text-xs font-semibold text-slate-200">
                  Standard Vanilla
                </div>
              </div>

              <div className="flex items-center gap-4 px-1">
                <SlidersHorizontal className="w-4 h-4 text-violet-600 shrink-0" />
                <label htmlFor="hyperion-slider" className="text-xs font-semibold text-slate-700 whitespace-nowrap">
                  Shader Split
                </label>
                <input
                  id="hyperion-slider"
                  type="range"
                  min={5}
                  max={95}
                  value={compareSlider}
                  onChange={(e) => setCompareSlider(Number(e.target.value))}
                  className="flex-1 accent-violet-600 cursor-pointer"
                />
                <span className="font-mono tabular-nums text-xs font-bold text-blue-700 w-10 text-right">
                  {compareSlider}%
                </span>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. Setup & Remote Support Section */}
      <section
        id="support"
        className="py-20 lg:py-24 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        aria-labelledby="support-heading"
      >
        <div className="rounded-3xl p-8 sm:p-10 lg:p-12 bg-gradient-to-br from-[#0b1230] via-[#18174c] to-[#2e1468] text-white border border-indigo-400/20">
          <div className="grid lg:grid-cols-12 gap-8 items-center">
            <div className="lg:col-span-7 space-y-4">
              <p className="text-sm font-semibold text-blue-200">
                Full Setup Guide &amp; Remote Assistance
              </p>
              <h2
                id="support-heading"
                className="font-display text-3xl sm:text-4xl font-extrabold tracking-tight text-balance"
              >
                Need Direct Links or 1-on-1 Remote Installation?
              </h2>
              <p className="text-indigo-200 text-base leading-relaxed max-w-2xl">
                Every order includes private self-hosted download credentials, step-by-step extraction guidance, Turnip driver tuning, and live Facebook support from Niloy Hasan.
              </p>

              <div className="grid sm:grid-cols-3 gap-4 pt-3 text-sm">
                <div className="rounded-xl bg-white/10 p-4 border border-white/10">
                  <div className="font-mono text-xs text-blue-300">01. Check Device</div>
                  <div className="font-display font-bold mt-1">Match AnTuTu Tier</div>
                  <p className="text-xs text-indigo-200 mt-1">Pick your phone model &amp; run live Phone Test Mode.</p>
                </div>
                <div className="rounded-xl bg-white/10 p-4 border border-white/10">
                  <div className="font-mono text-xs text-blue-300">02. Build Queue</div>
                  <div className="font-display font-bold mt-1">Select Ports &amp; Mods</div>
                  <p className="text-xs text-indigo-200 mt-1">Bundle Lite, Mid-Pro, or Ultimate with HyperionV.</p>
                </div>
                <div className="rounded-xl bg-white/10 p-4 border border-white/10">
                  <div className="font-mono text-xs text-blue-300">03. Live Setup</div>
                  <div className="font-display font-bold mt-1">Message on Facebook</div>
                  <p className="text-xs text-indigo-200 mt-1">Send your generated device spec &amp; queue summary.</p>
                </div>
              </div>
            </div>

            <div className="lg:col-span-5 flex flex-col items-start lg:items-end justify-center gap-4">
              <div className="w-full rounded-2xl bg-white/10 border border-white/15 p-6 space-y-4">
                <div className="flex items-center gap-3">
                  <div className="w-11 h-11 rounded-xl bg-gradient-to-br from-blue-500 to-violet-500 flex items-center justify-center shrink-0">
                    <Headset className="w-5 h-5 text-white" />
                  </div>
                  <div>
                    <div className="font-display font-bold text-white">Niloy Hasan Direct Desk</div>
                    <div className="text-xs text-indigo-200">FB: Niloy Hasan · Remote Setup Included</div>
                  </div>
                </div>
                <div className="flex items-center gap-2 text-xs text-blue-200">
                  <HardDrive className="w-4 h-4 shrink-0" />
                  <span>Direct self-hosted nodes · Zero third-party ads or dead links</span>
                </div>
                <button
                  type="button"
                  onClick={onOpenOrderDrawer}
                  className="w-full py-3 px-5 rounded-xl bg-white text-indigo-950 font-display font-bold text-sm hover:bg-blue-50 transition-colors inline-flex items-center justify-center gap-2 cursor-pointer"
                >
                  <Send className="w-4 h-4 text-blue-600" />
                  Open Order &amp; Queue Composer
                </button>
                <a
                  href={FACEBOOK_PAGE_URL}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-full py-2.5 px-5 rounded-xl bg-white/12 border border-white/20 text-white font-semibold text-sm hover:bg-white/20 transition-colors inline-flex items-center justify-center gap-2"
                >
                  <ExternalLink className="w-4 h-4 text-blue-200" />
                  Official Facebook Page
                </a>
              </div>
            </div>
          </div>
        </div>
      </section>
    </>
  );
}
