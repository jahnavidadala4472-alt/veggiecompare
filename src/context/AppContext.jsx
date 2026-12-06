import { createContext, useContext, useState, useEffect, useCallback, useMemo } from 'react';
import { translations } from '../i18n/translations.js';
import { AREAS, VEGETABLES } from '../data/vegetables.js';
import { SHOPS } from '../data/shops.js';

const AppContext = createContext(null);

const LANG_STORAGE_KEY = 'veggiecompare_lang';
const AREA_STORAGE_KEY = 'veggiecompare_area';
const BASKET_STORAGE_KEY = 'veggiecompare_basket';

export function AppProvider({ children }) {
  const [language, setLanguageState] = useState(() => {
    try {
      const saved = localStorage.getItem(LANG_STORAGE_KEY);
      return saved === 'te' ? 'te' : 'en';
    } catch {
      return 'en';
    }
  });

  const [selectedArea, setSelectedAreaState] = useState(() => {
    try {
      const saved = localStorage.getItem(AREA_STORAGE_KEY);
      return AREAS.some((a) => a.id === saved) ? saved : AREAS[0].id;
    } catch {
      return AREAS[0].id;
    }
  });

  const [basket, setBasket] = useState(() => {
    try {
      const saved = localStorage.getItem(BASKET_STORAGE_KEY);
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch {
      // ignore storage errors
    }
    return [
      { vegetableId: 'tomato', quantity: 2 },
      { vegetableId: 'onion', quantity: 1 },
    ];
  });

  const [shops, setShops] = useState(SHOPS);
  const [vegetables, setVegetables] = useState(VEGETABLES);
  const [aiModalOpen, setAiModalOpen] = useState(false);
  const [toast, setToast] = useState(null);

  useEffect(() => {
    try {
      localStorage.setItem(LANG_STORAGE_KEY, language);
      document.documentElement.lang = language === 'te' ? 'te' : 'en';
    } catch {
      // ignore
    }
  }, [language]);

  useEffect(() => {
    try {
      localStorage.setItem(AREA_STORAGE_KEY, selectedArea);
    } catch {
      // ignore
    }
  }, [selectedArea]);

  useEffect(() => {
    try {
      localStorage.setItem(BASKET_STORAGE_KEY, JSON.stringify(basket));
    } catch {
      // ignore
    }
  }, [basket]);

  const setLanguage = useCallback((lang) => {
    setLanguageState(lang === 'te' ? 'te' : 'en');
  }, []);

  const toggleLanguage = useCallback(() => {
    setLanguageState((prev) => (prev === 'en' ? 'te' : 'en'));
  }, []);

  const setSelectedArea = useCallback((areaId) => {
    if (AREAS.some((a) => a.id === areaId)) {
      setSelectedAreaState(areaId);
    }
  }, []);

  const userLocation = useMemo(() => {
    const found = AREAS.find((a) => a.id === selectedArea) || AREAS[0];
    return { lat: found.lat, lng: found.lng };
  }, [selectedArea]);

  const t = useMemo(() => translations[language] || translations.en, [language]);

  const showToast = useCallback((message, type = 'success') => {
    const id = Date.now();
    setToast({ id, message, type });
  }, []);

  const dismissToast = useCallback(() => {
    setToast(null);
  }, []);

  useEffect(() => {
    if (!toast) return;
    const timer = setTimeout(() => setToast(null), 3500);
    return () => clearTimeout(timer);
  }, [toast]);

  const addToBasket = useCallback((vegetableId, quantity = 1) => {
    const qty = Math.max(0.5, Number(quantity) || 1);
    setBasket((prev) => {
      const existing = prev.find((item) => item.vegetableId === vegetableId);
      if (existing) {
        return prev.map((item) =>
          item.vegetableId === vegetableId ? { ...item, quantity: qty } : item
        );
      }
      return [...prev, { vegetableId, quantity: qty }];
    });
  }, []);

  const updateBasketQuantity = useCallback((vegetableId, quantity) => {
    const qty = Number(quantity);
    if (!qty || qty <= 0) {
      setBasket((prev) => prev.filter((item) => item.vegetableId !== vegetableId));
      return;
    }
    setBasket((prev) =>
      prev.map((item) =>
        item.vegetableId === vegetableId ? { ...item, quantity: qty } : item
      )
    );
  }, []);

  const removeFromBasket = useCallback((vegetableId) => {
    setBasket((prev) => prev.filter((item) => item.vegetableId !== vegetableId));
  }, []);

  const openAiModalWithVegetable = useCallback(
    (vegetableId, quantity = 1) => {
      if (vegetableId) {
        addToBasket(vegetableId, quantity);
      }
      setAiModalOpen(true);
    },
    [addToBasket]
  );

  // Shop Owner & Register Shop mutators (session state)
  const updateShopVegetablePrice = useCallback((shopId, vegetableId, newPrice, newStock) => {
    setShops((prev) =>
      prev.map((shop) => {
        if (shop.id !== shopId) return shop;
        return {
          ...shop,
          vegetables: shop.vegetables.map((v) =>
            v.vegetableId === vegetableId
              ? {
                  ...v,
                  price: Number(newPrice),
                  stock: newStock ?? v.stock,
                  minutesAgo: 1,
                }
              : v
          ),
        };
      })
    );
  }, []);

  const addShopVegetable = useCallback((shopId, vegData) => {
    const vegId =
      vegData.vegetableId ||
      vegData.nameEn
        .toLowerCase()
        .trim()
        .replace(/[^a-z0-9]+/g, '-');

    setVegetables((prev) => {
      if (prev.some((v) => v.id === vegId)) return prev;
      return [
        ...prev,
        {
          id: vegId,
          nameEn: vegData.nameEn.trim(),
          nameTe: vegData.nameTe.trim(),
          category: vegData.category || 'Seasonal',
          unit: 'kg',
          image: vegData.image || '/images/vegetables/tomato.svg',
        },
      ];
    });

    setShops((prev) =>
      prev.map((shop) => {
        if (shop.id !== shopId) return shop;
        const exists = shop.vegetables.some((v) => v.vegetableId === vegId);
        if (exists) {
          return {
            ...shop,
            vegetables: shop.vegetables.map((v) =>
              v.vegetableId === vegId
                ? {
                    ...v,
                    price: Number(vegData.price),
                    stock: vegData.stock || 'Available',
                    minutesAgo: 1,
                  }
                : v
            ),
          };
        }
        return {
          ...shop,
          vegetables: [
            {
              vegetableId: vegId,
              price: Number(vegData.price),
              stock: vegData.stock || 'Available',
              minutesAgo: 1,
            },
            ...shop.vegetables,
          ],
        };
      })
    );
  }, []);

  const deleteShopVegetable = useCallback((shopId, vegetableId) => {
    setShops((prev) =>
      prev.map((shop) => {
        if (shop.id !== shopId) return shop;
        return {
          ...shop,
          vegetables: shop.vegetables.filter((v) => v.vegetableId !== vegetableId),
        };
      })
    );
  }, []);

  const addShopReview = useCallback((shopId, review) => {
    setShops((prev) =>
      prev.map((shop) => {
        if (shop.id !== shopId) return shop;
        const nextReviews = [review, ...(shop.reviews || [])];
        return {
          ...shop,
          reviewCount: (shop.reviewCount || 0) + 1,
          reviews: nextReviews,
        };
      })
    );
  }, []);

  const registerNewShop = useCallback((newShop) => {
    setShops((prev) => [newShop, ...prev]);
  }, []);

  const value = {
    language,
    setLanguage,
    toggleLanguage,
    t,
    selectedArea,
    setSelectedArea,
    userLocation,
    basket,
    addToBasket,
    updateBasketQuantity,
    removeFromBasket,
    shops,
    vegetables,
    aiModalOpen,
    setAiModalOpen,
    openAiModalWithVegetable,
    toast,
    showToast,
    dismissToast,
    updateShopVegetablePrice,
    addShopVegetable,
    deleteShopVegetable,
    addShopReview,
    registerNewShop,
  };

  return <AppContext.Provider value={value}>{children}</AppContext.Provider>;
}

export function useApp() {
  const ctx = useContext(AppContext);
  if (!ctx) {
    throw new Error('useApp must be used within an AppProvider');
  }
  return ctx;
}
