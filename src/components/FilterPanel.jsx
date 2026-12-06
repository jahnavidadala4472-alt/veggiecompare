import { SlidersHorizontal, RotateCcw } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { CATEGORIES } from '../data/vegetables.js';

export default function FilterPanel({ filters, onChange, onReset }) {
  const { language, t } = useApp();

  return (
    <section
      aria-label={t.vegetables.filters}
      className="bg-white rounded-2xl border border-slate-200 p-4 sm:p-5 shadow-xs space-y-4"
    >
      <div className="flex items-center justify-between gap-2">
        <div className="flex items-center gap-2">
          <SlidersHorizontal className="w-4 h-4 text-emerald-600" aria-hidden="true" />
          <h2 className="text-sm font-bold uppercase tracking-wider text-slate-800">
            {t.vegetables.filters}
          </h2>
        </div>
        <button
          type="button"
          onClick={onReset}
          className="inline-flex items-center gap-1 text-xs font-semibold text-emerald-700 hover:text-emerald-800 cursor-pointer"
        >
          <RotateCcw className="w-3.5 h-3.5" aria-hidden="true" />
          {t.vegetables.clearFilters}
        </button>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-5 gap-4">
        {/* Category */}
        <div>
          <label
            htmlFor="filter-category"
            className="block text-xs font-semibold text-slate-600 mb-1"
          >
            {t.vegetables.category}
          </label>
          <select
            id="filter-category"
            value={filters.category}
            onChange={(e) => onChange({ ...filters, category: e.target.value })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="all">{t.vegetables.allCategories}</option>
            {CATEGORIES.map((cat) => (
              <option key={cat.id} value={cat.id}>
                {language === 'te' ? cat.nameTe : cat.nameEn}
              </option>
            ))}
          </select>
        </div>

        {/* Max Price */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
            <label htmlFor="filter-max-price">{t.vegetables.maxPrice}</label>
            <span className="text-emerald-700 font-bold">₹{filters.maxPrice}</span>
          </div>
          <input
            id="filter-max-price"
            type="range"
            min={20}
            max={100}
            step={2}
            value={filters.maxPrice}
            onChange={(e) => onChange({ ...filters, maxPrice: Number(e.target.value) })}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Max Distance */}
        <div>
          <div className="flex items-center justify-between text-xs font-semibold text-slate-600 mb-1">
            <label htmlFor="filter-max-distance">{t.vegetables.maxDistance}</label>
            <span className="text-emerald-700 font-bold">
              {filters.maxDistance} {t.compare.kmAway}
            </span>
          </div>
          <input
            id="filter-max-distance"
            type="range"
            min={0.5}
            max={10}
            step={0.5}
            value={filters.maxDistance}
            onChange={(e) => onChange({ ...filters, maxDistance: Number(e.target.value) })}
            className="w-full accent-emerald-600 cursor-pointer"
          />
        </div>

        {/* Min Rating */}
        <div>
          <label
            htmlFor="filter-min-rating"
            className="block text-xs font-semibold text-slate-600 mb-1"
          >
            {t.vegetables.minRating}
          </label>
          <select
            id="filter-min-rating"
            value={filters.minRating}
            onChange={(e) => onChange({ ...filters, minRating: Number(e.target.value) })}
            className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value={0}>{t.vegetables.anyRating}</option>
            <option value={4}>4.0+ ★</option>
            <option value={4.5}>4.5+ ★</option>
            <option value={4.7}>4.7+ ★</option>
          </select>
        </div>

        {/* Sort + Open Now */}
        <div className="flex flex-col justify-between gap-2">
          <div>
            <label
              htmlFor="filter-sort"
              className="block text-xs font-semibold text-slate-600 mb-1"
            >
              {t.vegetables.sortBy}
            </label>
            <select
              id="filter-sort"
              value={filters.sortBy}
              onChange={(e) => onChange({ ...filters, sortBy: e.target.value })}
              className="w-full rounded-xl border border-slate-200 px-3 py-2 text-sm text-slate-800 bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
            >
              <option value="price_asc">{t.vegetables.sortPriceAsc}</option>
              <option value="nearest">{t.vegetables.sortNearest}</option>
              <option value="rating">{t.vegetables.sortRating}</option>
            </select>
          </div>
        </div>
      </div>

      <div className="pt-1 flex items-center">
        <label className="inline-flex items-center gap-2.5 text-sm font-medium text-slate-700 cursor-pointer select-none">
          <input
            type="checkbox"
            checked={filters.openNowOnly}
            onChange={(e) => onChange({ ...filters, openNowOnly: e.target.checked })}
            className="w-4 h-4 rounded accent-emerald-600"
          />
          <span>{t.vegetables.openNowOnly}</span>
        </label>
      </div>
    </section>
  );
}
