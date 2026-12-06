import { useState } from 'react';
import { Link, NavLink } from 'react-router-dom';
import { Menu, X, Sprout, ShoppingBasket } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';
import LanguageToggle from './LanguageToggle.jsx';
import AreaSelector from './AreaSelector.jsx';

export default function Navbar() {
  const { t, basket, setAiModalOpen } = useApp();
  const [mobileOpen, setMobileOpen] = useState(false);

  const navItems = [
    { to: '/', label: t.nav.home, end: true },
    { to: '/vegetables', label: t.nav.vegetables },
    { to: '/owner', label: t.nav.owner },
    { to: '/register', label: t.nav.register },
    { to: '/about', label: t.nav.about },
  ];

  const linkClass = ({ isActive }) =>
    `px-3 py-2 rounded-xl text-sm font-semibold transition-colors ${
      isActive
        ? 'bg-emerald-50 text-emerald-700'
        : 'text-slate-700 hover:bg-slate-100 hover:text-slate-900'
    }`;

  return (
    <header className="sticky top-0 z-40 bg-white/95 backdrop-blur border-b border-slate-200 shadow-xs">
      <nav
        aria-label="Primary Navigation"
        className="max-w-7xl mx-auto px-3 sm:px-6 lg:px-8"
      >
        <div className="flex items-center justify-between h-16 gap-2">
          <Link
            to="/"
            className="flex items-center gap-2 shrink-0 focus:outline-none focus:ring-2 focus:ring-emerald-500 rounded-xl p-1"
          >
            <span className="w-9 h-9 rounded-xl bg-emerald-600 text-white flex items-center justify-center shadow-xs">
              <Sprout className="w-5 h-5" aria-hidden="true" />
            </span>
            <span className="font-extrabold text-lg sm:text-xl tracking-tight text-slate-900">
              {t.brand}
            </span>
          </Link>

          <div className="hidden lg:flex items-center gap-1">
            {navItems.map((item) => (
              <NavLink key={item.to} to={item.to} end={item.end} className={linkClass}>
                {item.label}
              </NavLink>
            ))}
          </div>

          <div className="flex items-center gap-2">
            <div className="hidden sm:block">
              <AreaSelector id="navbar-area-select" />
            </div>

            <LanguageToggle />

            <button
              type="button"
              onClick={() => setAiModalOpen(true)}
              aria-label={`${t.nav.basket} (${basket.length})`}
              className="relative inline-flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 transition-colors cursor-pointer"
            >
              <ShoppingBasket className="w-4 h-4" aria-hidden="true" />
              <span className="hidden md:inline">{t.nav.basket}</span>
              <span className="inline-flex items-center justify-center min-w-5 h-5 px-1 rounded-full bg-white text-emerald-700 text-xs font-bold">
                {basket.length}
              </span>
            </button>

            <button
              type="button"
              onClick={() => setMobileOpen((prev) => !prev)}
              aria-expanded={mobileOpen}
              aria-label="Toggle navigation menu"
              className="lg:hidden p-2 rounded-xl text-slate-700 hover:bg-slate-100 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
            >
              {mobileOpen ? (
                <X className="w-5 h-5" aria-hidden="true" />
              ) : (
                <Menu className="w-5 h-5" aria-hidden="true" />
              )}
            </button>
          </div>
        </div>

        {/* Mobile Drawer */}
        {mobileOpen && (
          <div className="lg:hidden pb-4 pt-2 border-t border-slate-100 space-y-3 animate-fade-in">
            <div className="sm:hidden">
              <AreaSelector id="mobile-area-select" />
            </div>
            <div className="flex flex-col gap-1">
              {navItems.map((item) => (
                <NavLink
                  key={item.to}
                  to={item.to}
                  end={item.end}
                  onClick={() => setMobileOpen(false)}
                  className={linkClass}
                >
                  {item.label}
                </NavLink>
              ))}
            </div>
          </div>
        )}
      </nav>
    </header>
  );
}
