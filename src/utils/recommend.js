import { SHOPS } from '../data/shops.js';
import { calculateDistanceKm } from './distance.js';

export const DEFAULT_TRAVEL_COST_PER_EXTRA_SHOP = 15;

/**
 * Base scoring weights (~50% price, ~30% distance, ~20% rating),
 * shifted based on the user's selected priority.
 */
export const PRIORITY_WEIGHTS = {
  cheapest: { price: 0.65, distance: 0.2, rating: 0.15, freshness: 0 },
  nearest: { price: 0.25, distance: 0.6, rating: 0.15, freshness: 0 },
  best_rated: { price: 0.3, distance: 0.2, rating: 0.5, freshness: 0 },
  freshest: { price: 0.35, distance: 0.2, rating: 0.15, freshness: 0.3 },
  balanced: { price: 0.5, distance: 0.3, rating: 0.2, freshness: 0 },
};

function normalizeInverse(value, min, max) {
  if (max === min) return 1;
  return 1 - (value - min) / (max - min);
}

function normalizeDirect(value, min, max) {
  if (max === min) return 1;
  return (value - min) / (max - min);
}

function getShopVegMap(shop) {
  const map = new Map();
  for (const item of shop.vegetables || []) {
    if (item.stock !== 'Out of stock') {
      map.set(item.vegetableId, item);
    }
  }
  return map;
}

/**
 * Recommends the best single shop or a 2-shop split for a vegetable basket.
 *
 * @param {Object} params
 * @param {Array<{vegetableId: string, quantity: number}>} params.basket
 * @param {'cheapest'|'nearest'|'best_rated'|'freshest'|'balanced'} [params.priority='cheapest']
 * @param {{lat: number, lng: number}} [params.userLocation]
 * @param {string} [params.area] - Optional area name used to scope "most expensive shop in the area"
 * @param {Array} [params.shops] - Optional shop list override (useful for tests or dynamic state)
 * @param {number} [params.travelCostPerExtraShop=15] - Travel penalty in INR per extra shop
 */
