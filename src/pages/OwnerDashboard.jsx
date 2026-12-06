import { useState } from 'react';
import { Lock, LogOut, Pencil, Trash2, Zap } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import VegetableForm from '../components/VegetableForm.jsx';

export default function OwnerDashboard() {
  const {
    shops,
    vegetables,
    language,
    t,
    updateShopVegetablePrice,
    addShopVegetable,
    deleteShopVegetable,
    showToast,
  } = useApp();

  const [loggedInShopId, setLoggedInShopId] = useState(null);
  const [phone, setPhone] = useState('9848011223');
  const [password, setPassword] = useState('veggie123');
  const [loginError, setLoginError] = useState('');
  const [editingItem, setEditingItem] = useState(null);
  const [quickPrices, setQuickPrices] = useState({});

  const activeShop = shops.find((s) => s.id === loggedInShopId) || shops[0];
  const vegLookup = new Map(vegetables.map((v) => [v.id, v]));

  const handleLogin = (e) => {
    e.preventDefault();
    const clean = phone.replace(/\D/g, '');
    if (clean.length < 10 || password.trim().length < 4) {
      setLoginError(t.owner.invalidLogin);
      return;
    }
    setLoginError('');
    const matched = shops.find((s) => s.phone.replace(/\D/g, '').endsWith(clean.slice(-10)));
    setLoggedInShopId(matched ? matched.id : shops[0].id);
  };

  if (!loggedInShopId) {
    return (
      <div className="max-w-md mx-auto px-4 py-12">
        <div className="bg-white rounded-3xl border border-slate-200 p-6 sm:p-8 shadow-sm space-y-5">
          <div className="flex items-center gap-3">
            <div className="w-11 h-11 rounded-2xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
              <Lock className="w-5 h-5" aria-hidden="true" />
            </div>
            <div>
              <h1 className="text-xl font-extrabold text-slate-900">{t.owner.loginTitle}</h1>
              <p className="text-xs text-slate-600">{t.owner.subtitle}</p>
            </div>
          </div>

          <p className="text-xs bg-emerald-50 text-emerald-800 border border-emerald-200 rounded-xl px-3 py-2 font-medium">
            {t.owner.loginHint}
          </p>

          {loginError && (
            <p role="alert" className="text-xs text-red-700 bg-red-50 p-2.5 rounded-xl">
              {loginError}
            </p>
          )}

          <form onSubmit={handleLogin} className="space-y-4">
            <div>
              <label htmlFor="owner-phone" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.owner.phoneLabel}
              </label>
              <input
                id="owner-phone"
                type="tel"
                value={phone}
                onChange={(e) => setPhone(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <div>
              <label htmlFor="owner-pass" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.owner.passwordLabel}
              </label>
              <input
                id="owner-pass"
                type="password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>

            <button
              type="submit"
              className="w-full py-2.5 rounded-xl bg-emerald-600 text-white font-bold text-sm hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {t.owner.loginBtn}
            </button>
          </form>
        </div>
      </div>
    );
  }

  const handleOneTapUpdate = (vegId, fallbackPrice) => {
    const draft = quickPrices[vegId];
    const nextPrice = draft !== undefined ? Number(draft) : fallbackPrice;
    if (!nextPrice || nextPrice <= 0) return;
    updateShopVegetablePrice(activeShop.id, vegId, nextPrice);
    showToast(t.owner.priceUpdatedToast, 'success');
  };

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="flex flex-wrap items-center justify-between gap-4 bg-white rounded-2xl border border-slate-200 p-5 shadow-xs">
        <div>
          <p className="text-xs font-bold uppercase tracking-wider text-emerald-700">
            {t.owner.welcomeBack} {activeShop.owner}
          </p>
          <h1 className="text-2xl font-extrabold text-slate-900">{activeShop.name}</h1>
          <p className="text-sm text-slate-600">{t.owner.subtitle}</p>
        </div>
        <button
          type="button"
          onClick={() => setLoggedInShopId(null)}
          className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl border border-slate-300 text-slate-700 text-sm font-semibold hover:bg-slate-100 cursor-pointer"
        >
          <LogOut className="w-4 h-4" aria-hidden="true" />
          <span>{t.owner.logoutBtn}</span>
        </button>
      </header>

      <VegetableForm
        initialData={editingItem}
        onSubmit={(payload) => {
          if (editingItem) {
            updateShopVegetablePrice(
              activeShop.id,
              editingItem.vegetableId,
              payload.price,
              payload.stock
            );
            setEditingItem(null);
            showToast(t.owner.vegEditedToast, 'success');
          } else {
            addShopVegetable(activeShop.id, payload);
            showToast(t.owner.vegAddedToast, 'success');
          }
        }}
        onCancel={editingItem ? () => setEditingItem(null) : undefined}
      />

      {/* Owner Vegetable Inventory */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4">
        <h2 className="text-lg font-bold text-slate-900">{t.owner.vegListTitle}</h2>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          {activeShop.vegetables.map((item) => {
            const veg = vegLookup.get(item.vegetableId);
            const nameEn = veg?.nameEn || item.vegetableId;
            const nameTe = veg?.nameTe || '';
            const draftVal =
              quickPrices[item.vegetableId] !== undefined
                ? quickPrices[item.vegetableId]
                : item.price;

            return (
              <article
                key={item.vegetableId}
                className="rounded-2xl border border-slate-200 p-4 flex flex-col gap-3 bg-slate-50/50"
              >
                <div className="flex items-center justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={veg?.image || '/images/vegetables/tomato.svg'}
                      alt={`${nameEn} (${nameTe})`}
                      className="w-12 h-12 rounded-xl object-cover border border-slate-200 shrink-0"
                    />
                    <div className="min-w-0">
                      <h3 className="font-bold text-slate-900 text-sm truncate">
                        {language === 'te' && nameTe ? nameTe : nameEn}
                      </h3>
                      <p className="text-xs text-slate-500 font-telugu truncate">
                        {language === 'te' ? nameEn : nameTe}
                      </p>
                      <span
                        className={`inline-block mt-1 px-2 py-0.5 rounded-full text-[11px] font-semibold ${
                          item.stock === 'Available'
                            ? 'bg-emerald-100 text-emerald-800'
                            : item.stock === 'Low'
                              ? 'bg-amber-100 text-amber-800'
                              : 'bg-red-100 text-red-800'
                        }`}
                      >
                        {item.stock === 'Low'
                          ? t.owner.low
                          : item.stock === 'Out of stock'
                            ? t.owner.outOfStock
                            : t.owner.available}
                      </span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1">
                    <button
                      type="button"
                      onClick={() =>
                        setEditingItem({
                          vegetableId: item.vegetableId,
                          nameEn,
                          nameTe,
                          image: veg?.image || '/images/vegetables/tomato.svg',
                          price: item.price,
                          stock: item.stock,
                        })
                      }
                      aria-label={`${t.owner.editBtn} ${nameEn}`}
                      className="p-2 rounded-lg text-slate-600 hover:bg-slate-200/70 cursor-pointer"
                    >
                      <Pencil className="w-4 h-4" aria-hidden="true" />
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        deleteShopVegetable(activeShop.id, item.vegetableId);
                        showToast(t.owner.vegDeletedToast, 'info');
                      }}
                      aria-label={`${t.owner.deleteBtn} ${nameEn}`}
                      className="p-2 rounded-lg text-red-600 hover:bg-red-50 cursor-pointer"
                    >
                      <Trash2 className="w-4 h-4" aria-hidden="true" />
                    </button>
                  </div>
                </div>

                {/* One-Tap Update Price Control */}
                <div className="flex items-center justify-between gap-2 pt-2 border-t border-slate-200/80">
                  <div className="flex items-center gap-1.5">
                    <label htmlFor={`quick-price-${item.vegetableId}`} className="sr-only">
                      {t.owner.pricePerKg}
                    </label>
                    <span className="text-sm font-bold text-slate-600">₹</span>
                    <input
                      id={`quick-price-${item.vegetableId}`}
                      type="number"
                      min={1}
                      value={draftVal}
                      onChange={(e) =>
                        setQuickPrices((prev) => ({
                          ...prev,
                          [item.vegetableId]: e.target.value,
                        }))
                      }
                      className="w-20 rounded-xl border border-slate-300 bg-white px-2.5 py-1.5 text-sm font-bold text-slate-900 focus:outline-none focus:ring-2 focus:ring-emerald-500"
                    />
                    <span className="text-xs text-slate-500">/kg</span>
                  </div>

                  <button
                    type="button"
                    onClick={() => handleOneTapUpdate(item.vegetableId, item.price)}
                    className="inline-flex items-center gap-1.5 px-3.5 py-1.5 rounded-xl bg-emerald-600 text-white text-xs font-bold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
                  >
                    <Zap className="w-3.5 h-3.5" aria-hidden="true" />
                    <span>{t.owner.oneTapUpdate}</span>
                  </button>
                </div>
              </article>
            );
          })}
        </div>
      </section>
    </div>
  );
}
