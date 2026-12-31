import React from 'react';
import { Link } from 'react-router-dom';
import type { MenuItem } from '../types';
import { formatINR } from '../../services/tastyService';
import { DishImage } from './DishImage';

interface DishCardProps {
  item: MenuItem;
  qty: number;
  onAdd: (item: MenuItem) => void;
  onUpdateQty: (id: string, delta: number) => void;
  variant?: 'home' | 'menu';
}

export const DishCard: React.FC<DishCardProps> = ({
  item,
  qty,
  onAdd,
  onUpdateQty,
  variant = 'menu',
}) => {
  const isHome = variant === 'home';

  return (
    <article className="group bg-charcoal-surface border border-warm-border rounded-2xl overflow-hidden shadow-editorial-card hover:shadow-editorial-card-hover hover:border-warm-stone-muted/25 transition-all duration-200 flex flex-col">
      <Link
        to={`/menu/${item.id}`}
        className={`relative block overflow-hidden bg-espresso-canvas ${
          isHome ? 'aspect-[16/11]' : 'aspect-[4/3]'
        }`}
      >
        <DishImage
          src={item.image}
          alt={item.name}
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        <div className="absolute top-3 left-3 flex items-center gap-1.5 px-2.5 py-1 rounded-full bg-espresso-canvas/85 border border-warm-border backdrop-blur-sm">
          <span
            className={`w-2 h-2 rounded-full ${item.diet === 'veg' ? 'bg-tertiary' : 'bg-primary-container'}`}
          />
          <span className="text-[11px] text-warm-off-white uppercase font-bold">
            {item.diet === 'veg' ? 'Veg' : 'Non-Veg'}
          </span>
        </div>
        <div className="absolute top-3 right-3 flex items-center gap-1 px-2.5 py-1 rounded-full bg-espresso-canvas/85 border border-warm-border backdrop-blur-sm text-secondary font-bold text-xs tabular-nums">
          <span className="material-symbols-outlined material-symbols-filled text-[14px] text-secondary">
            star
          </span>
          <span>{item.rating.toFixed(1)}</span>
        </div>
      </Link>

      <div className="p-5 flex-1 flex flex-col justify-between">
        <div>
          <div className="flex items-center justify-between text-warm-stone-muted text-xs mb-1.5">
            <span className="inline-flex items-center gap-1 tabular-nums">
              <span className="material-symbols-outlined text-[14px]">schedule</span>
              {item.prepTime}
            </span>
            <span>{item.spiceLabel}</span>
          </div>
          <Link to={`/menu/${item.id}`} className="block group/title">
            <h3 className="font-serif text-lg font-semibold text-warm-off-white group-hover/title:text-primary transition-colors leading-tight mb-2">
              {item.name}
            </h3>
          </Link>
          <p className="text-xs text-warm-stone-muted line-clamp-2 mb-4">{item.description}</p>
        </div>

        <div className="flex items-center justify-between pt-2 border-t border-warm-border/60">
          <span className="text-lg font-bold text-warm-off-white tabular-nums">
            {formatINR(item.price)}
          </span>
          {qty === 0 ? (
            <button
              type="button"
              onClick={() => onAdd(item)}
              className="inline-flex items-center gap-1 px-3.5 py-2 rounded-full bg-primary-container text-white text-xs font-semibold hover:bg-[#d63333] transition-colors shadow-[0_4px_12px_-2px_rgba(201,42,42,0.4)] cursor-pointer"
            >
              <span className="material-symbols-outlined text-[16px]">add</span>
              <span>Add</span>
            </button>
          ) : (
            <div className="inline-flex items-center gap-2 px-2.5 py-1 rounded-full bg-espresso-elevated border border-warm-border">
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, -1)}
                aria-label={`Decrease quantity of ${item.name}`}
                className="w-6 h-6 rounded-full bg-charcoal-surface border border-warm-border text-primary flex items-center justify-center hover:bg-surface-container-high transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">remove</span>
              </button>
              <span className="text-xs font-bold min-w-[14px] text-center text-warm-off-white tabular-nums">
                {qty}
              </span>
              <button
                type="button"
                onClick={() => onUpdateQty(item.id, 1)}
                aria-label={`Increase quantity of ${item.name}`}
                className="w-6 h-6 rounded-full bg-primary-container text-white flex items-center justify-center hover:bg-[#d63333] transition-colors cursor-pointer"
              >
                <span className="material-symbols-outlined text-[15px]">add</span>
              </button>
            </div>
          )}
        </div>
      </div>
    </article>
  );
};
