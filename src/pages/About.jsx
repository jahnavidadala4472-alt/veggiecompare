import { useState } from 'react';
import { RefreshCw, Sparkles, Send } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function About() {
  const { t, showToast } = useApp();
  const [form, setForm] = useState({ name: '', contact: '', message: '' });
  const [error, setError] = useState('');

  const handleSubmit = (e) => {
    e.preventDefault();
    if (!form.name.trim() || !form.contact.trim() || !form.message.trim()) {
      setError(t.about.contactError);
      return;
    }
    setError('');
    setForm({ name: '', contact: '', message: '' });
    showToast(t.about.contactSuccess, 'success');
  };

  return (
    <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8 space-y-8">
      <header className="space-y-2">
        <h1 className="text-2xl sm:text-3xl font-extrabold text-slate-900">{t.about.title}</h1>
        <p className="text-sm sm:text-base text-slate-600">{t.about.subtitle}</p>
      </header>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-5">
        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <RefreshCw className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.about.howPricesTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.about.howPricesBody}</p>
        </section>

        <section className="bg-white rounded-2xl border border-slate-200 p-5 shadow-xs space-y-2.5">
          <div className="w-10 h-10 rounded-xl bg-emerald-100 text-emerald-700 flex items-center justify-center">
            <Sparkles className="w-5 h-5" aria-hidden="true" />
          </div>
          <h2 className="text-lg font-bold text-slate-900">{t.about.howAiTitle}</h2>
          <p className="text-sm text-slate-600 leading-relaxed">{t.about.howAiBody}</p>
        </section>
      </div>

      {/* Contact Form */}
      <section className="bg-white rounded-2xl border border-slate-200 p-5 sm:p-7 shadow-sm space-y-4">
        <h2 className="text-xl font-bold text-slate-900">{t.about.contactTitle}</h2>
        {error && (
          <p role="alert" className="text-xs text-red-700 bg-red-50 p-3 rounded-xl">
            {error}
          </p>
        )}

        <form onSubmit={handleSubmit} noValidate className="space-y-4">
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <label htmlFor="contact-name" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.about.contactName}
              </label>
              <input
                id="contact-name"
                type="text"
                value={form.name}
                onChange={(e) => setForm({ ...form, name: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
            <div>
              <label htmlFor="contact-info" className="block text-xs font-semibold text-slate-700 mb-1">
                {t.about.contactEmail}
              </label>
              <input
                id="contact-info"
                type="text"
                value={form.contact}
                onChange={(e) => setForm({ ...form, contact: e.target.value })}
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
              />
            </div>
          </div>

          <div>
            <label htmlFor="contact-msg" className="block text-xs font-semibold text-slate-700 mb-1">
              {t.about.contactMessage}
            </label>
            <textarea
              id="contact-msg"
              rows={4}
              value={form.message}
              onChange={(e) => setForm({ ...form, message: e.target.value })}
              className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm focus:outline-none focus:ring-2 focus:ring-emerald-500"
            />
          </div>

          <button
            type="submit"
            className="inline-flex items-center gap-2 px-5 py-2.5 rounded-xl bg-emerald-600 text-white text-sm font-semibold hover:bg-emerald-700 focus:outline-none focus:ring-2 focus:ring-emerald-500 cursor-pointer"
          >
            <Send className="w-4 h-4" aria-hidden="true" />
            <span>{t.about.sendMessage}</span>
          </button>
        </form>
      </section>
    </div>
  );
}
