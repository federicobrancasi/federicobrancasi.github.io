import React from 'react';
import { useSearchParams } from 'react-router-dom';
import './variants.css';

/**
 * A small floating switcher for the lab: Now · 1 · 2 … picks a variation of a page section, kept in the address
 * (?v=2 or ?p=3), so each one can be linked and reloaded.
 */
export const VariantSwitcher: React.FC<{ param: string; label: string; count: number; names: string[] }> = ({
  param,
  label,
  count,
  names,
}) => {
  const [params, setParams] = useSearchParams();
  const current = Number(params.get(param)) || 0;
  const pick = (value: number) => {
    const next = new URLSearchParams(params);
    if (value) {
      next.set(param, String(value));
    } else {
      next.delete(param);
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
          title={value ? names[value - 1] : 'As it is now'}
          onClick={() => pick(value)}
        >
          {value || 'Now'}
        </button>
      ))}
      <span className="avv-name">{current ? names[current - 1] : 'As it is now'}</span>
    </nav>
  );
};
