import { useApp } from '../context/AppContext.jsx';

export default function LanguageToggle() {
  const { language, setLanguage, t } = useApp();

  return (
    <div
      className="inline-flex items-center rounded-full bg-emerald-100/80 p-1 border border-emerald-200"
      role="group"
      aria-label={t.languageLabel}
    >
      <button
        type="button"
        onClick={() => setLanguage('en')}
        aria-pressed={language === 'en'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-colors cursor-pointer ${
          language === 'en'
            ? 'bg-emerald-600 text-white shadow-xs'
            : 'text-emerald-900 hover:bg-emerald-200/60'
        }`}
      >
        English
      </button>
      <button
        type="button"
        onClick={() => setLanguage('te')}
        aria-pressed={language === 'te'}
        className={`px-2.5 py-1 text-xs font-semibold rounded-full transition-colors font-telugu cursor-pointer ${
          language === 'te'
            ? 'bg-emerald-600 text-white shadow-xs'
            : 'text-emerald-900 hover:bg-emerald-200/60'
        }`}
      >
        తెలుగు
      </button>
    </div>
  );
}
