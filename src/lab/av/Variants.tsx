import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { readVariation } from './variation';
import './variants.css';

/**
 * A small floating switcher for the lab: Now · 1 · 2 … picks a variation of a page section, kept in the address
 * (?v=2 or ?p=3), so each one can be linked and reloaded. `fallback` is the one shown without the parameter;
 * `zero` names the 0 choice.
 */
export const VariantSwitcher: React.FC<{
  param: string;
  label: string;
  count: number;
  names: string[];
  fallback?: number;
  zero?: [string, string];
}> = ({ param, label, count, names, fallback = 0, zero = ['Now', 'As it is now'] }) => {
  const [params, setParams] = useSearchParams();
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
  return (
    <nav className="avv" aria-label={`${label} variations`}>
      <span className="avv-label">{label}</span>
      {Array.from({ length: count + 1 }, (_, value) => (
        <button
          key={value}
          type="button"
          aria-pressed={value === current}
          title={value ? names[value - 1] : zero[1]}
          onClick={() => pick(value)}
        >
          {value || zero[0]}
        </button>
      ))}
      <span className="avv-name">{current ? names[current - 1] : zero[1]}</span>
    </nav>
  );
};
