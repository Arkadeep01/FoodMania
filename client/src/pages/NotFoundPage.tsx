import React from 'react';
import { Link } from 'react-router-dom';

export const NotFoundPage: React.FC = () => {
  return (
    <div className="min-h-[75vh] flex items-center justify-center px-5 pt-24 pb-20">
      <div className="max-w-lg w-full bg-charcoal-surface border border-warm-border rounded-3xl p-10 text-center shadow-editorial-elevated space-y-5">
        <div className="w-16 h-16 rounded-2xl bg-primary/15 border border-primary/25 text-primary flex items-center justify-center mx-auto">
          <span className="material-symbols-outlined text-[34px]">explore_off</span>
        </div>
        <div className="space-y-2">
          <p className="text-xs font-bold uppercase tracking-widest text-secondary tabular-nums">
            404 · Table Not Found
          </p>
          <h1 className="font-serif text-3xl font-bold text-warm-off-white">
            This Page Isn&apos;t on Tonight&apos;s Menu
          </h1>
          <p className="text-sm text-warm-stone-muted leading-relaxed">
            The route you requested doesn&apos;t exist or has moved to a new table. Let&apos;s guide
            you back to our kitchen.
          </p>
        </div>
        <div className="flex flex-wrap items-center justify-center gap-3 pt-2">
          <Link
            to="/"
            className="px-6 py-3 rounded-full bg-primary-container hover:bg-[#d63333] text-white text-sm font-bold shadow-[0_6px_18px_-4px_rgba(201,42,42,0.45)] transition-colors"
          >
            Back to Home
          </Link>
          <Link
            to="/menu"
            className="px-6 py-3 rounded-full bg-espresso-elevated border border-warm-border hover:bg-surface-container-high text-warm-off-white text-sm font-semibold transition-colors"
          >
            Browse Menu
          </Link>
        </div>
      </div>
    </div>
  );
};
