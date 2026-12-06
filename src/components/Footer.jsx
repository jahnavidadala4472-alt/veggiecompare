import { Link } from 'react-router-dom';
import { Sprout } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Footer() {
  const { t } = useApp();

  return (
    <footer className="bg-slate-900 text-slate-300 mt-14">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-10">
        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          <div>
            <Link to="/" className="inline-flex items-center gap-2 text-white font-bold text-lg mb-2">
              <span className="w-8 h-8 rounded-xl bg-emerald-600 flex items-center justify-center">
                <Sprout className="w-5 h-5 text-white" aria-hidden="true" />
              </span>
              <span>{t.brand}</span>
            </Link>
            <p className="text-sm text-slate-400 leading-relaxed max-w-sm">
              {t.footer.description}
            </p>
          </div>

          <div>
            <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
              {t.footer.quickLinks}
            </h2>
            <ul className="space-y-2 text-sm">
              <li>
                <Link to="/vegetables" className="hover:text-emerald-400 transition-colors">
                  {t.nav.vegetables}
                </Link>
              </li>
              <li>
                <Link to="/owner" className="hover:text-emerald-400 transition-colors">
                  {t.nav.owner}
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-emerald-400 transition-colors">
                  {t.nav.register}
                </Link>
              </li>
              <li>
                <Link to="/about" className="hover:text-emerald-400 transition-colors">
                  {t.nav.about}
                </Link>
              </li>
            </ul>
          </div>

          <div className="flex flex-col justify-between">
            <div>
              <h2 className="text-sm font-semibold text-white uppercase tracking-wider mb-3">
                VeggieCompare AI
              </h2>
              <p className="text-sm text-slate-400">{t.footer.builtWith}</p>
            </div>
            <p className="text-xs text-slate-500 mt-4">
              © {new Date().getFullYear()} VeggieCompare
            </p>
          </div>
        </div>
      </div>
    </footer>
  );
}
