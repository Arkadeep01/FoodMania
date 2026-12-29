import React, { useState } from 'react';

interface DishImageProps {
  src: string;
  alt: string;
  className?: string;
}

export const DishImage: React.FC<DishImageProps> = ({ src, alt, className = '' }) => {
  const [failed, setFailed] = useState(false);

  if (failed || !src) {
    return (
      <div
        className={`flex flex-col items-center justify-center bg-gradient-to-br from-charcoal-surface via-espresso-elevated to-primary-container/25 text-warm-stone-muted p-3 text-center ${className}`}
        aria-label={alt}
      >
        <span className="material-symbols-outlined text-[28px] text-primary/70 mb-1">
          restaurant
        </span>
        <span className="text-[11px] font-medium line-clamp-2 max-w-[140px]">{alt}</span>
      </div>
    );
  }

  return (
    <img
      src={src}
      alt={alt}
      referrerPolicy="no-referrer"
      loading="lazy"
      onError={() => setFailed(true)}
      className={className}
    />
  );
};
