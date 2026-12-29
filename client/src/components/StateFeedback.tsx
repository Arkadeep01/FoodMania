import React from 'react';

export const LoadingGridSkeleton: React.FC<{ count?: number }> = ({ count = 6 }) => (
  <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6 animate-pulse" aria-busy="true">
    {Array.from({ length: count }).map((_, idx) => (
      <div
        key={idx}
        className="bg-charcoal-surface rounded-2xl overflow-hidden border border-warm-border"
      >
        <div className="aspect-[4/3] bg-espresso-elevated" />
        <div className="p-5 space-y-3">
          <div className="h-3 w-1/3 bg-espresso-elevated rounded" />
          <div className="h-5 w-3/4 bg-espresso-elevated rounded" />
          <div className="h-3 w-full bg-espresso-canvas rounded" />
          <div className="flex justify-between items-center pt-2">
            <div className="h-5 w-16 bg-espresso-elevated rounded" />
            <div className="h-8 w-20 bg-espresso-elevated rounded-full" />
          </div>
        </div>
      </div>
    ))}
  </div>
);

export const EmptyStateCard: React.FC<{
  icon?: string;
  title: string;
  description: string;
  actionLabel?: string;
  onAction?: () => void;
}> = ({ icon = 'search_off', title, description, actionLabel, onAction }) => (
  <div className="bg-charcoal-surface rounded-3xl p-12 text-center shadow-[0_4px_20px_-2px_rgba(0,0,0,0.35)] border border-warm-border">
    <span className="material-symbols-outlined text-[42px] text-warm-stone-muted/50 mb-3">
      {icon}
    </span>
    <h3 className="font-serif text-xl font-semibold text-warm-off-white mb-1">{title}</h3>
    <p className="text-sm text-warm-stone-muted mb-5 max-w-md mx-auto">{description}</p>
    {actionLabel && onAction && (
      <button
        type="button"
        onClick={onAction}
        className="px-5 py-2.5 rounded-full bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] transition-colors cursor-pointer"
      >
        {actionLabel}
      </button>
    )}
  </div>
);

export const ErrorRetryCard: React.FC<{
  message: string;
  onRetry: () => void;
}> = ({ message, onRetry }) => (
  <div className="bg-error-container/30 border border-error/25 rounded-3xl p-8 text-center space-y-3">
    <span className="material-symbols-outlined text-[36px] text-error">error_outline</span>
    <h3 className="font-serif text-lg font-bold text-warm-off-white">Something went wrong</h3>
    <p className="text-xs text-warm-stone-muted max-w-sm mx-auto">{message}</p>
    <button
      type="button"
      onClick={onRetry}
      className="px-5 py-2 rounded-full bg-primary-container text-white text-xs font-bold hover:bg-[#d63333] cursor-pointer"
    >
      Retry
    </button>
  </div>
);
