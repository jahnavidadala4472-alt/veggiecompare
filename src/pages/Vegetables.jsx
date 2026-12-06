import { useState, useMemo, useEffect } from 'react';
import { useSearchParams } from 'react-router-dom';
import { useApp } from '../context/AppContext.jsx';
import { calculateDistanceKm } from '../utils/distance.js';
import FilterPanel from '../components/FilterPanel.jsx';
import VegetableCard from '../components/VegetableCard.jsx';
import EmptyState from '../components/EmptyState.jsx';

const DEFAULT_FILTERS = {
  category: 'all',
  maxPrice: 100,
  maxDistance: 10,
  minRating: 0,
  openNowOnly: false,
  sortBy: 'price_asc',
};

export default function Vegetables() {
  const { vegetables, shops, userLocation, t } = useApp();
  const [searchParams, setSearchParams] = useSearchParams();

  const initialCategory = searchParams.get('category') || 'all';
  const [filters, setFilters] = useState({
    ...DEFAULT_FILTERS,
    category: initialCategory,
  });

  useEffect(() => {
    const paramCat = searchParams.get('category');
    if (paramCat) {
      setFilters((prev) => ({ ...prev, category: paramCat }));
    }
  }, [searchParams]);

  const handleReset = () => {
    setFilters(DEFAULT_FILTERS);
    setSearchParams({});
  };

  const filteredVegetables = useMemo(() => {
    const enriched = vegetables
      .filter((veg) => filters.category === 'all' || veg.category === filters.category)
      .map((veg) => {
        const offers = [];
        for (const shop of shops) {
          if (filters.openNowOnly && !shop.isOpen) continue;
          if (shop.rating < filters.minRating) continue;

          const distanceKm = calculateDistanceKm(
            userLocation.lat,
            userLocation.lng,
            shop.lat,
            shop.lng
          );
          if (distanceKm > filters.maxDistance) continue;

          const item = shop.vegetables.find(
            (v) => v.vegetableId === veg.id && v.stock !== 'Out of stock'
          );
          if (!item || item.price > filters.maxPrice) continue;

          offers.push({
            price: item.price,
            distanceKm,
            rating: shop.rating,
          });
        }

        if (offers.length === 0) return null;

        const lowestPrice = Math.min(...offers.map((o) => o.price));
        const nearestDistanceKm = Math.min(...offers.map((o) => o.distanceKm));
        const highestRating = Math.max(...offers.map((o) => o.rating));

        return {
          vegetable: veg,
          lowestPrice,
          shopCount: offers.length,
          nearestDistanceKm,
          highestRating,
        };
      })
      .filter(Boolean);

    enriched.sort((a, b) => {
      if (filters.sortBy === 'nearest') {
        return a.nearestDistanceKm - b.nearestDistanceKm;
      }
      if (filters.sortBy === 'rating') {
        return b.highestRating - a.highestRating;
      }
      return a.lowestPrice - b.lowestPrice;
    });

    return enriched;
  }, [vegetables, shops, userLocation, filters]);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.vegetables.title}
        </h1>
        <p className="text-sm text-slate-600">{t.vegetables.subtitle}</p>
      </header>

      <FilterPanel
        filters={filters}
        onChange={(next) => {
          setFilters(next);
          if (next.category === 'all') {
            setSearchParams({});
          } else {
            setSearchParams({ category: next.category });
          }
        }}
        onReset={handleReset}
      />

      <p className="text-sm font-medium text-slate-600">
        {t.vegetables.showingCount} <strong>{filteredVegetables.length}</strong>{' '}
        {t.vegetables.items}
      </p>

      {filteredVegetables.length === 0 ? (
        <EmptyState
          title={t.vegetables.emptyTitle}
          subtitle={t.vegetables.emptySubtitle}
          actionLabel={t.vegetables.clearFilters}
          onAction={handleReset}
        />
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4 sm:gap-5">
          {filteredVegetables.map((entry) => (
            <VegetableCard
              key={entry.vegetable.id}
              vegetable={entry.vegetable}
              lowestPrice={entry.lowestPrice}
              shopCount={entry.shopCount}
              nearestDistanceKm={entry.nearestDistanceKm}
            />
          ))}
        </div>
      )}
    </div>
  );
}
