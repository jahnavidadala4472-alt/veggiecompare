import { Link } from 'react-router-dom';
import { Star, MapPin, Clock, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { calculateDistanceKm } from '../utils/distance.js';

export default function ShopCard({ shop }) {
  const { userLocation, t } = useApp();
  const distanceKm = calculateDistanceKm(userLocation.lat, userLocation.lng, shop.lat, shop.lng);

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      <img
        src={shop.image}
        alt={`${shop.name} vegetable shop in ${shop.area}`}
        className="w-full h-36 object-cover"
        loading="lazy"
      />
      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <div className="flex items-start justify-between gap-2 mb-1">
            <h3 className="text-base font-bold text-slate-900 leading-snug">{shop.name}</h3>
            <span
              className={`shrink-0 px-2 py-0.5 rounded-full text-xs font-semibold ${
                shop.isOpen
                  ? 'bg-emerald-100 text-emerald-800'
                  : 'bg-slate-200 text-slate-700'
              }`}
            >
              {shop.isOpen ? t.shop.openNow : t.shop.closedNow}
            </span>
          </div>
          <p className="text-xs text-slate-600 mb-2">
            {t.shop.ownerLabel}: {shop.owner}
          </p>
          <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-slate-600">
            <span className="inline-flex items-center gap-1">
              <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" aria-hidden="true" />
              <strong className="text-slate-800">{shop.rating}</strong> ({shop.reviewCount})
            </span>
            <span className="inline-flex items-center gap-1">
              <MapPin className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              {distanceKm} {t.compare.kmAway}
            </span>
            <span className="inline-flex items-center gap-1">
              <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
              {shop.openingHours}
            </span>
          </div>
        </div>

        <Link
          to={`/shop/${shop.id}`}
          className="inline-flex items-center justify-center gap-1.5 w-full py-2 px-3 rounded-xl bg-emerald-50 text-emerald-800 hover:bg-emerald-100 text-sm font-semibold focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
        >
          <span>{t.compare.viewShop}</span>
          <ArrowRight className="w-4 h-4" aria-hidden="true" />
        </Link>
      </div>
    </article>
  );
}
