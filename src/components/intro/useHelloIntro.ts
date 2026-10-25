import { useCallback, useEffect, useState } from 'react';
import { useReducedMotion } from 'motion/react';

/**
 * Whether the intro plays: once per visit (per `key`), or always with ?intro in the address. Never with reduced
 * motion.
 */
export function useHelloIntro(key: string): [boolean, () => void] {
  const reducedMotion = useReducedMotion();
  const [show, setShow] = useState(() => {
    const forced = new URLSearchParams(window.location.search).has('intro');
    try {
      return forced || !sessionStorage.getItem(key);
    } catch {
      return true;
    }
  });
  useEffect(() => {
    try {
      sessionStorage.setItem(key, '1');
    } catch {
      // Private mode: it plays on every visit.
    }
  }, [key]);
  const done = useCallback(() => setShow(false), []);
  return [show && !reducedMotion, done];
}
