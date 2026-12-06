import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, List, Map as MapIcon, Sparkles, ShoppingBasket, Check } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateDistanceKm } from '../utils/distance.js';
import QuantityInput from '../components/QuantityInput.jsx';
import PriceTable from '../components/PriceTable.jsx';
import MapView from '../components/MapView.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function Compare() {
  const { vegetableId } = useParams();
  const {
    vegetables,
    shops,
    userLocation,
    language,
    t,
    basket,
    addToBasket,
    openAiModalWithVegetable,
    showToast,
  } = useApp();

  const [quantity, setQuantity] = useState(1);
  const [viewMode, setViewMode] = useState('list');

  const vegetable = useMemo(
    () => vegetables.find((v) => v.id === vegetableId),
    [vegetables, vegetableId]
  );

  const rows = useMemo(() => {
    if (!vegetable) return [];
    return shops
      .map((shop) => {
        const item = shop.vegetables.find((v) => v.vegetableId === vegetable.id);
        if (!item) return null;
        return {
          shopId: shop.id,
          shopName: shop.name,
          owner: shop.owner,
          area: shop.area,
          lat: shop.lat,
          lng: shop.lng,
          rating: shop.rating,
          isOpen: shop.isOpen,
          price: item.price,
          stock: item.stock,
          minutesAgo: item.minutesAgo ?? 30,
          distanceKm: calculateDistanceKm(
            userLocation.lat,
            userLocation.lng,
            shop.lat,
            shop.lng
          ),
        };
      })
      .filter(Boolean)
      .sort((a, b) => a.price - b.price);
  }, [vegetable, shops, userLocation]);

  if (!vegetable) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState
          title={t.compare.notFoundTitle}
          subtitle={t.compare.notFoundSubtitle}
          actionLabel={t.compare.backToAll}
          onAction={() => window.history.back()}
        />
      </div>
    );
  }

  const inBasket = basket.some((b) => b.vegetableId === vegetable.id);
  const availablePrices = rows.filter((r) => r.stock !== 'Out of stock').map((r) => r.price);
  const minPrice = availablePrices.length ? Math.min(...availablePrices) : null;
  const maxPrice = availablePrices.length ? Math.max(...availablePrices) : null;
  const maxSavings =
    minPrice !== null && maxPrice !== null
      ? ((maxPrice - minPrice) * quantity).toFixed(2).replace(/\.00$/, '')
      : 0;

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-6">
      <Link
        to="/vegetables"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t.compare.backToAll}</span>
      </Link>

      {/* Vegetable Top Header Card */}
      <section className="bg-white rounded-3xl border border-slate-200 p-5 sm:p-6 shadow-sm flex flex-col md:flex-row md:items-center justify-between gap-6">
        <div className="flex items-center gap-4 sm:gap-5">
          <img
            src={vegetable.image}
            alt={`${vegetable.nameEn} (${vegetable.nameTe})`}
            className="w-24 h-24 sm:w-28 sm:h-28 rounded-2xl object-cover border border-slate-100 shrink-0"
          />
          <div>
            <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
              {language === 'te' ? vegetable.nameTe : vegetable.nameEn}
            </h1>
            <p className="text-base sm:text-lg text-slate-500 font-telugu font-medium">
              {language === 'te' ? vegetable.nameEn : vegetable.nameTe}
            </p>
            {minPrice !== null && (
              <div className="mt-2 flex flex-wrap items-center gap-2">
                <span className="inline-flex items-center px-3 py-1 rounded-full bg-emerald-100 text-emerald-800 text-sm font-bold">
                  {t.compare.cheapestSummary}: ₹{minPrice} {t.home.perKg}
                </span>
                {Number(maxSavings) > 0 && (
                  <span className="text-xs font-semibold text-slate-600">
                    {t.compare.savingsHint} ₹{maxSavings} {t.compare.vsHighest} {quantity} kg
                  </span>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Controls: Quantity + Basket + AI Button */}
        <div className="flex flex-wrap items-end gap-3">
          <QuantityInput
            id="compare-qty-input"
            value={quantity}
            onChange={setQuantity}
          />

          <button
            type="button"
            onClick={() => {
              addToBasket(vegetable.id, quantity);
              showToast(
                `${language === 'te' ? vegetable.nameTe : vegetable.nameEn} (${quantity} kg) — ${t.compare.inBasket}`,
                'success'
              );
            }}
            className={`inline-flex items-center gap-1.5 px-4 py-2.5 rounded-xl text-sm font-semibold border transition-colors cursor-pointer ${
              inBasket
                ? 'bg-emerald-50 border-emerald-300 text-emerald-800'
                : 'bg-white border-slate-300 text-slate-800 hover:border-emerald-400'
            }`}
          >
            {inBasket ? (
              <Check className="w-4 h-4 text-emerald-600" aria-hidden="true" />
            ) : (
              <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
            )}
            <span>{inBasket ? t.compare.inBasket : t.compare.addToBasket}</span>
          </button>

          <button
            type="button"
            onClick={() => openAiModalWithVegetable(vegetable.id, quantity)}
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-bold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 shadow-sm transition-colors cursor-pointer"
          >
            <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
            <span>{t.compare.aiButton}</span>
          </button>
        </div>
      </section>

      {/* View Toggle: List vs Map */}
      <div className="flex items-center justify-between gap-4">
        <div
          className="inline-flex rounded-xl bg-slate-200/70 p-1"
          role="group"
          aria-label="Comparison view mode"
        >
          <button
            type="button"
            onClick={() => setViewMode('list')}
            aria-pressed={viewMode === 'list'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'list'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <List className="w-4 h-4" aria-hidden="true" />
            <span>{t.compare.listView}</span>
          </button>
          <button
            type="button"
            onClick={() => setViewMode('map')}
            aria-pressed={viewMode === 'map'}
            className={`inline-flex items-center gap-1.5 px-4 py-2 rounded-lg text-sm font-semibold transition-colors cursor-pointer ${
              viewMode === 'map'
                ? 'bg-white text-emerald-800 shadow-xs'
                : 'text-slate-700 hover:text-slate-900'
            }`}
          >
            <MapIcon className="w-4 h-4" aria-hidden="true" />
            <span>{t.compare.mapView}</span>
          </button>
        </div>
      </div>

      {/* Price Table or Map */}
      {viewMode === 'list' ? (
        <PriceTable rows={rows} quantity={quantity} />
      ) : (
        <MapView markers={rows} height="440px" />
      )}
    </div>
  );
}
