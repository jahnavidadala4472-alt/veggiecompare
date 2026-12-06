import { MapPin } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import { AREAS } from '../data/vegetables.js';

export default function AreaSelector({ id = 'area-selector' }) {
  const { selectedArea, setSelectedArea, language, t } = useApp();

  return (
    <div className="flex items-center gap-1.5">
      <label htmlFor={id} className="sr-only">
        {t.areaLabel}
      </label>
      <div className="relative flex items-center">
        <MapPin
          className="w-4 h-4 text-emerald-600 absolute left-2.5 pointer-events-none"
          aria-hidden="true"
        />
        <select
          id={id}
          value={selectedArea}
          onChange={(e) => setSelectedArea(e.target.value)}
          aria-label={t.areaLabel}
          className="pl-8 pr-7 py-1.5 text-sm font-medium bg-white border border-slate-200 rounded-xl text-slate-800 shadow-xs hover:border-emerald-400 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
        >
          {AREAS.map((area) => (
            <option key={area.id} value={area.id}>
              {language === 'te' ? area.nameTe : area.nameEn}
            </option>
          ))}
        </select>
      </div>
    </div>
  );
}
