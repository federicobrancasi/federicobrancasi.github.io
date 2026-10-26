import { useEffect, type RefObject } from 'react';

/** Keeps the active chip of a sideways-scrolling bar in view, without moving the page. */
export function useFollowActive(bar: RefObject<HTMLElement | null>, key: string) {
  useEffect(() => {
    const element = bar.current;
    const active = element?.querySelector<HTMLElement>('[data-active]');
    if (!element || !active || element.scrollWidth <= element.clientWidth) return;
    const left = active.offsetLeft - (element.clientWidth - active.offsetWidth) / 2;
    element.scrollTo({ left: Math.max(0, left), behavior: 'smooth' });
  }, [bar, key]);
}
