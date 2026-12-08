import { useState } from 'react';
import { motion } from 'motion/react';
import { Check, CheckCircle2, ExternalLink, Gift, Plus, Send, Sparkles } from 'lucide-react';
import {
  FACEBOOK_PAGE_URL,
  FEATURED_STORE_PRODUCTS,
  type StoreProduct,
} from '../data/catalog';

interface FeaturedProductsSectionProps {
  queuedIds: Set<string>;
  onToggleProduct: (product: StoreProduct) => void;
  onQuickOrderProduct: (product: StoreProduct) => void;
}

export function FeaturedProductsSection({
  queuedIds,
  onToggleProduct,
  onQuickOrderProduct,
}: FeaturedProductsSectionProps) {
  const [brokenImages, setBrokenImages] = useState<Record<string, boolean>>({});

  return (
    <section
      id="featured-store"
      className="pt-8 pb-12 lg:pt-10 lg:pb-16 max-w-7xl mx-auto px-4 sm:px-6 lg:px-8"
      aria-labelledby="featured-store-heading"
    >
      {/* Section Header */}
      <div className="flex flex-col lg:flex-row lg:items-end justify-between gap-4 mb-8">
        <div className="max-w-2xl">
          <p className="text-sm font-semibold text-blue-700">
            Niloy Hasan Official Store · Self-Hosted Direct Delivery
          </p>
          <h1
            id="featured-store-heading"
            className="font-display text-3xl sm:text-4xl font-extrabold text-slate-900 tracking-tight mt-1.5 text-balance"
          >
            GTA V Ports &amp; HyperionV Graphics Mod Special
          </h1>
          <p className="text-slate-600 mt-2 text-sm sm:text-base leading-relaxed">
            Direct self-hosted high-speed archives with complete setup guidance. Pick your GTA V build or grab the HyperionV Graphics Mod Special with our Buy One Get One Free Extra RPF offer.
          </p>
        </div>

        <div className="flex flex-wrap items-center gap-3">
          <a
            href={FACEBOOK_PAGE_URL}
            target="_blank"
            rel="noopener noreferrer"
            data-testid="store-fb-page-link"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-white border border-indigo-200 text-blue-700 hover:border-blue-600 hover:bg-blue-50/70 text-xs sm:text-sm font-display font-bold transition-colors whitespace-nowrap shrink-0"
          >
            <ExternalLink className="w-4 h-4 shrink-0" />
            Niloy Hasan FB Page
          </a>
        </div>
      </div>

      {/* 3 Featured Product Cards with Unique Banners */}
      <div className="grid lg:grid-cols-3 gap-6 items-stretch">
        {FEATURED_STORE_PRODUCTS.map((product) => {
          const inQueue = queuedIds.has(product.id);
          const isSpecial = Boolean(product.bonusOffer);

          return (
            <motion.article
              key={product.id}
              data-testid={`store-card-${product.id}`}
              whileHover={{ y: -4 }}
              transition={{ duration: 0.18 }}
              className={`rounded-2xl overflow-hidden flex flex-col justify-between transition-shadow ${
                isSpecial
                  ? 'bg-gradient-to-b from-[#0d1438] via-[#171649] to-[#28145e] text-white border border-violet-400/35 shadow-xl'
                  : 'surface-card text-slate-900'
              }`}
            >
              <div>
                {/* Unique Product Banner with Measured Scrim & Crisp Overlay */}
                <div className="relative aspect-video w-full overflow-hidden bg-gradient-to-br from-[#0b1230] via-[#1c1a54] to-[#341670]">
                  {!brokenImages[product.id] ? (
                    <img
                      src={product.bannerUrl}
                      alt={product.bannerAlt}
                      referrerPolicy="no-referrer"
                      onError={() =>
                        setBrokenImages((prev) => ({ ...prev, [product.id]: true }))
                      }
                      className="w-full h-full object-cover"
                    />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-blue-100 font-display font-extrabold text-xl">
                      {product.bannerHeadline}
                    </div>
                  )}

                  {/* Measured contrast scrim for crisp banner typography */}
                  <div className="absolute inset-0 bg-gradient-to-t from-[#080d22]/90 via-[#080d22]/25 to-[#080d22]/35" />

                  {/* Top Left: Unique Size / Edition Label + Top Right: Price */}
                  <div className="absolute top-3 left-3 right-3 flex items-start justify-between gap-2">
                    <div className="px-2.5 py-1 rounded-lg bg-[#080d22]/85 border border-white/20 text-white text-xs font-display font-bold tracking-tight">
                      {product.bannerTag}
                    </div>
                    <div
                      data-testid={`store-price-${product.id}`}
                      className="px-3 py-1 rounded-lg bg-white text-indigo-950 font-mono tabular-nums text-xs sm:text-sm font-extrabold shadow-md"
                    >
                      ৳{product.priceBdt}
                    </div>
                  </div>

                  {/* Special Buy 1 Get 1 Free Banner Ribbon for HyperionV */}
                  {product.bonusOffer && (
                    <div className="absolute bottom-11 left-3 right-3 px-3 py-1.5 rounded-lg bg-gradient-to-r from-blue-600/95 to-violet-600/95 border border-white/25 text-white text-xs font-display font-bold flex items-center gap-1.5 shadow-lg">
                      <Gift className="w-3.5 h-3.5 shrink-0" />
                      <span className="truncate">{product.bannerBonusText}</span>
                    </div>
                  )}

                  {/* Bottom Banner Headline */}
                  <div className="absolute bottom-2.5 left-3.5 right-3.5 flex items-center justify-between gap-2 text-white">
                    <span className="font-display font-extrabold text-sm sm:text-base tracking-tight drop-shadow">
                      {product.bannerHeadline}
                    </span>
                    <span className="font-mono text-[11px] text-blue-200 shrink-0">
                      {product.sizeLabel}
                    </span>
                  </div>
                </div>

                {/* Card Body */}
                <div className="p-5 sm:p-6">
                  <div
                    className={`flex items-center justify-between gap-2 text-xs font-semibold ${
                      isSpecial ? 'text-blue-200' : 'text-violet-700'
                    }`}
                  >
                    <span>{product.kicker}</span>
                    <span className="font-mono tabular-nums">{product.sizeLabel}</span>
                  </div>

                  <div className="flex items-baseline justify-between gap-3 mt-1.5">
                    <h3
                      className={`font-display text-xl font-extrabold tracking-tight ${
                        isSpecial ? 'text-white' : 'text-slate-900'
                      }`}
                    >
                      {product.name}
                    </h3>
                    <div className="text-right shrink-0">
                      <span
                        className={`font-mono tabular-nums text-2xl font-extrabold ${
                          isSpecial ? 'text-blue-200' : 'text-grad-bp'
                        }`}
                      >
                        ৳{product.priceBdt}
                      </span>
                      <div
                        className={`text-[11px] font-medium ${
                          isSpecial ? 'text-indigo-200' : 'text-slate-500'
                        }`}
                      >
                        {product.priceBangla}
                      </div>
                    </div>
                  </div>

                  {/* Special BOGO Callout Box on Product Card */}
                  {product.bonusOffer && (
                    <div className="mt-3.5 rounded-xl bg-white/12 border border-blue-300/30 px-3.5 py-2.5 flex items-start gap-2.5">
                      <Sparkles className="w-4 h-4 text-blue-300 shrink-0 mt-0.5" />
                      <div className="text-xs leading-relaxed">
                        <div className="font-display font-bold text-white">
                          Buy One Get One Free · Extra RPF Included
                        </div>
                        <div className="text-indigo-200 mt-0.5">
                          {product.bonusOffer}
                        </div>
                      </div>
                    </div>
                  )}

                  <p
                    className={`text-sm mt-3 leading-relaxed ${
                      isSpecial ? 'text-indigo-100/90' : 'text-slate-600'
                    }`}
                  >
                    {product.description}
                  </p>

                  <ul className="mt-4 space-y-2 text-xs sm:text-sm">
                    {product.highlights.map((item) => (
                      <li key={item} className="flex items-start gap-2">
                        <CheckCircle2
                          className={`w-4 h-4 shrink-0 mt-0.5 ${
                            isSpecial ? 'text-blue-300' : 'text-blue-600'
                          }`}
                        />
                        <span className={isSpecial ? 'text-blue-50' : 'text-slate-700'}>
                          {item}
                        </span>
                      </li>
                    ))}
                  </ul>
                </div>
              </div>

              {/* Action Footer */}
              <div
                className={`px-5 sm:px-6 pb-5 sm:pb-6 pt-4 border-t flex items-center gap-2.5 ${
                  isSpecial ? 'border-white/15' : 'border-slate-100'
                }`}
              >
                <button
                  type="button"
                  onClick={() => onToggleProduct(product)}
                  aria-label={
                    inQueue ? `Remove ${product.name} from queue` : `Add ${product.name} to queue`
                  }
                  className={`flex-1 py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-display font-bold inline-flex items-center justify-center gap-1.5 transition-all whitespace-nowrap cursor-pointer ${
                    inQueue
                      ? isSpecial
                        ? 'bg-blue-500/30 text-white border border-blue-300/40'
                        : 'bg-violet-100 text-violet-800 border border-violet-300'
                      : isSpecial
                        ? 'bg-white text-indigo-950 hover:bg-blue-50'
                        : 'btn-primary-bp'
                  }`}
                >
                  {inQueue ? (
                    <>
                      <Check className="w-4 h-4" />
                      In Queue
                    </>
                  ) : (
                    <>
                      <Plus className="w-4 h-4" />
                      Add · ৳{product.priceBdt}
                    </>
                  )}
                </button>

                <button
                  type="button"
                  onClick={() => onQuickOrderProduct(product)}
                  aria-label={`Order ${product.name} now`}
                  className={`py-2.5 px-3.5 rounded-xl text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-1.5 transition-colors whitespace-nowrap shrink-0 cursor-pointer ${
                    isSpecial
                      ? 'bg-white/12 text-white border border-white/20 hover:bg-white/20'
                      : 'bg-[#F6F8FF] text-blue-700 border border-indigo-200 hover:border-blue-500'
                  }`}
                >
                  <Send className="w-3.5 h-3.5" />
                  Order
                </button>
              </div>
            </motion.article>
          );
        })}
      </div>
    </section>
  );
}
