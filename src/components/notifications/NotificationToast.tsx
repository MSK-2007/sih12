import React from 'react';
import { Link } from 'react-router-dom';
import { AppNotification } from '../../types/notifications';
import { ShieldAlert, AlertTriangle, X, ArrowRight } from 'lucide-react';

interface Props {
  notification: AppNotification | null;
  onDismiss: () => void;
}

export const NotificationToast: React.FC<Props> = ({ notification, onDismiss }) => {
  if (!notification) return null;

  const isCritical = notification.severity === 'CRITICAL';
  const isWarning = notification.severity === 'WARNING';

  // Only surface toasts for CRITICAL and WARNING events
  if (!isCritical && !isWarning) return null;

  return (
    <div className="fixed bottom-5 right-5 z-[2200] max-w-sm w-full animate-scale-in">
      <div
        className={`p-4 rounded-2xl border shadow-2xl space-y-2.5 bg-[#141418] ${
          isCritical
            ? 'border-red-500/40 text-red-100'
            : 'border-amber-500/35 text-amber-100'
        }`}
      >
        <div className="flex items-start justify-between gap-3">
          <div className="flex items-center gap-2.5">
            {isCritical ? (
              <ShieldAlert className="w-4 h-4 text-red-400 animate-pulse shrink-0" />
            ) : (
              <AlertTriangle className="w-4 h-4 text-amber-400 shrink-0" />
            )}
            <h4 className={`font-mono text-[11px] uppercase tracking-wider font-semibold ${isCritical ? 'text-red-400' : 'text-amber-300'}`}>
              {notification.title}
            </h4>
          </div>

          <button onClick={onDismiss} className="text-zinc-400 hover:text-white p-0.5 rounded-full transition">
            <X className="w-4 h-4" />
          </button>
        </div>

        <p className="text-xs text-zinc-300 leading-relaxed">{notification.message}</p>

        {notification.actionUrl && (
          <div className="pt-1 flex items-center justify-end">
            <Link
              to={notification.actionUrl}
              onClick={onDismiss}
              className="editorial-btn-secondary px-3.5 py-1.5 text-[10px] inline-flex items-center gap-1.5"
            >
              {notification.actionLabel || 'Open'}
              <ArrowRight className="w-3 h-3" />
            </Link>
          </div>
        )}
      </div>
    </div>
  );
};
