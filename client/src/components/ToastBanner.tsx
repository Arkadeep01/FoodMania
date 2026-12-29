import React from 'react';
import { useAppState } from '../hooks/useAppHooks';

export const ToastBanner: React.FC = () => {
  const { toastMessage, dismissToast } = useAppState();

  if (!toastMessage) return null;

  return (
    <div
      role="status"
      aria-live="polite"
      className="fixed bottom-20 lg:bottom-6 right-4 lg:right-6 z-50 max-w-sm bg-espresso-elevated text-warm-off-white px-4 py-3 rounded-xl shadow-editorial-elevated flex items-center gap-3 border border-warm-border animate-[fadeIn_0.18s_ease-out]"
    >
      <span className="material-symbols-outlined text-secondary text-[20px] shrink-0">
        check_circle
      </span>
      <span className="text-xs font-bold leading-snug">{toastMessage}</span>
      <button
        type="button"
        onClick={dismissToast}
        aria-label="Dismiss notification"
        className="ml-auto text-warm-stone-muted hover:text-warm-off-white transition-colors cursor-pointer"
      >
        <span className="material-symbols-outlined text-[16px]">close</span>
      </button>
    </div>
  );
};
