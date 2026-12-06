import { useState, useMemo } from 'react';
import { useParams, Link } from 'react-router-dom';
import {
  ArrowLeft,
  Phone,
  MessageCircle,
  MapPin,
  Clock,
  Star,
  ExternalLink,
} from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { PRICE_HISTORY, DAY_LABELS } from '../data/priceHistory.js';
import PriceChart from '../components/PriceChart.jsx';
import EmptyState from '../components/EmptyState.jsx';

export default function ShopDetails() {
  const { shopId } = useParams();
  const { shops, vegetables, language, t, addShopReview, showToast } = useApp();

  const shop = useMemo(() => shops.find((s) => s.id === shopId), [shops, shopId]);

  const [selectedVegId, setSelectedVegId] = useState(
    () => shop?.vegetables?.[0]?.vegetableId || 'tomato'
  );
  const [reviewForm, setReviewForm] = useState({ author: '', rating: 5, comment: '' });
  const [reviewError, setReviewError] = useState('');

  if (!shop) {
    return (
      <div className="max-w-4xl mx-auto px-4 py-12">
        <EmptyState title={t.shop.notFound} />
      </div>
    );
  }

  const vegLookup = new Map(vegetables.map((v) => [v.id, v]));
  const activeVegId = shop.vegetables.some((v) => v.vegetableId === selectedVegId)
    ? selectedVegId
    : shop.vegetables[0]?.vegetableId;

  const activeVeg = vegLookup.get(activeVegId);
  const activeVegItem = shop.vegetables.find((v) => v.vegetableId === activeVegId);

  // Use PRICE_HISTORY if available; otherwise synthesize 7-day curve around current price
  const chartHistory =
    PRICE_HISTORY[shop.id]?.[activeVegId] ||
    DAY_LABELS.map((day, idx) => ({
      day,
      price:
        idx === DAY_LABELS.length - 1
          ? activeVegItem?.price || 30
          : Math.max(10, (activeVegItem?.price || 30) + ((idx % 3) - 1)),
    }));

  const cleanPhone = shop.phone.replace(/\s+/g, '');
  const waDigits = cleanPhone.replace(/\D/g, '');
  const mapsUrl = `https://www.google.com/maps/search/?api=1&query=${shop.lat},${shop.lng}`;

  const handleReviewSubmit = (e) => {
    e.preventDefault();
    if (!reviewForm.author.trim() || !reviewForm.comment.trim()) {
      setReviewError(t.shop.reviewError);
      return;
    }
    setReviewError('');
    addShopReview(shop.id, {
      id: `rev-${Date.now()}`,
      author: reviewForm.author.trim(),
      rating: Number(reviewForm.rating),
      date: 'Just now',
      comment: reviewForm.comment.trim(),
    });
    setReviewForm({ author: '', rating: 5, comment: '' });
    showToast(t.shop.reviewSuccess, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6 sm:py-8 space-y-8">
      <Link
        to="/vegetables"
        className="inline-flex items-center gap-1.5 text-sm font-semibold text-emerald-700 hover:text-emerald-800"
      >
        <ArrowLeft className="w-4 h-4" aria-hidden="true" />
        <span>{t.shop.backHome}</span>
      </Link>

      {/* Shop Header */}
      <section className="bg-white rounded-3xl border border-slate-200 shadow-sm overflow-hidden grid grid-cols-1 md:grid-cols-3">
        <img
          src={shop.image}
          alt={`${shop.name} storefront`}
          className="w-full h-56 md:h-full object-cover"
        />
        <div className="p-5 sm:p-7 md:col-span-2 flex flex-col justify-between gap-5">
          <div className="space-y-3">
            <div className="flex items-start justify-between gap-2 flex-wrap">
              <div>
                <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
                  {shop.name}
                </h1>
                <p className="text-sm text-slate-600 mt-0.5">
                  {t.shop.ownerLabel}: <strong className="text-slate-800">{shop.owner}</strong>
                </p>
              </div>
              <span
                className={`px-3 py-1 rounded-full text-xs font-bold ${
                  shop.isOpen
                    ? 'bg-emerald-100 text-emerald-800'
                    : 'bg-slate-200 text-slate-700'
                }`}
              >
                {shop.isOpen ? t.shop.openNow : t.shop.closedNow}
              </span>
            </div>

            <div className="flex flex-wrap gap-4 text-sm text-slate-700">
              <span className="inline-flex items-center gap-1.5">
                <Star className="w-4 h-4 text-amber-500 fill-amber-400" aria-hidden="true" />
                <strong>{shop.rating}</strong> ({shop.reviewCount})
              </span>
              <span className="inline-flex items-center gap-1.5">
                <Clock className="w-4 h-4 text-emerald-600" aria-hidden="true" />
                {t.shop.hoursLabel}: {shop.openingHours}
              </span>
            </div>

            <p className="text-sm text-slate-600 flex items-start gap-1.5">
              <MapPin className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" aria-hidden="true" />
              <span>{shop.address}</span>
            </p>
          </div>

          <div className="flex flex-wrap gap-3">
            <a
              href={`tel:${cleanPhone}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <Phone className="w-4 h-4" aria-hidden="true" />
              <span>{t.shop.callBtn}</span>
            </a>
            <a
              href={`https://wa.me/${waDigits}`}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-green-600 text-white text-sm font-semibold hover:bg-green-700 focus:outline-none focus:ring-2 focus:ring-green-500"
            >
              <MessageCircle className="w-4 h-4" aria-hidden="true" />
              <span>{t.shop.whatsappBtn}</span>
            </a>
            <a
              href={mapsUrl}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-slate-100 text-slate-800 text-sm font-semibold hover:bg-slate-200 focus:outline-none focus:ring-2 focus:ring-slate-400"
            >
              <ExternalLink className="w-4 h-4" aria-hidden="true" />
              <span>{t.shop.mapsBtn}</span>
            </a>
          </div>
        </div>
      </section>

      {/* Today's Price List + 7-Day Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-6">
        <section className="lg:col-span-3 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm">
          <h2 className="text-lg font-bold text-slate-900 mb-4">{t.shop.priceListTitle}</h2>
          <div className="divide-y divide-slate-100">
            {shop.vegetables.map((item) => {
              const veg = vegLookup.get(item.vegetableId);
              const nameEn = veg?.nameEn || item.vegetableId;
              const nameTe = veg?.nameTe || '';
              const isSelected = activeVegId === item.vegetableId;

              return (
                <div
                  key={item.vegetableId}
                  className={`py-3 px-2 rounded-xl flex items-center justify-between gap-3 transition-colors ${
                    isSelected ? 'bg-emerald-50/70' : 'hover:bg-slate-50'
                  }`}
                >
                  <button
                    type="button"
                    onClick={() => setSelectedVegId(item.vegetableId)}
                    className="flex items-center gap-3 text-left min-w-0 flex-1 cursor-pointer"
                  >
                    {veg?.image && (
                      <img
                        src={veg.image}
                        alt={`${nameEn} (${nameTe})`}
                        className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-100"
                      />
                    )}
                    <div className="min-w-0">
                      <p className="font-bold text-slate-900 text-sm truncate">
                        {language === 'te' && nameTe ? nameTe : nameEn}
                      </p>
                      <p className="text-xs text-slate-500 font-telugu truncate">
                        {language === 'te' ? nameEn : nameTe}
                      </p>
                    </div>
                  </button>

                  <div className="flex items-center gap-3 shrink-0">
                    <span className="text-lg font-extrabold text-emerald-700">
                      ₹{item.price}
                      <span className="text-xs font-medium text-slate-500">/kg</span>
                    </span>
                    <Link
                      to={`/compare/${item.vegetableId}`}
                      className="px-2.5 py-1 rounded-lg bg-emerald-100 text-emerald-800 text-xs font-semibold hover:bg-emerald-200"
                    >
                      {t.shop.compareItem}
                    </Link>
                  </div>
                </div>
              );
            })}
          </div>
        </section>

        {/* 7-Day Price Trend Chart */}
        <section className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <div>
            <h2 className="text-lg font-bold text-slate-900">{t.shop.chartTitle}</h2>
            <div className="mt-2">
              <label htmlFor="shop-chart-veg" className="block text-xs font-semibold text-slate-600 mb-1">
                {t.shop.selectVegForChart}
              </label>
              <select
                id="shop-chart-veg"
                value={activeVegId}
                onChange={(e) => setSelectedVegId(e.target.value)}
                className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
              >
                {shop.vegetables.map((item) => {
                  const veg = vegLookup.get(item.vegetableId);
                  return (
                    <option key={item.vegetableId} value={item.vegetableId}>
                      {veg
                        ? language === 'te'
                          ? `${veg.nameTe} (${veg.nameEn})`
                          : `${veg.nameEn} (${veg.nameTe})`
                        : item.vegetableId}
                    </option>
                  );
                })}
              </select>
            </div>
          </div>

          <PriceChart
            history={chartHistory}
            vegetableName={
              activeVeg
                ? language === 'te'
                  ? activeVeg.nameTe
                  : activeVeg.nameEn
                : activeVegId
            }
          />
        </section>
      </div>

      {/* Reviews Section */}
      <section className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
          <h2 className="text-lg font-bold text-slate-900">{t.shop.reviewsTitle}</h2>
          {(shop.reviews || []).length === 0 ? (
            <p className="text-sm text-slate-500">No reviews yet.</p>
          ) : (
            <div className="space-y-3">
              {shop.reviews.map((rev) => (
                <article
                  key={rev.id}
                  className="p-4 rounded-xl bg-slate-50 border border-slate-100 space-y-1"
                >
                  <div className="flex items-center justify-between text-sm">
                    <strong className="text-slate-900">{rev.author}</strong>
                    <span className="text-xs text-slate-500">{rev.date}</span>
                  </div>
                  <div className="flex items-center gap-0.5 text-amber-500 text-xs font-bold">
                    {'★'.repeat(rev.rating)}
                    {'☆'.repeat(5 - rev.rating)}
                  </div>
                  <p className="text-sm text-slate-700 pt-1">{rev.comment}</p>
                </article>
              ))}
            </div>
          )}
        </div>

        <form
          onSubmit={handleReviewSubmit}
          className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-3 h-fit"
        >
          <h3 className="text-base font-bold text-slate-900">{t.shop.addReviewTitle}</h3>
          {reviewError && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 p-2 rounded-lg">
              {reviewError}
            </p>
          )}
          <div>
            <label htmlFor="rev-author" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.shop.yourName}
            </label>
            <input
              id="rev-author"
              type="text"
              value={reviewForm.author}
              onChange={(e) => setReviewForm({ ...reviewForm, author: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="rev-rating" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.shop.yourRating}
            </label>
            <select
              id="rev-rating"
              value={reviewForm.rating}
              onChange={(e) => setReviewForm({ ...reviewForm, rating: Number(e.target.value) })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              {[5, 4, 3, 2, 1].map((r) => (
                <option key={r} value={r}>
                  {r} ★
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="rev-comment" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.shop.yourComment}
            </label>
            <textarea
              id="rev-comment"
              rows={3}
              value={reviewForm.comment}
              onChange={(e) => setReviewForm({ ...reviewForm, comment: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <button
            type="submit"
            className="w-full py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
          >
            {t.shop.submitReview}
          </button>
        </form>
      </section>
    </div>
  );
}
