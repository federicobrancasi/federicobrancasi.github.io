import React, { useState } from 'react';
import { useSearchParams } from 'react-router-dom';
import { readVariation } from './variation';
import './variants.css';

/**
 * A small floating switcher for the lab: Now · 1 · 2 … picks a variation of a page section, kept in the address
 * (?v=2 or ?p=3), so each one can be linked and reloaded. On phones it folds into one small pill that opens a list. `fallback` is the one shown without the parameter;
 * `zero` names the 0 choice.
 */
export const VariantSwitcher: React.FC<{
  param: string;
  label: string;
  count: number;
  names: string[];
  fallback?: number;
  zero?: [string, string];
  className?: string;
}> = ({ param, label, count, names, fallback = 0, zero = ['Now', 'As it is now'], className }) => {
  const [params, setParams] = useSearchParams();
  const [open, setOpen] = useState(false);
  const current = readVariation(params, param, fallback);
  const pick = (value: number) => {
    const next = new URLSearchParams(params);
    if (value === fallback) {
      next.delete(param);
    } else {
      next.set(param, String(value));
    }
    setParams(next, { replace: true });
  };
  const name = (value: number) => (value ? names[value - 1] : zero[1]);
  return (
    <nav className={className ? `avv ${className}` : 'avv'} aria-label={`${label} variations`} data-open={open || undefined}>
      <button type="button" className="avv-toggle" aria-expanded={open} onClick={() => setOpen(!open)}>
        <span className="avv-toggle-label">{label}</span> {current || zero[0]} <span aria-hidden="true">{open ? '▴' : '▾'}</span>
      </button>
      <div className="avv-row">
        <span className="avv-label">{label}</span>
        {Array.from({ length: count + 1 }, (_, value) => (
          <button
            key={value}
            type="button"
            aria-pressed={value === current}
            title={name(value)}
            onClick={() => {
              pick(value);
              setOpen(false);
            }}
          >
            <span className="avv-num">{value || zero[0]}</span>
            <span className="avv-option-name">{name(value)}</span>
          </button>
        ))}
        <span className="avv-name">{name(current)}</span>
      </div>
    </nav>
  );
};
