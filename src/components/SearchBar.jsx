import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import { Search, ArrowRight } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function SearchBar({ className = '' }) {
  const { vegetables, language, t } = useApp();
  const [query, setQuery] = useState('');
  const [open, setOpen] = useState(false);
  const [activeIndex, setActiveIndex] = useState(-1);
  const wrapperRef = useRef(null);
  const navigate = useNavigate();

  const trimmed = query.trim().toLowerCase();
  const suggestions = trimmed
    ? vegetables.filter(
        (v) =>
          v.nameEn.toLowerCase().includes(trimmed) ||
          v.nameTe.toLowerCase().includes(trimmed) ||
          v.category.toLowerCase().includes(trimmed)
      )
    : vegetables.slice(0, 6);

  useEffect(() => {
    function handleOutside(e) {
      if (wrapperRef.current && !wrapperRef.current.contains(e.target)) {
        setOpen(false);
      }
    }
    document.addEventListener('mousedown', handleOutside);
    return () => document.removeEventListener('mousedown', handleOutside);
  }, []);

  const goToVeg = (vegId) => {
    setOpen(false);
    setQuery('');
    navigate(`/compare/${vegId}`);
  };

  const handleKeyDown = (e) => {
    if (!open && (e.key === 'ArrowDown' || e.key === 'Enter')) {
      setOpen(true);
      return;
    }
    if (e.key === 'Escape') {
      setOpen(false);
      return;
    }
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      setActiveIndex((prev) => Math.min(prev + 1, suggestions.length - 1));
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      setActiveIndex((prev) => Math.max(prev - 1, 0));
    } else if (e.key === 'Enter') {
      e.preventDefault();
      if (activeIndex >= 0 && suggestions[activeIndex]) {
        goToVeg(suggestions[activeIndex].id);
      } else if (suggestions.length > 0) {
        goToVeg(suggestions[0].id);
      }
    }
  };

  return (
    <div ref={wrapperRef} className={`relative w-full ${className}`}>
      <label htmlFor="hero-veg-search" className="sr-only">
        {t.hero.searchPlaceholder}
      </label>
      <div className="relative flex items-center">
        <Search
          className="w-5 h-5 text-slate-400 absolute left-4 pointer-events-none"
          aria-hidden="true"
        />
        <input
          id="hero-veg-search"
          type="search"
          value={query}
          onFocus={() => setOpen(true)}
          onChange={(e) => {
            setQuery(e.target.value);
            setOpen(true);
            setActiveIndex(-1);
          }}
          onKeyDown={handleKeyDown}
          placeholder={t.hero.searchPlaceholder}
          role="combobox"
          aria-expanded={open}
          aria-autocomplete="list"
          aria-controls="veg-search-suggestions"
          className="w-full pl-12 pr-4 py-3.5 rounded-2xl bg-white border border-slate-200 text-slate-900 placeholder:text-slate-400 shadow-md focus:outline-none focus:ring-2 focus:ring-emerald-500 focus:border-emerald-500 text-base"
        />
      </div>

      {open && (
        <ul
          id="veg-search-suggestions"
          role="listbox"
          className="absolute left-0 right-0 mt-2 bg-white rounded-2xl border border-slate-200 shadow-xl overflow-hidden z-30 max-h-80 overflow-y-auto"
        >
          {suggestions.length === 0 ? (
            <li className="px-4 py-3 text-sm text-slate-500">{t.hero.noSearchResults}</li>
          ) : (
            suggestions.map((veg, idx) => (
              <li key={veg.id} role="option" aria-selected={idx === activeIndex}>
                <button
                  type="button"
                  onClick={() => goToVeg(veg.id)}
                  className={`w-full flex items-center justify-between px-4 py-2.5 text-left transition-colors cursor-pointer ${
                    idx === activeIndex ? 'bg-emerald-50' : 'hover:bg-slate-50'
                  }`}
                >
                  <div className="flex items-center gap-3 min-w-0">
                    <img
                      src={veg.image}
                      alt={`${veg.nameEn} (${veg.nameTe})`}
                      className="w-10 h-10 rounded-xl object-cover shrink-0 border border-slate-100"
                    />
                    <div className="min-w-0">
                      <p className="font-semibold text-slate-900 text-sm truncate">
                        {language === 'te' ? veg.nameTe : veg.nameEn}
                      </p>
                      <p className="text-xs text-slate-500 font-telugu truncate">
                        {language === 'te' ? veg.nameEn : veg.nameTe}
                      </p>
                    </div>
                  </div>
                  <ArrowRight className="w-4 h-4 text-emerald-600 shrink-0" aria-hidden="true" />
                </button>
              </li>
            ))
          )}
        </ul>
      )}
    </div>
  );
}
