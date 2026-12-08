import { useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { Check, Copy, Layers, Send, Trash2, X } from 'lucide-react';
import { FACEBOOK_PAGE_URL, type PhoneModel } from '../data/catalog';
import { calculateQueueSummary, type QueueItem } from '../utils/antutuEngine';

interface QueueOrderDrawerProps {
  isOpen: boolean;
  items: QueueItem[];
  selectedPhone: PhoneModel;
  onClose: () => void;
  onRemoveItem: (id: string) => void;
  onClearQueue: () => void;
}

export function QueueOrderDrawer({
  isOpen,
  items,
  selectedPhone,
  onClose,
  onRemoveItem,
  onClearQueue,
}: QueueOrderDrawerProps) {
  const [copied, setCopied] = useState(false);

  const summary = calculateQueueSummary(
    items,
    selectedPhone.name,
    selectedPhone.antutu.total,
  );

  const handleCopyMessage = async () => {
    try {
      await navigator.clipboard.writeText(summary.orderMessage);
    } catch {
      // Fallback copy via textarea if clipboard permission is restricted
      const area = document.createElement('textarea');
      area.value = summary.orderMessage;
      document.body.appendChild(area);
      area.select();
      document.execCommand('copy');
      document.body.removeChild(area);
    }
    setCopied(true);
    window.setTimeout(() => setCopied(false), 2200);
  };

  return (
    <AnimatePresence>
      {isOpen && (
        <div
          className="fixed inset-0 z-50 flex justify-end"
          role="dialog"
          aria-modal="true"
          aria-label="Download Queue and Facebook Order Composer"
        >
          {/* Scrim */}
          <motion.div
            initial={{ opacity: 0 }}
            animate={{ opacity: 1 }}
            exit={{ opacity: 0 }}
            onClick={onClose}
            className="fixed inset-0 bg-[#080d22]/65"
          />

          {/* Slide-over Panel */}
          <motion.div
            initial={{ x: '100%' }}
            animate={{ x: 0 }}
            exit={{ x: '100%' }}
            transition={{ duration: 0.24, ease: [0.16, 1, 0.3, 1] }}
            className="relative z-10 w-full max-w-md bg-white h-full shadow-2xl flex flex-col border-l border-indigo-100"
          >
            {/* Header */}
            <div className="px-6 py-5 border-b border-indigo-100 flex items-center justify-between">
              <div className="flex items-center gap-2.5">
                <div className="w-9 h-9 rounded-xl bg-gradient-to-br from-blue-600 to-violet-600 text-white flex items-center justify-center">
                  <Layers className="w-4 h-4" />
                </div>
                <div>
                  <h2 className="font-display font-bold text-slate-900 text-base">
                    Download Queue &amp; Order
                  </h2>
                  <p className="text-xs text-slate-500">
                    {summary.itemCount} {summary.itemCount === 1 ? 'package' : 'packages'} ·{' '}
                    <span className="font-mono tabular-nums">{summary.totalGb.toFixed(1)} GB</span>
                    {summary.totalBdt > 0 && (
                      <>
                        {' '}·{' '}
                        <span className="font-mono tabular-nums font-bold text-blue-700">
                          ৳{summary.totalBdt}
                        </span>
                      </>
                    )}
                  </p>
                </div>
              </div>
              <button
                type="button"
                onClick={onClose}
                aria-label="Close download queue drawer"
                className="p-2 rounded-xl text-slate-500 hover:bg-slate-100 hover:text-slate-900 transition-colors cursor-pointer"
              >
                <X className="w-5 h-5" />
              </button>
            </div>

            {/* Body */}
            <div className="flex-1 overflow-y-auto p-6 space-y-6">
              {/* Queued Items */}
              <div>
                <div className="flex items-center justify-between mb-3">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    Queued Self-Hosted Files
                  </span>
                  {items.length > 0 && (
                    <button
                      type="button"
                      onClick={onClearQueue}
                      className="text-xs font-semibold text-violet-700 hover:text-violet-900 cursor-pointer"
                    >
                      Clear All
                    </button>
                  )}
                </div>

                {items.length === 0 ? (
                  <div className="rounded-2xl border border-dashed border-indigo-200 bg-[#F6F8FF] p-6 text-center">
                    <p className="font-display font-bold text-slate-800 text-sm">
                      Your download queue is empty
                    </p>
                    <p className="text-xs text-slate-500 mt-1">
                      Add GTA V 35 GB (৳200), GTA V 64 GB (৳250), or HyperionV Special (৳100) to build your Facebook order request.
                    </p>
                  </div>
                ) : (
                  <ul className="space-y-2.5" data-testid="queue-items-list">
                    {items.map((item) => (
                      <li
                        key={item.id}
                        className="rounded-xl border border-indigo-100 bg-[#F6F8FF] px-4 py-3 flex items-center justify-between gap-3"
                      >
                        <div className="min-w-0">
                          <div className="font-display font-bold text-sm text-slate-900 truncate">
                            {item.name}
                          </div>
                          <div className="text-xs text-slate-500 mt-0.5 flex flex-wrap items-center gap-x-1.5">
                            <span>{item.category}</span>
                            <span aria-hidden="true">·</span>
                            <span className="font-mono tabular-nums font-semibold text-blue-700">
                              {item.sizeGb.toFixed(1)} GB
                            </span>
                            {typeof item.priceBdt === 'number' && item.priceBdt > 0 && (
                              <>
                                <span aria-hidden="true">·</span>
                                <span className="font-mono tabular-nums font-bold text-violet-700">
                                  ৳{item.priceBdt}
                                </span>
                              </>
                            )}
                          </div>
                          {item.bonusNote && (
                            <div className="text-[11px] font-semibold text-blue-700 mt-1">
                              {item.bonusNote}
                            </div>
                          )}
                        </div>
                        <button
                          type="button"
                          onClick={() => onRemoveItem(item.id)}
                          aria-label={`Remove ${item.name}`}
                          className="p-1.5 rounded-lg text-slate-400 hover:text-red-600 hover:bg-white transition-colors cursor-pointer"
                        >
                          <Trash2 className="w-4 h-4" />
                        </button>
                      </li>
                    ))}
                  </ul>
                )}
              </div>

              {/* Totals Summary */}
              {items.length > 0 && (
                <div className="rounded-xl bg-slate-900 text-white p-4 grid grid-cols-3 gap-3 text-xs">
                  <div>
                    <span className="text-indigo-200">Total Price</span>
                    <div
                      data-testid="queue-total-bdt"
                      className="font-mono tabular-nums text-lg font-bold text-white mt-0.5"
                    >
                      ৳{summary.totalBdt}
                    </div>
                  </div>
                  <div>
                    <span className="text-indigo-200">Total Size</span>
                    <div
                      data-testid="queue-total-gb"
                      className="font-mono tabular-nums text-lg font-bold text-blue-300 mt-0.5"
                    >
                      {summary.totalGb.toFixed(1)} GB
                    </div>
                  </div>
                  <div>
                    <span className="text-indigo-200">1DM Est.</span>
                    <div className="font-mono tabular-nums text-lg font-bold text-indigo-200 mt-0.5">
                      ~{summary.estimatedMinutesAt50Mbps}m
                    </div>
                  </div>
                </div>
              )}

              {/* Ready-to-Send Facebook Order Summary */}
              <div className="space-y-2.5">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-semibold uppercase tracking-wider text-slate-500">
                    FB: Niloy Hasan Order Message
                  </span>
                  <span className="text-[11px] text-blue-700 font-semibold">
                    Auto-synced with {selectedPhone.name}
                  </span>
                </div>
                <pre
                  data-testid="order-message-preview"
                  className="rounded-xl bg-[#F6F8FF] border border-indigo-200/80 p-3.5 text-xs font-mono text-slate-800 whitespace-pre-wrap leading-relaxed"
                >
                  {summary.orderMessage}
                </pre>
              </div>
            </div>

            {/* Footer Actions */}
            <div className="p-5 border-t border-indigo-100 bg-[#F6F8FF] space-y-2.5">
              <button
                type="button"
                onClick={handleCopyMessage}
                className="btn-primary-bp w-full py-3 px-4 rounded-xl text-sm font-display font-bold inline-flex items-center justify-center gap-2 cursor-pointer"
              >
                {copied ? (
                  <>
                    <Check className="w-4 h-4" />
                    Order Message Copied
                  </>
                ) : (
                  <>
                    <Copy className="w-4 h-4" />
                    Copy Order Message for Facebook
                  </>
                )}
              </button>
              <a
                href={FACEBOOK_PAGE_URL}
                target="_blank"
                rel="noopener noreferrer"
                data-testid="drawer-fb-link"
                className="w-full py-2.5 px-4 rounded-xl bg-white border border-indigo-200 text-slate-800 hover:border-blue-500 text-xs sm:text-sm font-semibold inline-flex items-center justify-center gap-2 transition-colors"
              >
                <Send className="w-4 h-4 text-blue-600" />
                Visit Niloy Hasan Facebook Page
              </a>
            </div>
          </motion.div>
        </div>
      )}
    </AnimatePresence>
  );
}
