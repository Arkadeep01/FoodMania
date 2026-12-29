import React from 'react';
import { useAppState } from '../hooks/useAppHooks';

interface ThemeToggleProps {
  variant?: 'segmented' | 'icon' | 'labeled';
  className?: string;
}

export const ThemeToggle: React.FC<ThemeToggleProps> = ({
  variant = 'segmented',
  className = '',
}) => {
  const { theme, setTheme, toggleTheme } = useAppState();

  if (variant === 'icon') {
    const isDark = theme === 'dark';
    return (
      <button
        type="button"
        onClick={toggleTheme}
        aria-label={isDark ? 'Switch to light theme' : 'Switch to dark theme'}
        title={isDark ? 'Switch to Light Mode' : 'Switch to Dark Mode'}
        className={`w-9 h-9 rounded-full bg-espresso-elevated border border-warm-border hover:bg-surface-container-high flex items-center justify-center text-warm-off-white transition-colors cursor-pointer shrink-0 ${className}`}
      >
        <span className="material-symbols-outlined text-[18px] text-secondary">
          {isDark ? 'light_mode' : 'dark_mode'}
        </span>
      </button>
    );
  }

  if (variant === 'labeled') {
    return (
      <div
        role="group"
        aria-label="Color theme"
        className={`inline-flex items-center p-1 rounded-full bg-espresso-canvas border border-warm-border ${className}`}
      >
        <button
          type="button"
          onClick={() => setTheme('light')}
          aria-pressed={theme === 'light'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            theme === 'light'
              ? 'bg-primary-container text-white shadow-xs'
              : 'text-warm-stone-muted hover:text-warm-off-white'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">light_mode</span>
          <span>Light</span>
        </button>
        <button
          type="button"
          onClick={() => setTheme('dark')}
          aria-pressed={theme === 'dark'}
          className={`inline-flex items-center gap-1.5 px-3 py-1.5 rounded-full text-xs font-semibold transition-all cursor-pointer whitespace-nowrap ${
            theme === 'dark'
              ? 'bg-primary-container text-white shadow-xs'
              : 'text-warm-stone-muted hover:text-warm-off-white'
          }`}
        >
          <span className="material-symbols-outlined text-[15px]">dark_mode</span>
          <span>Dark</span>
        </button>
      </div>
    );
  }

  return (
    <div
      role="group"
      aria-label="Color theme switcher"
      className={`inline-flex items-center p-0.5 rounded-full bg-espresso-elevated border border-warm-border shrink-0 ${className}`}
    >
      <button
        type="button"
        onClick={() => setTheme('light')}
        aria-label="Light theme"
        aria-pressed={theme === 'light'}
        title="Warm Culinary Light"
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          theme === 'light'
            ? 'bg-primary-container text-white shadow-xs'
            : 'text-warm-stone-muted hover:text-warm-off-white'
        }`}
      >
        <span className="material-symbols-outlined text-[15px]">light_mode</span>
      </button>
      <button
        type="button"
        onClick={() => setTheme('dark')}
        aria-label="Dark theme"
        aria-pressed={theme === 'dark'}
        title="Warm Culinary Dark"
        className={`w-7 h-7 rounded-full flex items-center justify-center transition-all cursor-pointer ${
          theme === 'dark'
            ? 'bg-primary-container text-white shadow-xs'
            : 'text-warm-stone-muted hover:text-warm-off-white'
        }`}
      >
        <span className="material-symbols-outlined text-[15px]">dark_mode</span>
      </button>
    </div>
  );
};
