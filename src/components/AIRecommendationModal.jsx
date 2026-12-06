import { useState, useEffect, useMemo, useRef } from 'react';
import { Link } from 'react-router-dom';
import {
  X,
  Sparkles,
  Store,
  Plus,
  Trash2,
  TrendingDown,
  MapPin,
  Star,
  Split,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { recommendBasket } from '../utils/recommend.js';
import { fetchAISummary } from '../services/aiService.js';
import QuantityInput from './QuantityInput.jsx';
import SkeletonLoader from './SkeletonLoader.jsx';

const PRIORITIES = ['cheapest', 'nearest', 'best_rated', 'freshest'];

export default function AIRecommendationModal() {
  const {
    aiModalOpen,
    setAiModalOpen,
    basket,
    addToBasket,
    updateBasketQuantity,
    removeFromBasket,
    vegetables,
    shops,
    userLocation,
    selectedArea,
    language,
    t,
  } = useApp();

  const [priority, setPriority] = useState('cheapest');
  const [newVegId, setNewVegId] = useState('');
  const [aiSummary, setAiSummary] = useState('');
  const [loadingAi, setLoadingAi] = useState(false);

  const modalRef = useRef(null);
  const closeBtnRef = useRef(null);

  const recommendation = useMemo(() => {
    return recommendBasket({
      basket,
      priority,
      userLocation,
      area: selectedArea,
      shops,
    });
  }, [basket, priority, userLocation, selectedArea, shops]);

  const availableToAdd = useMemo(() => {
    const inBasketIds = new Set(basket.map((b) => b.vegetableId));
    return vegetables.filter((v) => !inBasketIds.has(v.id));
  }, [vegetables, basket]);

  useEffect(() => {
    if (availableToAdd.length > 0 && !availableToAdd.some((v) => v.id === newVegId)) {
      setNewVegId(availableToAdd[0].id);
    }
  }, [availableToAdd, newVegId]);

  // Focus management & Escape key + simple focus trap
  useEffect(() => {
    if (!aiModalOpen) return;
    const prevActive = document.activeElement;
    closeBtnRef.current?.focus();

    function handleKeyDown(e) {
      if (e.key === 'Escape') {
        setAiModalOpen(false);
        return;
      }
      if (e.key === 'Tab' && modalRef.current) {
        const focusables = modalRef.current.querySelectorAll(
          'button:not([disabled]), [href], input:not([disabled]), select:not([disabled]), textarea:not([disabled]), [tabindex]:not([tabindex="-1"])'
        );
        if (focusables.length === 0) return;
        const first = focusables[0];
        const last = focusables[focusables.length - 1];
        if (e.shiftKey && document.activeElement === first) {
          e.preventDefault();
          last.focus();
        } else if (!e.shiftKey && document.activeElement === last) {
          e.preventDefault();
          first.focus();
        }
      }
    }

    document.addEventListener('keydown', handleKeyDown);
    return () => {
      document.removeEventListener('keydown', handleKeyDown);
      if (prevActive && typeof prevActive.focus === 'function') {
        prevActive.focus();
      }
    };
  }, [aiModalOpen, setAiModalOpen]);

  // Fetch AI summary whenever modal is open and recommendation or language changes
  useEffect(() => {
    if (!aiModalOpen) return;
    if (recommendation.isEmpty || recommendation.noFullMatch) {
      setAiSummary('');
      setLoadingAi(false);
      return;
    }

    let cancelled = false;
    setLoadingAi(true);

    const vegNames = vegetables.reduce((acc, v) => {
      acc[v.id] = language === 'te' ? v.nameTe : v.nameEn;
      return acc;
    }, {});

    fetchAISummary({
      recommendation,
      language,
      vegetableNames: vegNames,
    }).then((res) => {
      if (!cancelled) {
        setAiSummary(res.summary);
        setLoadingAi(false);
      }
    });

    return () => {
      cancelled = true;
    };
  }, [aiModalOpen, recommendation, language, vegetables]);

  if (!aiModalOpen) return null;

  const getVegName = (vegId) => {
    const v = vegetables.find((item) => item.id === vegId);
    if (!v) return vegId;
    return language === 'te' ? `${v.nameTe} (${v.nameEn})` : `${v.nameEn} (${v.nameTe})`;
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center p-3 sm:p-5 bg-slate-900/60 backdrop-blur-xs animate-fade-in"
      role="presentation"
      onClick={(e) => {
        if (e.target === e.currentTarget) setAiModalOpen(false);
      }}
    >
      <div
        ref={modalRef}
        role="dialog"
        aria-modal="true"
        aria-labelledby="ai-modal-title"
        className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-full max-w-2xl max-h-[90vh] flex flex-col overflow-hidden animate-modal-in"
      >
        {/* Header */}
        <div className="flex items-center justify-between px-5 py-4 border-b border-slate-200 bg-emerald-700 text-white">
          <div className="flex items-center gap-2.5">
            <Sparkles className="w-5 h-5 text-emerald-200" aria-hidden="true" />
            <h2 id="ai-modal-title" className="text-lg font-bold">
              {t.ai.modalTitle}
            </h2>
          </div>
          <button
            ref={closeBtnRef}
            type="button"
            onClick={() => setAiModalOpen(false)}
            aria-label={t.ai.close}
            className="p-1.5 rounded-xl hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white cursor-pointer"
          >
            <X className="w-5 h-5" aria-hidden="true" />
          </button>
        </div>

        {/* Scrollable Content */}
        <div className="p-5 overflow-y-auto space-y-5">
          {/* Priority Selector */}
          <div>
            <p className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
              {t.ai.priorityLabel}
            </p>
            <div className="grid grid-cols-2 sm:grid-cols-4 gap-2" role="group" aria-label={t.ai.priorityLabel}>
              {PRIORITIES.map((p) => (
                <button
                  key={p}
                  type="button"
                  onClick={() => setPriority(p)}
                  aria-pressed={priority === p}
                  className={`px-3 py-2 rounded-xl text-xs sm:text-sm font-semibold border transition-colors cursor-pointer ${
                    priority === p
                      ? 'bg-emerald-600 text-white border-emerald-600 shadow-xs'
                      : 'bg-slate-50 text-slate-700 border-slate-200 hover:border-emerald-300'
                  }`}
                >
                  {t.ai.priorities[p]}
                </button>
              ))}
            </div>
          </div>

          {/* Basket Editor */}
          <div className="bg-slate-50 rounded-2xl border border-slate-200 p-4 space-y-3">
            <div className="flex items-center justify-between gap-2 flex-wrap">
              <h3 className="text-sm font-bold text-slate-800">{t.ai.basketEditorTitle}</h3>
              {availableToAdd.length > 0 && (
                <div className="flex items-center gap-2">
                  <label htmlFor="modal-add-veg" className="sr-only">
                    {t.ai.addItem}
                  </label>
                  <select
                    id="modal-add-veg"
                    value={newVegId}
                    onChange={(e) => setNewVegId(e.target.value)}
                    className="rounded-xl border border-slate-200 bg-white px-2.5 py-1.5 text-xs font-medium text-slate-800 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                  >
                    {availableToAdd.map((v) => (
                      <option key={v.id} value={v.id}>
                        {language === 'te' ? `${v.nameTe} (${v.nameEn})` : `${v.nameEn} (${v.nameTe})`}
                      </option>
                    ))}
                  </select>
                  <button
                    type="button"
                    onClick={() => newVegId && addToBasket(newVegId, 1)}
                    className="inline-flex items-center gap-1 px-2.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <Plus className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.ai.addItem}
                  </button>
                </div>
              )}
            </div>

            {basket.length === 0 ? (
              <p className="text-sm text-slate-600 py-2">{t.ai.emptyBasket}</p>
            ) : (
              <ul className="divide-y divide-slate-200/70">
                {basket.map((item) => (
                  <li
                    key={item.vegetableId}
                    className="py-2 flex items-center justify-between gap-2 flex-wrap"
                  >
                    <span className="text-sm font-semibold text-slate-800">
                      {getVegName(item.vegetableId)}
                    </span>
                    <div className="flex items-center gap-2">
                      <QuantityInput
                        id={`basket-qty-${item.vegetableId}`}
                        label={null}
                        compact
                        value={item.quantity}
                        onChange={(qty) => updateBasketQuantity(item.vegetableId, qty)}
                      />
                      <span className="text-xs text-slate-500">kg</span>
                      <button
                        type="button"
                        onClick={() => removeFromBasket(item.vegetableId)}
                        aria-label={`Remove ${item.vegetableId}`}
                        className="p-1.5 rounded-lg text-red-600 hover:bg-red-50 focus:outline-none focus:ring-2 focus:ring-red-500 cursor-pointer"
                      >
                        <Trash2 className="w-4 h-4" aria-hidden="true" />
                      </button>
                    </div>
                  </li>
                ))}
              </ul>
            )}
          </div>

          {/* Recommendation Results */}
          {!recommendation.isEmpty && !recommendation.noFullMatch && (
            <>
              {/* Best Option Summary Card */}
              <div className="rounded-2xl border-2 border-emerald-500 bg-emerald-50/70 p-4 space-y-3">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-emerald-600 text-white text-xs font-bold">
                    {recommendation.recommendedType === 'split' ? (
                      <Split className="w-3.5 h-3.5" aria-hidden="true" />
                    ) : (
                      <Store className="w-3.5 h-3.5" aria-hidden="true" />
                    )}
                    {recommendation.recommendedType === 'split'
                      ? t.ai.splitBadge
                      : t.ai.singleBadge}
                  </span>

                  <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-full bg-white text-emerald-800 border border-emerald-200 text-xs font-bold">
                    <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
                    {t.ai.estimatedSavings}: ₹{recommendation.savings}
                  </span>
                </div>

                <div className="flex items-baseline justify-between gap-4 flex-wrap">
                  <div>
                    <p className="text-xs font-semibold text-emerald-800 uppercase tracking-wide">
                      {t.ai.recommendedChoice}
                    </p>
                    <h3 className="text-xl font-extrabold text-slate-900">
                      {recommendation.recommendedShops.map((s) => s.shopName).join(' + ')}
                    </h3>
                  </div>
                  <div className="text-right">
                    <p className="text-xs font-semibold text-slate-600">{t.ai.totalCost}</p>
                    <p className="text-3xl font-extrabold text-emerald-700">
                      ₹{recommendation.totalCost}
                    </p>
                    {recommendation.recommendedType === 'split' && (
                      <p className="text-[11px] text-slate-600">{t.ai.travelIncluded}</p>
                    )}
                  </div>
                </div>

                <p className="text-xs text-slate-600">
                  {t.ai.estimatedSavings}: <strong>₹{recommendation.savings}</strong>{' '}
                  {t.ai.vsMostExpensive} (₹{recommendation.mostExpensiveCost})
                </p>

                {recommendation.recommendedType === 'split' && (
                  <div className="bg-white/90 rounded-xl p-3 border border-emerald-200 space-y-2">
                    <p className="text-xs font-bold text-slate-700 uppercase">
                      {t.ai.shopSplitBreakdown}
                    </p>
                    {recommendation.recommendedShops.map((shop) => (
                      <div key={shop.shopId} className="text-xs text-slate-700 flex justify-between gap-2">
                        <span>
                          <strong>{shop.shopName}</strong>:{' '}
                          {shop.items
                            .map((i) => `${getVegName(i.vegetableId)} (${i.quantity} kg)`)
                            .join(', ')}
                        </span>
                        <span className="font-bold shrink-0">₹{shop.subtotal}</span>
                      </div>
                    ))}
                  </div>
                )}
              </div>

              {/* IBM watsonx.ai Summary */}
              <div className="rounded-2xl border border-slate-200 bg-white p-4 shadow-xs space-y-2">
                <div className="flex items-center gap-2 text-emerald-700">
                  <Sparkles className="w-4 h-4" aria-hidden="true" />
                  <h3 className="text-sm font-bold">{t.ai.aiSummaryTitle}</h3>
                </div>
                {loadingAi ? (
                  <div className="space-y-2 py-1">
                    <p className="text-xs text-slate-500">{t.ai.loadingSummary}</p>
                    <SkeletonLoader variant="lines" count={2} />
                  </div>
                ) : (
                  <p className="text-sm text-slate-800 leading-relaxed">{aiSummary}</p>
                )}
              </div>

              {/* Alternative Shops */}
              {recommendation.alternatives.length > 0 && (
                <div>
                  <h3 className="text-xs font-bold uppercase tracking-wider text-slate-600 mb-2">
                    {t.ai.alternativesTitle}
                  </h3>
                  <div className="space-y-2">
                    {recommendation.alternatives.map((alt) => (
                      <div
                        key={alt.shopId}
                        className="flex items-center justify-between gap-3 p-3 rounded-xl border border-slate-200 bg-slate-50/60"
                      >
                        <div>
                          <Link
                            to={`/shop/${alt.shopId}`}
                            onClick={() => setAiModalOpen(false)}
                            className="text-sm font-bold text-slate-900 hover:text-emerald-700"
                          >
                            {alt.shopName}
                          </Link>
                          <div className="flex items-center gap-3 text-xs text-slate-600 mt-0.5">
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="w-3 h-3 text-emerald-600" aria-hidden="true" />
                              {alt.distanceKm} {t.compare.kmAway}
                            </span>
                            <span className="inline-flex items-center gap-1">
                              <Star className="w-3 h-3 text-amber-500 fill-amber-400" aria-hidden="true" />
                              {alt.rating}
                            </span>
                          </div>
                        </div>
                        <span className="text-base font-extrabold text-slate-900">
                          ₹{alt.totalCost}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </>
          )}
        </div>

        {/* Footer */}
        <div className="px-5 py-3 border-t border-slate-200 bg-slate-50 flex justify-end">
          <button
            type="button"
            onClick={() => setAiModalOpen(false)}
            className="px-5 py-2 rounded-xl bg-slate-800 text-white text-sm font-semibold hover:bg-slate-900 focus:outline-none focus:ring-2 focus:ring-slate-600 cursor-pointer"
          >
            {t.ai.close}
          </button>
        </div>
      </div>
    </div>
  );
}