export function recommendBasket({
  basket = [],
  priority = 'cheapest',
  userLocation = { lat: 16.5125, lng: 80.638 },
  area = null,
  shops = SHOPS,
  travelCostPerExtraShop = DEFAULT_TRAVEL_COST_PER_EXTRA_SHOP,
} = {}) {
  const validBasket = basket.filter((b) => b && b.vegetableId && Number(b.quantity) > 0);
  if (validBasket.length === 0) {
    return {
      isEmpty: true,
      recommendedType: null,
      priority,
      recommendedShops: [],
      bestSingleShop: null,
      splitRecommendation: null,
      totalCost: 0,
      rawItemsCost: 0,
      travelPenalty: 0,
      mostExpensiveCost: 0,
      savings: 0,
      alternatives: [],
      basket: [],
    };
  }

  const weights = PRIORITY_WEIGHTS[priority] || PRIORITY_WEIGHTS.balanced;

  // Evaluate single shops that carry every item in the basket
  const candidateShops = [];
  for (const shop of shops) {
    const vegMap = getShopVegMap(shop);
    let canFulfill = true;
    let totalCost = 0;
    let totalMinutesAgo = 0;
    const itemBreakdown = [];

    for (const entry of validBasket) {
      const veg = vegMap.get(entry.vegetableId);
      if (!veg) {
        canFulfill = false;
        break;
      }
      const lineCost = Number((veg.price * entry.quantity).toFixed(2));
      totalCost += lineCost;
      totalMinutesAgo += veg.minutesAgo ?? 30;
      itemBreakdown.push({
        vegetableId: entry.vegetableId,
        quantity: entry.quantity,
        unitPrice: veg.price,
        lineCost,
        stock: veg.stock,
      });
    }

    if (canFulfill) {
      const distanceKm = calculateDistanceKm(
        userLocation.lat,
        userLocation.lng,
        shop.lat,
        shop.lng
      );
      candidateShops.push({
        shopId: shop.id,
        shopName: shop.name,
        owner: shop.owner,
        area: shop.area,
        phone: shop.phone,
        rating: shop.rating,
        isOpen: shop.isOpen,
        distanceKm,
        totalCost: Number(totalCost.toFixed(2)),
        avgMinutesAgo: Number((totalMinutesAgo / validBasket.length).toFixed(1)),
        items: itemBreakdown,
        vegMap,
      });
    }
  }

  if (candidateShops.length === 0) {
    return {
      isEmpty: false,
      noFullMatch: true,
      recommendedType: null,
      priority,
      recommendedShops: [],
      bestSingleShop: null,
      splitRecommendation: null,
      totalCost: 0,
      rawItemsCost: 0,
      travelPenalty: 0,
      mostExpensiveCost: 0,
      savings: 0,
      alternatives: [],
      basket: validBasket,
    };
  }

  const minCost = Math.min(...candidateShops.map((s) => s.totalCost));
  const maxCost = Math.max(...candidateShops.map((s) => s.totalCost));
  const minDist = Math.min(...candidateShops.map((s) => s.distanceKm));
  const maxDist = Math.max(...candidateShops.map((s) => s.distanceKm));
  const minRating = Math.min(...candidateShops.map((s) => s.rating));
  const maxRating = Math.max(...candidateShops.map((s) => s.rating));
  const minFresh = Math.min(...candidateShops.map((s) => s.avgMinutesAgo));
  const maxFresh = Math.max(...candidateShops.map((s) => s.avgMinutesAgo));

  const scoredShops = candidateShops
    .map((s) => {
      const priceScore = normalizeInverse(s.totalCost, minCost, maxCost);
      const distanceScore = normalizeInverse(s.distanceKm, minDist, maxDist);
      const ratingScore = normalizeDirect(s.rating, minRating, maxRating);
      const freshnessScore = normalizeInverse(s.avgMinutesAgo, minFresh, maxFresh);

      const score = Number(
        (
          weights.price * priceScore +
          weights.distance * distanceScore +
          weights.rating * ratingScore +
          weights.freshness * freshnessScore
        ).toFixed(4)
      );

      const { vegMap, ...publicShop } = s;
      return {
        ...publicShop,
        score,
        _vegMap: vegMap,
      };
    })
    .sort((a, b) => {
      if (b.score !== a.score) return b.score - a.score;
      if (a.totalCost !== b.totalCost) return a.totalCost - b.totalCost;
      return a.distanceKm - b.distanceKm;
    });

  const bestSingleShop = scoredShops[0];

  // Most expensive shop in the chosen area (fallback to all candidate shops if none in area)
  const areaCandidates = area
    ? scoredShops.filter((s) => s.area === area)
    : scoredShops;
  const referencePool = areaCandidates.length > 0 ? areaCandidates : scoredShops;
  const mostExpensiveShop = referencePool.reduce((prev, curr) =>
    curr.totalCost > prev.totalCost ? curr : prev
  );
  const mostExpensiveCost = mostExpensiveShop.totalCost;

  // Check if splitting across 2 shops saves money even after travelCostPerExtraShop
  let bestSplit = null;
  if (validBasket.length >= 2 && scoredShops.length >= 2) {
    for (let i = 0; i < scoredShops.length; i++) {
      for (let j = i + 1; j < scoredShops.length; j++) {
        const shopA = scoredShops[i];
        const shopB = scoredShops[j];
        const itemsA = [];
        const itemsB = [];
        let itemsCost = 0;

        for (const entry of validBasket) {
          const itemA = shopA._vegMap.get(entry.vegetableId);
          const itemB = shopB._vegMap.get(entry.vegetableId);
          if (itemA.price <= itemB.price) {
            const lineCost = Number((itemA.price * entry.quantity).toFixed(2));
            itemsCost += lineCost;
            itemsA.push({
              vegetableId: entry.vegetableId,
              quantity: entry.quantity,
              unitPrice: itemA.price,
              lineCost,
            });
          } else {
            const lineCost = Number((itemB.price * entry.quantity).toFixed(2));
            itemsCost += lineCost;
            itemsB.push({
              vegetableId: entry.vegetableId,
              quantity: entry.quantity,
              unitPrice: itemB.price,
              lineCost,
            });
          }
        }

        // Only a true split if both shops supply at least one item
        if (itemsA.length > 0 && itemsB.length > 0) {
          const totalWithTravel = Number((itemsCost + travelCostPerExtraShop).toFixed(2));
          if (
            totalWithTravel < bestSingleShop.totalCost &&
            (!bestSplit || totalWithTravel < bestSplit.totalWithTravel)
          ) {
            bestSplit = {
              shops: [
                {
                  shopId: shopA.shopId,
                  shopName: shopA.shopName,
                  area: shopA.area,
                  distanceKm: shopA.distanceKm,
                  rating: shopA.rating,
                  subtotal: Number(
                    itemsA.reduce((sum, x) => sum + x.lineCost, 0).toFixed(2)
                  ),
                  items: itemsA,
                },
                {
                  shopId: shopB.shopId,
                  shopName: shopB.shopName,
                  area: shopB.area,
                  distanceKm: shopB.distanceKm,
                  rating: shopB.rating,
                  subtotal: Number(
                    itemsB.reduce((sum, x) => sum + x.lineCost, 0).toFixed(2)
                  ),
                  items: itemsB,
                },
              ],
              itemsCost: Number(itemsCost.toFixed(2)),
              travelPenalty: travelCostPerExtraShop,
              totalWithTravel,
              savedVsBestSingle: Number(
                (bestSingleShop.totalCost - totalWithTravel).toFixed(2)
              ),
            };
          }
        }
      }
    }
  }

  const stripInternal = ({ _vegMap, ...rest }) => rest;
  const cleanBestSingle = stripInternal(bestSingleShop);
  const alternatives = scoredShops.slice(1, 4).map(stripInternal);

  const useSplit = Boolean(bestSplit);
  const totalCost = useSplit ? bestSplit.totalWithTravel : cleanBestSingle.totalCost;
  const rawItemsCost = useSplit ? bestSplit.itemsCost : cleanBestSingle.totalCost;
  const travelPenalty = useSplit ? bestSplit.travelPenalty : 0;
  const savings = Number(Math.max(0, mostExpensiveCost - totalCost).toFixed(2));

  return {
    isEmpty: false,
    noFullMatch: false,
    recommendedType: useSplit ? 'split' : 'single',
    priority,
    recommendedShops: useSplit
      ? bestSplit.shops
      : [
          {
            shopId: cleanBestSingle.shopId,
            shopName: cleanBestSingle.shopName,
            area: cleanBestSingle.area,
            distanceKm: cleanBestSingle.distanceKm,
            rating: cleanBestSingle.rating,
            subtotal: cleanBestSingle.totalCost,
            items: cleanBestSingle.items,
          },
        ],
    bestSingleShop: cleanBestSingle,
    splitRecommendation: bestSplit,
    totalCost,
    rawItemsCost,
    travelPenalty,
    mostExpensiveCost,
    mostExpensiveShopName: mostExpensiveShop.shopName,
    savings,
    alternatives,
    basket: validBasket,
  };
}
