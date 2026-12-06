import { useApp } from '../context/AppContext.jsx';
import ShopForm from '../components/ShopForm.jsx';

export default function RegisterShop() {
  const { t } = useApp();

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-6">
      <header className="space-y-1">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">
          {t.register.title}
        </h1>
        <p className="text-sm text-slate-600">{t.register.subtitle}</p>
      </header>

      <ShopForm />
    </div>
  );
}
