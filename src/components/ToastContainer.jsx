import React from 'react';
import { CheckCircle2, AlertCircle, Info, X } from 'lucide-react';
import { useSkillSwap } from '../context/SkillSwapContext.jsx';

export function ToastContainer() {
  const { toasts, dismissToast } = useSkillSwap();

  if (toasts.length === 0) return null;

  return (
    <div className="toast-stack" role="status" aria-live="polite">
      {toasts.map((toast) => {
        const Icon =
          toast.type === 'success'
            ? CheckCircle2
            : toast.type === 'error'
              ? AlertCircle
              : Info;

        const iconColor =
          toast.type === 'success'
            ? 'var(--success)'
            : toast.type === 'error'
              ? 'var(--red-bright)'
              : 'var(--info)';

        return (
          <div key={toast.id} className={`toast-item ${toast.type}`}>
            <div style={{ display: 'flex', gap: 10, alignItems: 'flex-start' }}>
              <Icon size={18} color={iconColor} style={{ marginTop: 2, flexShrink: 0 }} />
              <div>
                <div style={{ fontWeight: 700, fontSize: 13.5 }}>{toast.title}</div>
                <div style={{ fontSize: 13, color: 'var(--text-secondary)', marginTop: 2 }}>
                  {toast.message}
                </div>
              </div>
            </div>
            <button
              type="button"
              onClick={() => dismissToast(toast.id)}
              className="btn-ghost"
              aria-label="Dismiss notification"
              style={{ padding: 4, borderRadius: 6 }}
            >
              <X size={15} />
            </button>
          </div>
        );
      })}
    </div>
  );
}
