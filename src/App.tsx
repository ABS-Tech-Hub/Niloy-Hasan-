import { useEffect, useMemo, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import {
  Cpu,
  Gamepad2,
  HardDrive,
  Headset,
  Layers,
  Menu,
  Pause,
  Play,
  ShieldCheck,
  Sparkles,
  X,
} from 'lucide-react';
import {
  FACEBOOK_PAGE_URL,
  GTA_PORTS,
  PHONE_MODELS,
  type FileVaultItem,
  type PhoneModel,
  type StoreProduct,
} from './data/catalog';
import {
  toQueueItemFromPort,
  toQueueItemFromStoreProduct,
  toQueueItemFromVault,
  type QueueItem,
} from './utils/antutuEngine';
import { Hero3DStage, type Hero3DMode } from './components/Hero3DStage';
import { FeaturedProductsSection } from './components/FeaturedProductsSection';
import { PhoneTestModeSection } from './components/PhoneTestModeSection';
import { AnTuTuCheckerSection } from './components/AnTuTuCheckerSection';
import { GameServiceSections } from './components/GameServiceSections';
import { QueueOrderDrawer } from './components/QueueOrderDrawer';

const STORAGE_QUEUE_KEY = 'niloy_hasan_download_queue_v2';
const STORAGE_PHONE_KEY = 'niloy_hasan_selected_phone_v1';

interface ToastNotice {
  id: number;
  message: string;
}

export default function App() {
  const [heroMode, setHeroMode] = useState<Hero3DMode>('crystal');
  const [isSpinning, setIsSpinning] = useState(true);
  const [mobileNavOpen, setMobileNavOpen] = useState(false);
  const [queueOpen, setQueueOpen] = useState(false);
  const [toasts, setToasts] = useState<ToastNotice[]>([]);

  const [selectedPhone, setSelectedPhone] = useState<PhoneModel>(() => {
    try {
      const savedId = localStorage.getItem(STORAGE_PHONE_KEY);
      if (savedId) {
        const match = PHONE_MODELS.find((p) => p.id === savedId);
        if (match) return match;
      }
    } catch {
      // Ignore storage failures
    }
    return PHONE_MODELS[0];
  });

  const [queueItems, setQueueItems] = useState<QueueItem[]>(() => {
    try {
      const raw = localStorage.getItem(STORAGE_QUEUE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // Ignore storage failures
    }
    return [];
  });

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_QUEUE_KEY, JSON.stringify(queueItems));
    } catch {
      // Ignore storage failures
    }
  }, [queueItems]);

  useEffect(() => {
    try {
      localStorage.setItem(STORAGE_PHONE_KEY, selectedPhone.id);
    } catch {
      // Ignore storage failures
    }
  }, [selectedPhone.id]);

  const queuedIds = useMemo(() => new Set(queueItems.map((q) => q.id)), [queueItems]);

  const pushToast = (message: string) => {
    const id = Date.now() + Math.floor(Math.random() * 1000);
    setToasts((prev) => [...prev.slice(-2), { id, message }]);
    window.setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 2800);
  };

  const handleToggleProduct = (product: StoreProduct) => {
    if (queuedIds.has(product.id)) {
      setQueueItems((prev) => prev.filter((item) => item.id !== product.id));
      pushToast(`Removed ${product.name} from queue`);
    } else {
      setQueueItems((prev) => [...prev, toQueueItemFromStoreProduct(product)]);
      pushToast(`Added ${product.name} (৳${product.priceBdt}) to queue`);
    }
  };

  const handleQuickOrderProduct = (product: StoreProduct) => {
    if (!queuedIds.has(product.id)) {
      setQueueItems((prev) => [...prev, toQueueItemFromStoreProduct(product)]);
    }
    setQueueOpen(true);
  };

  const handleTogglePort = (portId: string) => {
    const port = GTA_PORTS.find((p) => p.id === portId);
    if (!port) return;
    if (queuedIds.has(port.id)) {
      setQueueItems((prev) => prev.filter((item) => item.id !== port.id));
      pushToast(`Removed ${port.name} from queue`);
    } else {
      setQueueItems((prev) => [...prev, toQueueItemFromPort(port)]);
      pushToast(`Added ${port.name} (৳${port.priceBdt}) to queue`);
    }
  };

  const handleAddPortIfMissing = (portId: string) => {
    const port = GTA_PORTS.find((p) => p.id === portId);
    if (!port) return;
    if (queuedIds.has(port.id)) {
      setQueueOpen(true);
      return;
    }
    setQueueItems((prev) => [...prev, toQueueItemFromPort(port)]);
    pushToast(`Added recommended ${port.name} (৳${port.priceBdt}) to queue`);
  };

  const handleToggleVaultItem = (item: FileVaultItem) => {
    if (queuedIds.has(item.id)) {
      setQueueItems((prev) => prev.filter((q) => q.id !== item.id));
      pushToast(`Removed ${item.name} from queue`);
    } else {
      setQueueItems((prev) => [...prev, toQueueItemFromVault(item)]);
      pushToast(`Queued ${item.name} (${item.sizeLabel})`);
    }
  };

  const handleRemoveQueueItem = (id: string) => {
    setQueueItems((prev) => prev.filter((item) => item.id !== id));
  };

  const handleSelectPhone = (phone: PhoneModel) => {
    setSelectedPhone(phone);
    pushToast(`3D Core synced to ${phone.name}`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-[#F6F8FF] text-slate-900 overflow-x-clip">
      {/* Sticky Top Navigation — Strict 3-Zone Contract */}
      <header className="sticky top-0 z-40 bg-white/95 border-b border-indigo-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 h-16 flex items-center justify-between gap-4 lg:gap-8">
          {/* Zone 1: Single-line Brand Wordmark */}
          <a
            href="#featured-store"
            className="font-display text-lg font-extrabold tracking-tight text-slate-900 whitespace-nowrap shrink-0"
          >
            Niloy Hasan
          </a>

          {/* Zone 2: 5 Single-Line Navigation Links */}
          <nav
            aria-label="Primary navigation"
            className="hidden md:flex items-center gap-6 text-sm font-semibold text-slate-600"
          >
            <a
              href="#featured-store"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              Store &amp; Prices
            </a>
            <a
              href="#phone-test-mode"
              className="hover:text-violet-600 transition-colors whitespace-nowrap shrink-0"
            >
              Phone Test
            </a>
            <a
              href="#antutu-checker"
              className="hover:text-blue-600 transition-colors whitespace-nowrap shrink-0"
            >
              AnTuTu Check
            </a>
            <a
              href="#file-vault"
              className="hover:text-violet-600 transition-colors whitespace-nowrap shrink-0"
            >
              File Vault
            </a>
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="text-blue-700 hover:text-violet-700 transition-colors whitespace-nowrap shrink-0"
            >
              FB Page
            </a>
          </nav>

          {/* Zone 3: Single Primary Action (+ Mobile Menu Trigger on small screens) */}
          <div className="flex items-center gap-2 shrink-0">
            <button
              type="button"
              onClick={() => setQueueOpen(true)}
              data-testid="open-queue-button"
              className="btn-primary-bp px-3.5 sm:px-4 py-2 rounded-xl text-xs sm:text-sm font-display font-bold inline-flex items-center gap-2 whitespace-nowrap shrink-0 cursor-pointer"
            >
              <Layers className="w-4 h-4 shrink-0" />
              <span>Order &amp; Queue ({queueItems.length})</span>
            </button>

            <button
              type="button"
              onClick={() => setMobileNavOpen((prev) => !prev)}
              aria-label={mobileNavOpen ? 'Close menu' : 'Open menu'}
              aria-expanded={mobileNavOpen}
              className="md:hidden p-2 rounded-xl border border-indigo-100 bg-white text-slate-700 cursor-pointer"
            >
              {mobileNavOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </button>
          </div>
        </div>

        {/* Mobile Drawer Nav */}
        <AnimatePresence>
          {mobileNavOpen && (
            <motion.nav
              initial={{ opacity: 0, height: 0 }}
              animate={{ opacity: 1, height: 'auto' }}
              exit={{ opacity: 0, height: 0 }}
              aria-label="Mobile navigation"
              className="md:hidden border-t border-indigo-100 bg-white px-4 py-3 space-y-1 overflow-hidden"
            >
              {[
                { href: '#featured-store', label: 'Featured Store & Prices' },
                { href: '#phone-test-mode', label: 'Phone Test Mode' },
                { href: '#antutu-checker', label: 'AnTuTu Score Checker' },
                { href: '#gta-ports', label: 'GTA V Ports' },
                { href: '#file-vault', label: 'Self-Hosted File Vault' },
                { href: '#graphics-mods', label: 'HyperionV Graphics Mods' },
                { href: '#support', label: 'Setup & Remote Support' },
              ].map((link) => (
                <a
                  key={link.href}
                  href={link.href}
                  onClick={() => setMobileNavOpen(false)}
                  className="block px-3 py-2.5 rounded-lg text-sm font-semibold text-slate-800 hover:bg-blue-50"
                >
                  {link.label}
                </a>
              ))}
              <a
                href={FACEBOOK_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                onClick={() => setMobileNavOpen(false)}
                className="block px-3 py-2.5 rounded-lg text-sm font-bold text-blue-700 bg-blue-50/70 hover:bg-blue-100"
              >
                Visit Niloy Hasan Facebook Page
              </a>
            </motion.nav>
          )}
        </AnimatePresence>
      </header>

      <main className="flex-1">
        {/* TOP FEATURED STORE: Immediately at the top of the home page */}
        <FeaturedProductsSection
          queuedIds={queuedIds}
          onToggleProduct={handleToggleProduct}
          onQuickOrderProduct={handleQuickOrderProduct}
        />

        {/* Interactive 3D Hero Section — Balanced 2-Column Split (Zero Text/3D Collision) */}
        <section
          id="hero-stage"
          className="hero-stage-bg relative text-white overflow-hidden"
        >
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12 sm:py-16 lg:py-20">
            <div className="grid grid-cols-1 lg:grid-cols-12 gap-10 lg:gap-8 items-center">
              {/* Left Copy & Controls */}
              <div className="lg:col-span-6 min-w-0 space-y-6">
                <div className="text-xs sm:text-sm font-semibold text-blue-200 tracking-wide">
                  Niloy Hasan · Interactive 3D Showcase · Phone Test Mode · AnTuTu v10 Lab
                </div>

                <h2 className="font-display text-3xl sm:text-5xl lg:text-[3.2rem] font-extrabold tracking-tight leading-[1.08] text-balance">
                  <span className="text-grad-hero">Niloy Hasan</span>{' '}
                  <span className="text-white">3D Game Service &amp;</span>{' '}
                  <span className="text-blue-300">Phone Benchmark Lab</span>
                </h2>

                <p className="text-sm sm:text-lg text-indigo-100/95 max-w-xl leading-relaxed">
                  Order self-hosted GTA V 35 GB (৳200), GTA V 64 GB (৳250), and HyperionV Graphics Mod Special (৳100 · Buy 1 Get 1 Free Extra RPF), test your phone live, and check verified AnTuTu v10 scores in 3D.
                </p>

                {/* Primary + Secondary CTA Row */}
                <div className="flex flex-col sm:flex-row flex-wrap items-stretch sm:items-center gap-3 pt-1">
                  <a
                    href="#featured-store"
                    className="btn-primary-bp px-5 py-3.5 rounded-xl text-sm sm:text-base font-display font-bold inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Gamepad2 className="w-4 h-4 shrink-0" />
                    Explore GTA V &amp; Mods
                  </a>
                  <a
                    href="#antutu-checker"
                    className="px-5 py-3.5 rounded-xl bg-white text-indigo-950 font-display font-bold text-sm sm:text-base hover:bg-blue-50 transition-colors inline-flex items-center justify-center gap-2 whitespace-nowrap shrink-0"
                  >
                    <Cpu className="w-4 h-4 text-blue-600 shrink-0" />
                    Check Phone AnTuTu
                  </a>
                </div>

                {/* 3D Engine Mode Switcher */}
                <div className="pt-1 flex flex-wrap items-center gap-2">
                  <span className="text-xs font-semibold text-indigo-200 mr-1">3D Mode:</span>
                  {(
                    [
                      { id: 'crystal', label: 'Crystal Core' },
                      { id: 'grid', label: 'Cyber Grid' },
                      { id: 'antutu', label: 'AnTuTu 3D Core' },
                    ] as const
                  ).map((m) => (
                    <button
                      key={m.id}
                      type="button"
                      onClick={() => setHeroMode(m.id)}
                      className={`px-3 py-1.5 rounded-lg text-xs font-semibold transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                        heroMode === m.id
                          ? 'bg-white text-indigo-950 shadow-sm'
                          : 'bg-[#12163d]/90 text-blue-100 border border-indigo-400/25 hover:bg-[#1e2359]'
                      }`}
                    >
                      {m.label}
                    </button>
                  ))}
                  <button
                    type="button"
                    onClick={() => setIsSpinning((prev) => !prev)}
                    className="px-3 py-1.5 rounded-lg text-xs font-semibold bg-[#12163d]/90 text-blue-200 border border-indigo-400/25 hover:bg-[#1e2359] inline-flex items-center gap-1.5 whitespace-nowrap shrink-0 cursor-pointer"
                  >
                    {isSpinning ? <Pause className="w-3.5 h-3.5" /> : <Play className="w-3.5 h-3.5" />}
                    <span>{isSpinning ? 'Pause Spin' : 'Resume Spin'}</span>
                  </button>
                </div>
              </div>

              {/* Right Dedicated Interactive 3D Viewport */}
              <div className="lg:col-span-6 min-w-0">
                <Hero3DStage
                  mode={heroMode}
                  isSpinning={isSpinning}
                  selectedPhone={selectedPhone}
                  onModeChange={setHeroMode}
                  onToggleSpin={() => setIsSpinning((prev) => !prev)}
                />
              </div>
            </div>
          </div>
        </section>

        {/* Full-Width 4-Column Infrastructure Highlights Strip */}
        <section
          aria-label="Service infrastructure highlights"
          className="pt-8 pb-2 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
        >
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="surface-card rounded-2xl p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-blue-600 flex items-center justify-center shrink-0">
                <HardDrive className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">Self-Hosted Nodes</div>
                <div className="text-xs text-slate-500 mt-0.5">Direct SG-01 &amp; EU-02 servers</div>
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-violet-50 text-violet-600 flex items-center justify-center shrink-0">
                <ShieldCheck className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">Verified Resumable</div>
                <div className="text-xs text-slate-500 mt-0.5">1DM / ADM SHA-256 archives</div>
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-indigo-50 text-indigo-600 flex items-center justify-center shrink-0">
                <Sparkles className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">HyperionV + Free RPF</div>
                <div className="text-xs text-slate-500 mt-0.5">Buy 1 Get 1 Free mod offer</div>
              </div>
            </div>
            <div className="surface-card rounded-2xl p-5 flex items-center gap-3.5">
              <div className="w-11 h-11 rounded-xl bg-blue-50 text-violet-700 flex items-center justify-center shrink-0">
                <Headset className="w-5 h-5" />
              </div>
              <div>
                <div className="font-display font-bold text-slate-900 text-sm">Live Remote Setup</div>
                <div className="text-xs text-slate-500 mt-0.5">Full installation assistance</div>
              </div>
            </div>
          </div>
        </section>

        {/* Interactive Phone Test Mode System */}
        <PhoneTestModeSection onAddPortToQueue={handleAddPortIfMissing} />

        {/* Phone Model AnTuTu v10 Score Check System with Interactive 3D Prism */}
        <AnTuTuCheckerSection
          selectedPhone={selectedPhone}
          onSelectPhone={handleSelectPhone}
          onAddPortToQueue={handleAddPortIfMissing}
          queuedIds={queuedIds}
        />

        {/* GTA V Ports, Self-Hosted File Vault, HyperionV Comparison & Support */}
        <GameServiceSections
          queuedIds={queuedIds}
          onTogglePort={handleTogglePort}
          onToggleVaultItem={handleToggleVaultItem}
          onOpenOrderDrawer={() => setQueueOpen(true)}
        />
      </main>

      {/* Clean Footer */}
      <footer className="border-t border-indigo-100 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 flex flex-col sm:flex-row items-center justify-between gap-4 text-xs text-slate-500">
          <div className="font-display font-bold text-slate-900">
            Niloy Hasan · 3D Game Service &amp; AnTuTu Benchmark Lab
          </div>
          <div className="flex flex-wrap items-center gap-4">
            <a
              href={FACEBOOK_PAGE_URL}
              target="_blank"
              rel="noopener noreferrer"
              className="font-semibold text-blue-700 hover:text-violet-700 transition-colors"
            >
              Official Facebook Page
            </a>
            <a href="#featured-store" className="hover:text-blue-600 transition-colors">
              Store &amp; Prices
            </a>
            <a href="#phone-test-mode" className="hover:text-violet-600 transition-colors">
              Phone Test Mode
            </a>
            <a href="#antutu-checker" className="hover:text-blue-600 transition-colors">
              AnTuTu Checker
            </a>
            <button
              type="button"
              onClick={() => setQueueOpen(true)}
              className="font-semibold text-blue-700 hover:text-violet-700 cursor-pointer"
            >
              Order Queue ({queueItems.length})
            </button>
          </div>
        </div>
      </footer>

      {/* Slide-Over Download Queue & Facebook Order Composer */}
      <QueueOrderDrawer
        isOpen={queueOpen}
        items={queueItems}
        selectedPhone={selectedPhone}
        onClose={() => setQueueOpen(false)}
        onRemoveItem={handleRemoveQueueItem}
        onClearQueue={() => {
          setQueueItems([]);
          pushToast('Cleared download queue');
        }}
      />

      {/* Toast Notifications */}
      <div
        aria-live="polite"
        className="fixed bottom-5 right-5 z-50 flex flex-col gap-2 max-w-sm pointer-events-none"
      >
        <AnimatePresence>
          {toasts.map((toast) => (
            <motion.div
              key={toast.id}
              initial={{ opacity: 0, y: 12, scale: 0.96 }}
              animate={{ opacity: 1, y: 0, scale: 1 }}
              exit={{ opacity: 0, y: 8, scale: 0.96 }}
              transition={{ duration: 0.18 }}
              className="rounded-xl bg-[#0e1538] text-white px-4 py-3 text-xs sm:text-sm font-medium shadow-lg border border-indigo-400/30"
            >
              {toast.message}
            </motion.div>
          ))}
        </AnimatePresence>
      </div>
    </div>
  );
}
