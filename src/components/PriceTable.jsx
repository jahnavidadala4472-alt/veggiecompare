import { Link } from 'react-router-dom';
import { Star, CheckCircle2, AlertTriangle, MapPin, Clock } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { formatMinutesAgo } from '../utils/distance.js';

export default function PriceTable({ rows, quantity }) {
  const { language, t } = useApp();

  if (!rows || rows.length === 0) return null;

  const minPrice = Math.min(...rows.map((r) => r.price));
  const maxPrice = Math.max(...rows.map((r) => r.price));

  const renderBadge = (price) => {
    if (price === minPrice && minPrice !== maxPrice) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-emerald-600 text-white">
          <CheckCircle2 className="w-3.5 h-3.5" aria-hidden="true" />
          {t.compare.lowestBadge}
        </span>
      );
    }
    if (price === maxPrice && minPrice !== maxPrice) {
      return (
        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-bold bg-red-600 text-white">
          <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
          {t.compare.highestBadge}
        </span>
      );
    }
    return null;
  };

  const stockLabel = (stock) => {
    if (stock === 'Low') return t.owner.low;
    if (stock === 'Out of stock') return t.owner.outOfStock;
    return t.owner.available;
  };

  return (
    <div>
      {/* Desktop Table */}
      <div className="hidden md:block bg-white rounded-2xl border border-slate-200 shadow-sm overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="bg-slate-50 border-b border-slate-200 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <th className="py-3.5 px-4">{t.compare.shop}</th>
                <th className="py-3.5 px-4">{t.compare.owner}</th>
                <th className="py-3.5 px-4">{t.compare.pricePerKg}</th>
                <th className="py-3.5 px-4">
                  {t.compare.totalForQty} ({quantity} kg)
                </th>
                <th className="py-3.5 px-4">{t.compare.distance}</th>
                <th className="py-3.5 px-4">{t.compare.rating}</th>
                <th className="py-3.5 px-4">{t.compare.updated}</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-slate-100">
              {rows.map((row) => {
                const isLowest = row.price === minPrice && minPrice !== maxPrice;
                const isHighest = row.price === maxPrice && minPrice !== maxPrice;
                const rowBg = isLowest
                  ? 'bg-emerald-50/75 hover:bg-emerald-50'
                  : isHighest
                    ? 'bg-red-50/75 hover:bg-red-50'
                    : 'hover:bg-slate-50';
                const total = (row.price * quantity).toFixed(2).replace(/\.00$/, '');

                return (
                  <tr key={row.shopId} className={`transition-colors ${rowBg}`}>
                    <td className="py-4 px-4">
                      <div className="flex flex-col gap-1">
                        <Link
                          to={`/shop/${row.shopId}`}
                          className="font-bold text-slate-900 hover:text-emerald-700 underline-offset-2 hover:underline"
                        >
                          {row.shopName}
                        </Link>
                        <div className="flex items-center gap-2 flex-wrap">
                          <span className="text-xs text-slate-500">{row.area}</span>
                          {renderBadge(row.price)}
                        </div>
                      </div>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-700">{row.owner}</td>
                    <td className="py-4 px-4">
                      <span
                        className={`text-xl font-extrabold ${
                          isLowest
                            ? 'text-emerald-700'
                            : isHighest
                              ? 'text-red-700'
                              : 'text-slate-900'
                        }`}
                      >
                        ₹{row.price}
                      </span>
                      <span className="block text-xs text-slate-500">{stockLabel(row.stock)}</span>
                    </td>
                    <td className="py-4 px-4">
                      <span className="text-lg font-bold text-slate-900">₹{total}</span>
                    </td>
                    <td className="py-4 px-4 text-sm text-slate-700">
                      {row.distanceKm} {t.compare.kmAway}
                    </td>
                    <td className="py-4 px-4">
                      <span className="inline-flex items-center gap-1 text-sm font-semibold text-slate-800">
                        <Star
                          className="w-4 h-4 text-amber-500 fill-amber-400"
                          aria-hidden="true"
                        />
                        {row.rating}
                      </span>
                    </td>
                    <td className="py-4 px-4 text-xs font-medium text-slate-600">
                      {formatMinutesAgo(row.minutesAgo, language)}
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>
      </div>

      {/* Mobile Cards */}
      <div className="md:hidden space-y-3">
        {rows.map((row) => {
          const isLowest = row.price === minPrice && minPrice !== maxPrice;
          const isHighest = row.price === maxPrice && minPrice !== maxPrice;
          const borderStyle = isLowest
            ? 'border-emerald-400 bg-emerald-50/60'
            : isHighest
              ? 'border-red-300 bg-red-50/60'
              : 'border-slate-200 bg-white';
          const total = (row.price * quantity).toFixed(2).replace(/\.00$/, '');

          return (
            <article
              key={row.shopId}
              className={`rounded-2xl border p-4 shadow-sm space-y-3 ${borderStyle}`}
            >
              <div className="flex items-start justify-between gap-2">
                <div>
                  <Link
                    to={`/shop/${row.shopId}`}
                    className="text-base font-bold text-slate-900 hover:text-emerald-700"
                  >
                    {row.shopName}
                  </Link>
                  <p className="text-xs text-slate-600">
                    {row.owner} • {row.area}
                  </p>
                </div>
                {renderBadge(row.price)}
              </div>

              <div className="flex items-baseline justify-between bg-white/80 rounded-xl p-3 border border-slate-200/70">
                <div>
                  <span className="text-xs text-slate-500 block">{t.compare.pricePerKg}</span>
                  <span
                    className={`text-2xl font-extrabold ${
                      isLowest
                        ? 'text-emerald-700'
                        : isHighest
                          ? 'text-red-700'
                          : 'text-slate-900'
                    }`}
                  >
                    ₹{row.price}
                  </span>
                </div>
                <div className="text-right">
                  <span className="text-xs text-slate-500 block">
                    {t.compare.totalForQty} ({quantity} kg)
                  </span>
                  <span className="text-xl font-bold text-slate-900">₹{total}</span>
                </div>
              </div>

              <div className="flex flex-wrap items-center justify-between gap-2 text-xs text-slate-600">
                <span className="inline-flex items-center gap-1">
                  <MapPin className="w-3.5 h-3.5 text-emerald-600" aria-hidden="true" />
                  {row.distanceKm} {t.compare.kmAway}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Star className="w-3.5 h-3.5 text-amber-500 fill-amber-400" aria-hidden="true" />
                  {row.rating}
                </span>
                <span className="inline-flex items-center gap-1">
                  <Clock className="w-3.5 h-3.5 text-slate-400" aria-hidden="true" />
                  {formatMinutesAgo(row.minutesAgo, language)}
                </span>
                <Link
                  to={`/shop/${row.shopId}`}
                  className="font-semibold text-emerald-700 hover:underline"
                >
                  {t.compare.viewShop} →
                </Link>
              </div>
            </article>
          );
        })}
      </div>
    </div>
  );
}
