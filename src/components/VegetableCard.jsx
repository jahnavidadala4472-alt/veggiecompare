import { Link } from 'react-router-dom';
import { Store, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function VegetableCard({ vegetable, lowestPrice, shopCount, nearestDistanceKm }) {
  const { language, t } = useApp();

  const primaryName = language === 'te' ? vegetable.nameTe : vegetable.nameEn;
  const secondaryName = language === 'te' ? vegetable.nameEn : vegetable.nameTe;

  return (
    <article className="bg-white rounded-2xl border border-slate-200/80 shadow-sm hover:shadow-md transition-shadow overflow-hidden flex flex-col">
      <Link
        to={`/compare/${vegetable.id}`}
        className="block relative overflow-hidden bg-slate-50 focus:outline-none focus:ring-2 focus:ring-emerald-500"
      >
        <img
          src={vegetable.image}
          alt={`${vegetable.nameEn} - ${vegetable.nameTe}`}
          className="w-full h-36 object-cover hover:scale-105 transition-transform duration-300"
          loading="lazy"
        />
        {typeof nearestDistanceKm === 'number' && (
          <span className="absolute top-2.5 right-2.5 px-2 py-0.5 rounded-full bg-white/90 backdrop-blur text-slate-700 text-xs font-semibold shadow-xs">
            {nearestDistanceKm} {t.compare.kmAway}
          </span>
        )}
      </Link>

      <div className="p-4 flex-1 flex flex-col justify-between gap-3">
        <div>
          <h3 className="text-base font-bold text-slate-900 leading-snug">{primaryName}</h3>
          <p className="text-sm text-slate-500 font-telugu">{secondaryName}</p>
        </div>

        <div className="flex items-end justify-between gap-2 pt-2 border-t border-slate-100">
          <div>
            <span className="block text-[11px] font-semibold uppercase tracking-wider text-slate-500">
              {t.home.fromPrice}
            </span>
            <p className="text-2xl font-extrabold text-emerald-700 leading-none mt-0.5">
              {lowestPrice !== null && lowestPrice !== undefined ? `₹${lowestPrice}` : '—'}
              <span className="text-xs font-semibold text-slate-500 ml-1">
                {t.home.perKg}
              </span>
            </p>
          </div>

          <div className="text-right">
            <span className="inline-flex items-center gap-1 text-xs font-medium text-slate-600 mb-1.5">
              <Store className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
              {shopCount} {t.home.shopsCount}
            </span>
            <div>
              <Link
                to={`/compare/${vegetable.id}`}
                className="inline-flex items-center gap-1 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors"
              >
                <span>{t.home.compareBtn}</span>
                <ArrowRight className="w-3.5 h-3.5" aria-hidden="true" />
              </Link>
            </div>
          </div>
        </div>
      </div>
    </article>
  );
}
