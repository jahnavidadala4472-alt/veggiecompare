import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useApp } from '../context/AppContext.jsx';

export default function Toast() {
  const { toast, dismissToast } = useApp();

  if (!toast) return null;

  const styles = {
    success: 'bg-emerald-700 text-white border-emerald-600',
    error: 'bg-red-700 text-white border-red-600',
    info: 'bg-slate-800 text-white border-slate-700',
  };

  const Icon =
    toast.type === 'error'
      ? AlertCircle
      : toast.type === 'info'
        ? Info
        : CheckCircle2;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-5 right-4 left-4 sm:left-auto sm:w-96 z-50 animate-toast-in"
    >
      <div
        className={`flex items-center justify-between gap-3 px-4 py-3 rounded-2xl shadow-lg border ${
          styles[toast.type] || styles.success
        }`}
      >
        <div className="flex items-center gap-2.5 min-w-0">
          <Icon className="w-5 h-5 shrink-0" aria-hidden="true" />
          <p className="text-sm font-medium leading-snug">{toast.message}</p>
        </div>
        <button
          type="button"
          onClick={dismissToast}
          aria-label="Dismiss notification"
          className="p-1 rounded-lg hover:bg-white/15 focus:outline-none focus:ring-2 focus:ring-white cursor-pointer"
        >
          <X className="w-4 h-4" aria-hidden="true" />
        </button>
      </div>
    </div>
  );
}
