import { Minus, Plus } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function QuantityInput({
  value,
  onChange,
  min = 0.5,
  max = 50,
  step = 0.5,
  id = 'quantity-input',
  label,
  compact = false,
}) {
  const { t } = useApp();
  const numericVal = Number(value) || min;

  const handleDecrease = () => {
    const next = Math.max(min, Number((numericVal - step).toFixed(1)));
    onChange(next);
  };

  const handleIncrease = () => {
    const next = Math.min(max, Number((numericVal + step).toFixed(1)));
    onChange(next);
  };

  const handleManual = (e) => {
    const raw = parseFloat(e.target.value);
    if (Number.isNaN(raw)) {
      onChange(min);
      return;
    }
    const clamped = Math.min(max, Math.max(min, raw));
    onChange(clamped);
  };

  return (
    <div className={compact ? 'inline-flex items-center gap-1.5' : 'flex flex-col gap-1.5'}>
      {label !== null && (
        <label htmlFor={id} className="text-xs font-semibold uppercase tracking-wide text-slate-600">
          {label || t.compare.quantityLabel}
        </label>
      )}
      <div className="inline-flex items-center rounded-xl border border-slate-200 bg-white shadow-xs overflow-hidden">
        <button
          type="button"
          onClick={handleDecrease}
          disabled={numericVal <= min}
          aria-label={t.compare.decreaseQty}
          className={`${
            compact ? 'p-1.5' : 'px-3 py-2'
          } text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500 cursor-pointer`}
        >
          <Minus className="w-4 h-4" aria-hidden="true" />
        </button>
        <input
          id={id}
          type="number"
          min={min}
          max={max}
          step={step}
          value={numericVal}
          onChange={handleManual}
          aria-label={label || t.compare.quantityLabel}
          className={`${
            compact ? 'w-14 text-sm py-1' : 'w-16 text-base py-2'
          } text-center font-bold text-slate-900 border-x border-slate-200 focus:outline-none focus:bg-emerald-50/40`}
        />
        <button
          type="button"
          onClick={handleIncrease}
          disabled={numericVal >= max}
          aria-label={t.compare.increaseQty}
          className={`${
            compact ? 'p-1.5' : 'px-3 py-2'
          } text-slate-700 hover:bg-emerald-50 hover:text-emerald-700 disabled:opacity-40 disabled:cursor-not-allowed focus:outline-none focus:ring-2 focus:ring-inset focus:ring-emerald-500 cursor-pointer`}
        >
          <Plus className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
