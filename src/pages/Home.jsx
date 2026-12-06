import { useMemo } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, ArrowRight, TrendingDown } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { AREAS, CATEGORIES } from '../data/vegetables.js';
import { calculateDistanceKm } from '../utils/distance.js';
import SearchBar from '../components/SearchBar.jsx';
import VegetableCard from '../components/VegetableCard.jsx';
import ShopCard from '../components/ShopCard.jsx';
import AreaSelector from '../components/AreaSelector.jsx';

export default function Home() {
  const { vegetables, shops, selectedArea, userLocation, language, t, setAiModalOpen } = useApp();

  const areaInfo = AREAS.find((a) => a.id === selectedArea) || AREAS[0];
  const areaDisplayName = language === 'te' ? areaInfo.nameTe : areaInfo.nameEn;

  const vegStats = useMemo(() => {
    return vegetables.map((veg) => {
      const matchingOffers = [];
      for (const shop of shops) {
        const item = shop.vegetables.find(
          (v) => v.vegetableId === veg.id && v.stock !== 'Out of stock'
        );
        if (item) {
          matchingOffers.push({
            price: item.price,
            distanceKm: calculateDistanceKm(
              userLocation.lat,
              userLocation.lng,
              shop.lat,
              shop.lng
            ),
          });
        }
      }
      const lowestPrice = matchingOffers.length
        ? Math.min(...matchingOffers.map((o) => o.price))
        : null;
      const nearestDistanceKm = matchingOffers.length
        ? Math.min(...matchingOffers.map((o) => o.distanceKm))
        : null;

      return {
        vegetable: veg,
        lowestPrice,
        shopCount: matchingOffers.length,
        nearestDistanceKm,
      };
    });
  }, [vegetables, shops, userLocation]);

  const lowestToday = useMemo(() => {
    return [...vegStats]
      .filter((item) => item.lowestPrice !== null)
      .sort((a, b) => a.lowestPrice - b.lowestPrice)
      .slice(0, 6);
  }, [vegStats]);

  const areaShops = useMemo(() => {
    return shops.filter((s) => s.area === selectedArea);
  }, [shops, selectedArea]);

  return (
    <div className="space-y-12 pb-8">
      {/* Hero Section */}
      <section className="bg-gradient-to-br from-emerald-700 via-emerald-600 to-teal-700 text-white py-10 sm:py-16 px-4">
        <div className="max-w-5xl mx-auto text-center space-y-5">
          <span className="inline-flex items-center gap-1.5 px-3.5 py-1 rounded-full bg-white/15 backdrop-blur text-emerald-50 text-xs font-semibold">
            <TrendingDown className="w-3.5 h-3.5" aria-hidden="true" />
            {t.hero.badge}
          </span>

          <h1 className="text-3xl sm:text-5xl font-extrabold tracking-tight leading-tight">
            {t.hero.title}
          </h1>

          <p className="text-sm sm:text-lg text-emerald-50/90 max-w-2xl mx-auto leading-relaxed">
            {t.hero.subtitle}
          </p>

          <div className="max-w-xl mx-auto pt-1">
            <SearchBar />
          </div>

          {/* Mobile Area Selector + Quick Actions */}
          <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
            <div className="sm:hidden">
              <AreaSelector id="hero-area-select" />
            </div>
            <Link
              to="/vegetables"
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-white text-emerald-800 font-bold text-sm shadow-sm hover:bg-emerald-50 focus:outline-none focus:ring-2 focus:ring-white transition-colors"
            >
              <span>{t.hero.browseAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-900/50 border border-emerald-300/40 text-white font-bold text-sm hover:bg-emerald-900/70 focus:outline-none focus:ring-2 focus:ring-white transition-colors cursor-pointer"
            >
              <Sparkles className="w-4 h-4 text-amber-300" aria-hidden="true" />
              <span>{t.hero.aiBtn}</span>
            </button>
          </div>
        </div>
      </section>

      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
        {/* Category Tiles */}
        <section aria-labelledby="categories-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="categories-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {t.home.categoriesTitle}
            </h2>
          </div>

          <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-5 gap-3 sm:gap-4">
            {CATEGORIES.map((cat) => (
              <Link
                key={cat.id}
                to={`/vegetables?category=${encodeURIComponent(cat.id)}`}
                className={`rounded-2xl border p-4 flex flex-col items-center text-center gap-2 shadow-xs hover:shadow-md transition-all hover:-translate-y-0.5 ${cat.color}`}
              >
                <span className="text-3xl" role="img" aria-hidden="true">
                  {cat.icon}
                </span>
                <span className="text-sm font-bold leading-snug">
                  {language === 'te' ? cat.nameTe : cat.nameEn}
                </span>
                <span className="text-xs opacity-75 font-telugu">
                  {language === 'te' ? cat.nameEn : cat.nameTe}
                </span>
              </Link>
            ))}
          </div>
        </section>

        {/* Today's Lowest Prices Horizontal Row */}
        <section aria-labelledby="lowest-today-heading">
          <div className="flex items-center justify-between mb-4">
            <h2 id="lowest-today-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900">
              {t.home.lowestTodayTitle}
            </h2>
            <Link
              to="/vegetables"
              className="inline-flex items-center gap-1 text-sm font-bold text-emerald-700 hover:text-emerald-800"
            >
              <span>{t.home.viewAll}</span>
              <ArrowRight className="w-4 h-4" aria-hidden="true" />
            </Link>
          </div>

          <div className="flex gap-4 overflow-x-auto pb-3 snap-x snap-mandatory">
            {lowestToday.map((item) => (
              <div
                key={item.vegetable.id}
                className="min-w-[230px] sm:min-w-[250px] flex-1 snap-start"
              >
                <VegetableCard
                  vegetable={item.vegetable}
                  lowestPrice={item.lowestPrice}
                  shopCount={item.shopCount}
                  nearestDistanceKm={item.nearestDistanceKm}
                />
              </div>
            ))}
          </div>
        </section>

        {/* Featured Shops in Selected Area */}
        <section aria-labelledby="area-shops-heading">
          <h2 id="area-shops-heading" className="text-xl sm:text-2xl font-extrabold text-slate-900 mb-4">
            {t.home.shopsNearYou} <span className="text-emerald-700">{areaDisplayName}</span>
          </h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-5">
            {areaShops.map((shop) => (
              <ShopCard key={shop.id} shop={shop} />
            ))}
          </div>
        </section>
      </div>
    </div>
  );
}
