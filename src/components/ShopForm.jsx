import { useState } from 'react';
import { CheckCircle2, AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/vegetables.js';
import MapView from './MapView.jsx';

const SHOP_IMAGE_PRESETS = [
  '/images/shops/shop-1.svg',
  '/images/shops/shop-2.svg',
  '/images/shops/shop-3.svg',
  '/images/shops/shop-4.svg',
];

export default function ShopForm({ onSubmitted }) {
  const { language, t, registerNewShop, showToast } = useApp();

  const [form, setForm] = useState({
    name: '',
    owner: '',
    phone: '',
    area: AREAS[0].id,
    address: '',
    lat: String(AREAS[0].lat),
    lng: String(AREAS[0].lng),
    image: SHOP_IMAGE_PRESETS[0],
    consent: false,
  });

  const [errors, setErrors] = useState({});
  const [submitted, setSubmitted] = useState(false);

  const handleAreaChange = (newAreaId) => {
    const found = AREAS.find((a) => a.id === newAreaId);
    setForm((prev) => ({
      ...prev,
      area: newAreaId,
      lat: found ? String(found.lat) : prev.lat,
      lng: found ? String(found.lng) : prev.lng,
    }));
  };

  const validate = () => {
    const next = {};
    if (!form.name.trim() || !form.owner.trim() || !form.address.trim()) {
      next.required = t.register.errors.required;
    }
    const digits = form.phone.replace(/\D/g, '');
    if (digits.length < 10) {
      next.phone = t.register.errors.phone;
    }
    const latNum = parseFloat(form.lat);
    const lngNum = parseFloat(form.lng);
    if (
      Number.isNaN(latNum) ||
      Number.isNaN(lngNum) ||
      latNum < -90 ||
      latNum > 90 ||
      lngNum < -180 ||
      lngNum > 180
    ) {
      next.coords = t.register.errors.coords;
    }
    if (!form.consent) {
      next.consent = t.register.errors.consent;
    }
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!validate()) return;

    const newShop = {
      id: `shop-${Date.now()}`,
      name: form.name.trim(),
      owner: form.owner.trim(),
      phone: form.phone.trim(),
      area: form.area,
      address: form.address.trim(),
      lat: parseFloat(form.lat),
      lng: parseFloat(form.lng),
      rating: 4.5,
      reviewCount: 1,
      openingHours: '6:30 AM - 9:00 PM',
      isOpen: true,
      image: form.image || SHOP_IMAGE_PRESETS[0],
      reviews: [],
      vegetables: [
        { vegetableId: 'tomato', price: 25, stock: 'Available', minutesAgo: 1 },
        { vegetableId: 'onion', price: 32, stock: 'Available', minutesAgo: 1 },
        { vegetableId: 'potato', price: 28, stock: 'Available', minutesAgo: 1 },
      ],
    };

    registerNewShop(newShop);
    showToast(t.register.successTitle, 'success');
    setSubmitted(true);
    if (onSubmitted) onSubmitted(newShop);
  };

  if (submitted) {
    return (
      <div className="bg-emerald-50 border-2 border-emerald-400 rounded-2xl p-6 sm:p-8 text-center space-y-4">
        <div className="w-14 h-14 mx-auto rounded-full bg-emerald-600 text-white flex items-center justify-center">
          <CheckCircle2 className="w-8 h-8" aria-hidden="true" />
        </div>
        <h2 className="text-xl font-extrabold text-slate-900">{t.register.successTitle}</h2>
        <p className="text-sm text-slate-700 max-w-md mx-auto">{t.register.successBody}</p>
        <button
          type="button"
          onClick={() => {
            setSubmitted(false);
            setForm((prev) => ({ ...prev, name: '', owner: '', phone: '', address: '', consent: false }));
          }}
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 cursor-pointer"
        >
          {t.register.registerAnother}
        </button>
      </div>
    );
  }

  const parsedLat = parseFloat(form.lat);
  const parsedLng = parseFloat(form.lng);
  const pickedLocation =
    !Number.isNaN(parsedLat) && !Number.isNaN(parsedLng)
      ? { lat: parsedLat, lng: parsedLng }
      : null;

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-5"
    >
      {Object.keys(errors).length > 0 && (
        <div
          role="alert"
          className="flex items-start gap-2.5 p-3.5 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <AlertCircle className="w-5 h-5 shrink-0 mt-0.5" aria-hidden="true" />
          <ul className="list-disc list-inside space-y-0.5">
            {Object.values(errors).map((msg, i) => (
              <li key={i}>{msg}</li>
            ))}
          </ul>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="reg-shop-name" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.register.shopName} *
          </label>
          <input
            id="reg-shop-name"
            type="text"
            required
            value={form.name}
            onChange={(e) => setForm({ ...form, name: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="reg-owner-name" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.register.ownerName} *
          </label>
          <input
            id="reg-owner-name"
            type="text"
            required
            value={form.owner}
            onChange={(e) => setForm({ ...form, owner: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="reg-phone" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.register.phone} *
          </label>
          <input
            id="reg-phone"
            type="tel"
            required
            placeholder="9848012345"
            value={form.phone}
            onChange={(e) => setForm({ ...form, phone: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="reg-area" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.register.area} *
          </label>
          <select
            id="reg-area"
            value={form.area}
            onChange={(e) => handleAreaChange(e.target.value)}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            {AREAS.map((a) => (
              <option key={a.id} value={a.id}>
                {language === 'te' ? a.nameTe : a.nameEn}
              </option>
            ))}
          </select>
        </div>
      </div>

      <div>
        <label htmlFor="reg-address" className="block text-sm font-semibold text-slate-700 mb-1">
          {t.register.address} *
        </label>
        <input
          id="reg-address"
          type="text"
          required
          value={form.address}
          onChange={(e) => setForm({ ...form, address: e.target.value })}
          className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
        />
      </div>

      {/* Lat / Lng + Map Picker */}
      <div className="space-y-3">
        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          <div>
            <label htmlFor="reg-lat" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.register.latitude} *
            </label>
            <input
              id="reg-lat"
              type="number"
              step="0.0001"
              value={form.lat}
              onChange={(e) => setForm({ ...form, lat: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
          <div>
            <label htmlFor="reg-lng" className="block text-sm font-semibold text-slate-700 mb-1">
              {t.register.longitude} *
            </label>
            <input
              id="reg-lng"
              type="number"
              step="0.0001"
              value={form.lng}
              onChange={(e) => setForm({ ...form, lng: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>
        </div>
        <p className="text-xs font-medium text-slate-600">{t.register.pickOnMap}</p>
        <MapView
          height="240px"
          pickable
          center={pickedLocation ? [pickedLocation.lat, pickedLocation.lng] : undefined}
          pickedLocation={pickedLocation}
          onPickLocation={({ lat, lng }) =>
            setForm((prev) => ({ ...prev, lat: String(lat), lng: String(lng) }))
          }
        />
      </div>

      {/* Image URL & Preview */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 items-center">
        <div>
          <label htmlFor="reg-image" className="block text-sm font-semibold text-slate-700 mb-1">
            {t.register.imageLabel}
          </label>
          <input
            id="reg-image"
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div>
          <span className="block text-xs font-semibold text-slate-600 mb-1">
            {t.register.previewLabel}
          </span>
          <img
            src={form.image || SHOP_IMAGE_PRESETS[0]}
            alt="Shop photo preview"
            className="w-full h-28 object-cover rounded-xl border border-slate-200 bg-slate-50"
          />
        </div>
      </div>

      {/* Consent Checkbox */}
      <div>
        <label className="flex items-start gap-2.5 text-sm text-slate-700 cursor-pointer">
          <input
            type="checkbox"
            checked={form.consent}
            onChange={(e) => setForm({ ...form, consent: e.target.checked })}
            className="w-4 h-4 mt-0.5 rounded accent-emerald-600 shrink-0"
          />
          <span>{t.register.consent}</span>
        </label>
      </div>

      <button
        type="submit"
        className="w-full sm:w-auto px-6 py-3 rounded-xl bg-emerald-600 text-white font-semibold text-sm hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors cursor-pointer"
      >
        {t.register.submitBtn}
      </button>
    </form>
  );
}
