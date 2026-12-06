import { SHOPS } from './shops.js';

// Deterministic 7-day price history generator per shop per vegetable
// Ensures chart lines match today's current price on Day 7 ("Today")
function seededOffset(shopId, vegId, dayIndex) {
  let hash = 0;
  const key = `${shopId}-${vegId}-${dayIndex}`;
  for (let i = 0; i < key.length; i++) {
    hash = (hash * 31 + key.charCodeAt(i)) % 997;
  }
  return (hash % 7) - 3; // -3 to +3 INR variation
}

const DAY_LABELS = ['6d ago', '5d ago', '4d ago', '3d ago', '2d ago', 'Yesterday', 'Today'];

export const PRICE_HISTORY = SHOPS.reduce((acc, shop) => {
  acc[shop.id] = {};
  shop.vegetables.forEach((item) => {
    const prices = DAY_LABELS.map((label, idx) => {
      if (idx === DAY_LABELS.length - 1) {
        return { day: label, price: item.price };
      }
      const delta = seededOffset(shop.id, item.vegetableId, idx);
      return {
        day: label,
        price: Math.max(10, item.price + delta),
      };
    });
    acc[shop.id][item.vegetableId] = prices;
  });
  return acc;
}, {});

export { DAY_LABELS };
