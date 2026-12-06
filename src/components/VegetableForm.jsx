import { useState, useEffect } from 'react';
import { AlertCircle } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

const DEFAULT_VEG_IMAGE = '/images/vegetables/tomato.svg';

export default function VegetableForm({ initialData = null, onSubmit, onCancel }) {
  const { t } = useApp();

  const [form, setForm] = useState({
    nameEn: '',
    nameTe: '',
    image: DEFAULT_VEG_IMAGE,
    price: '',
    stock: 'Available',
  });
  const [error, setError] = useState('');

  useEffect(() => {
    if (initialData) {
      setForm({
        nameEn: initialData.nameEn || '',
        nameTe: initialData.nameTe || '',
        image: initialData.image || DEFAULT_VEG_IMAGE,
        price: String(initialData.price ?? ''),
        stock: initialData.stock || 'Available',
      });
    } else {
      setForm({
        nameEn: '',
        nameTe: '',
        image: DEFAULT_VEG_IMAGE,
        price: '',
        stock: 'Available',
      });
    }
    setError('');
  }, [initialData]);

  const handleSubmit = (e) => {
    e.preventDefault();
    const numericPrice = parseFloat(form.price);
    if (!form.nameEn.trim() || !form.nameTe.trim() || Number.isNaN(numericPrice) || numericPrice <= 0) {
      setError(t.owner.formError);
      return;
    }
    setError('');
    onSubmit({
      vegetableId: initialData?.vegetableId,
      nameEn: form.nameEn.trim(),
      nameTe: form.nameTe.trim(),
      image: form.image.trim() || DEFAULT_VEG_IMAGE,
      price: numericPrice,
      stock: form.stock,
    });
    if (!initialData) {
      setForm({
        nameEn: '',
        nameTe: '',
        image: DEFAULT_VEG_IMAGE,
        price: '',
        stock: 'Available',
      });
    }
  };

  return (
    <form
      onSubmit={handleSubmit}
      noValidate
      className="bg-white rounded-2xl border border-slate-200 p-5 shadow-sm space-y-4"
    >
      <h2 className="text-base font-bold text-slate-900">
        {initialData ? t.owner.editBtn : t.owner.addVegTitle}
      </h2>

      {error && (
        <div
          role="alert"
          className="flex items-center gap-2 p-3 rounded-xl bg-red-50 border border-red-200 text-red-800 text-sm"
        >
          <AlertCircle className="w-4 h-4 shrink-0" aria-hidden="true" />
          <span>{error}</span>
        </div>
      )}

      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        <div>
          <label htmlFor="veg-name-en" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.owner.nameEn} *
          </label>
          <input
            id="veg-name-en"
            type="text"
            value={form.nameEn}
            disabled={Boolean(initialData)}
            onChange={(e) => setForm({ ...form, nameEn: e.target.value })}
            placeholder="e.g. Ridge Gourd"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="veg-name-te" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.owner.nameTe} *
          </label>
          <input
            id="veg-name-te"
            type="text"
            value={form.nameTe}
            disabled={Boolean(initialData)}
            onChange={(e) => setForm({ ...form, nameTe: e.target.value })}
            placeholder="ఉదా. బీరకాయ"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm font-telugu disabled:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="veg-price" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.owner.pricePerKg} *
          </label>
          <input
            id="veg-price"
            type="number"
            min={1}
            step={1}
            value={form.price}
            onChange={(e) => setForm({ ...form, price: e.target.value })}
            placeholder="35"
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>

        <div>
          <label htmlFor="veg-stock" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.owner.stockStatus}
          </label>
          <select
            id="veg-stock"
            value={form.stock}
            onChange={(e) => setForm({ ...form, stock: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm bg-white focus:outline-none focus:ring-2 focus:ring-emerald-500"
          >
            <option value="Available">{t.owner.available}</option>
            <option value="Low">{t.owner.low}</option>
            <option value="Out of stock">{t.owner.outOfStock}</option>
          </select>
        </div>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-4 items-center">
        <div className="sm:col-span-2">
          <label htmlFor="veg-image" className="block text-xs font-semibold text-slate-700 mb-1">
            {t.owner.imageUrl}
          </label>
          <input
            id="veg-image"
            type="text"
            value={form.image}
            onChange={(e) => setForm({ ...form, image: e.target.value })}
            className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
          />
        </div>
        <div className="flex items-center gap-3">
          <img
            src={form.image || DEFAULT_VEG_IMAGE}
            alt="Vegetable preview"
            className="w-16 h-16 rounded-xl object-cover border border-slate-200 bg-slate-50"
          />
        </div>
      </div>

      <div className="flex items-center gap-2 pt-1">
        <button
          type="submit"
          className="px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
        >
          {initialData ? t.owner.saveBtn : t.owner.addVegBtn}
        </button>
        {onCancel && (
          <button
            type="button"
            onClick={onCancel}
            className="px-4 py-2.5 rounded-xl bg-slate-100 text-slate-700 text-sm font-semibold hover:bg-slate-200 cursor-pointer"
          >
            {t.owner.cancelBtn}
          </button>
        )}
      </div>
    </form>
  );
}
