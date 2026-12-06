import test from 'node:test';
import assert from 'node:assert/strict';
import { recommendBasket } from './recommend.js';

const USER_GANDHI_NAGAR = { lat: 16.5125, lng: 80.638 };

// Synthetic shops tailored to test single-shop vs split-shop & priority shifts
const SYNTHETIC_SHOPS = [
  {
    id: 's-alpha',
    name: 'Alpha Greens',
    owner: 'Owner A',
    area: 'Gandhi Nagar',
    phone: '+919000000001',
    lat: 16.5126, // ~0.01 km away (nearest)
    lng: 80.6381,
    rating: 4.2,
    isOpen: true,
    vegetables: [
      { vegetableId: 'tomato', price: 20, stock: 'Available', minutesAgo: 60 },
      { vegetableId: 'onion', price: 25, stock: 'Available', minutesAgo: 60 },
      { vegetableId: 'bitter-gourd', price: 70, stock: 'Available', minutesAgo: 60 },
    ],
  },
  {
    id: 's-beta',
    name: 'Beta Fresh',
    owner: 'Owner B',
    area: 'Gandhi Nagar',
    phone: '+919000000002',
    lat: 16.516, // ~0.4 km away
    lng: 80.641,
    rating: 4.9, // highest rated & freshest
    isOpen: true,
    vegetables: [
      { vegetableId: 'tomato', price: 36, stock: 'Available', minutesAgo: 5 },
      { vegetableId: 'onion', price: 42, stock: 'Available', minutesAgo: 5 },
      { vegetableId: 'bitter-gourd', price: 30, stock: 'Available', minutesAgo: 5 },
    ],
  },
  {
    id: 's-gamma',
    name: 'Gamma Expensive',
    owner: 'Owner C',
    area: 'Gandhi Nagar',
    phone: '+919000000003',
    lat: 16.525, // ~1.6 km away
    lng: 80.648,
    rating: 4.0,
    isOpen: true,
    vegetables: [
      { vegetableId: 'tomato', price: 45, stock: 'Available', minutesAgo: 120 },
      { vegetableId: 'onion', price: 50, stock: 'Available', minutesAgo: 120 },
      { vegetableId: 'bitter-gourd', price: 75, stock: 'Available', minutesAgo: 120 },
    ],
  },
];

test('Example Basket 1: Single shop wins when split savings do not exceed travel cost', () => {
  // Basket: 1 kg tomato + 1 kg onion
  // Alpha: 20 + 25 = 45 (cheapest & nearest)
  // Beta: 36 + 42 = 78
  // Split would not save anything since Alpha is cheapest on both.
  const result = recommendBasket({
    basket: [
      { vegetableId: 'tomato', quantity: 1 },
      { vegetableId: 'onion', quantity: 1 },
    ],
    priority: 'cheapest',
    userLocation: USER_GANDHI_NAGAR,
    area: 'Gandhi Nagar',
    shops: SYNTHETIC_SHOPS,
    travelCostPerExtraShop: 15,
  });

  assert.equal(result.isEmpty, false);
  assert.equal(result.recommendedType, 'single');
  assert.equal(result.bestSingleShop.shopId, 's-alpha');
  assert.equal(result.totalCost, 45);
  assert.equal(result.mostExpensiveCost, 95); // Gamma: 45 + 50
  assert.equal(result.savings, 50);
  assert.equal(result.splitRecommendation, null);
});

test('Example Basket 2: 2-shop split recommended when savings beat the ₹15 travel cost', () => {
  // Basket: 2 kg tomato + 2 kg bitter-gourd
  // Alpha single: 2*20 + 2*70 = 180
  // Beta single: 2*36 + 2*30 = 132 (best single)
  // Split Alpha (tomato 40) + Beta (bitter-gourd 60) = 100 + 15 travel = 115 (< 132!)
  const result = recommendBasket({
    basket: [
      { vegetableId: 'tomato', quantity: 2 },
      { vegetableId: 'bitter-gourd', quantity: 2 },
    ],
    priority: 'cheapest',
    userLocation: USER_GANDHI_NAGAR,
    area: 'Gandhi Nagar',
    shops: SYNTHETIC_SHOPS,
    travelCostPerExtraShop: 15,
  });

  assert.equal(result.recommendedType, 'split');
  assert.ok(result.splitRecommendation);
  assert.equal(result.rawItemsCost, 100);
  assert.equal(result.travelPenalty, 15);
  assert.equal(result.totalCost, 115);
  assert.equal(result.recommendedShops.length, 2);
  // Gamma single: 2*45 + 2*75 = 240; savings = 240 - 115 = 125
  assert.equal(result.savings, 125);
});

test('Example Basket 3: Priority switches from cheapest to best_rated / freshest on real mock data', () => {
  // Using default SHOPS mock data with a standard multi-item basket
  const basket = [
    { vegetableId: 'tomato', quantity: 2 },
    { vegetableId: 'onion', quantity: 2 },
    { vegetableId: 'potato', quantity: 1 },
  ];

  const cheapestRes = recommendBasket({
    basket,
    priority: 'cheapest',
    userLocation: USER_GANDHI_NAGAR,
    area: 'Gandhi Nagar',
  });

  const bestRatedRes = recommendBasket({
    basket,
    priority: 'best_rated',
    userLocation: USER_GANDHI_NAGAR,
    area: 'Gandhi Nagar',
  });

  const freshestRes = recommendBasket({
    basket,
    priority: 'freshest',
    userLocation: USER_GANDHI_NAGAR,
    area: 'Gandhi Nagar',
  });

  assert.equal(cheapestRes.isEmpty, false);
  assert.ok(cheapestRes.totalCost > 0);
  assert.ok(cheapestRes.savings >= 0);

  // Best rated chooses a higher-rated shop than cheapest-only
  assert.ok(bestRatedRes.bestSingleShop.rating >= cheapestRes.bestSingleShop.rating);
  assert.ok(cheapestRes.bestSingleShop.totalCost <= bestRatedRes.bestSingleShop.totalCost);
  assert.ok(freshestRes.bestSingleShop.avgMinutesAgo <= 30);
});

test('Example Basket 4: Empty basket returns safe empty result', () => {
  const result = recommendBasket({ basket: [] });
  assert.equal(result.isEmpty, true);
  assert.equal(result.totalCost, 0);
  assert.equal(result.recommendedShops.length, 0);
});
