import { prefersReducedMotion } from './util';

/**
 * What one mounted page owns: its root element, its listeners and timers, and what to undo when it goes. Everything
 * the engine starts goes through a scope, so leaving the page stops all of it.
 */
export interface Scope {
  readonly root: HTMLElement;
  /** Aborted on dispose: every addEventListener gets it. */
  readonly signal: AbortSignal;
  /** Whether motion is to be kept down, as it was when the page opened. */
  readonly reduced: boolean;
  readonly disposed: boolean;
  /** The first element in the page matching `selector`. */
  $<T extends Element = HTMLElement>(selector: string): T;
  timeout(callback: () => void, ms: number): number;
  clearTimeout(id: number): void;
  /** Runs `callback` once the browser is idle (with the time left), or soon where it can't tell (without). */
  idle(callback: (deadline?: IdleDeadline) => void): void;
  /** Runs `cleanup` on dispose, the latest first. */
  defer(cleanup: () => void): void;
}

export interface OwnedScope extends Scope {
  dispose(): void;
}

export function createScope(root: HTMLElement): OwnedScope {
  const controller = new AbortController();
  const timeouts = new Set<number>();
  const idles = new Set<number>();
  const cleanups: (() => void)[] = [];
  let disposed = false;

  const scope: OwnedScope = {
    root,
    signal: controller.signal,
    reduced: prefersReducedMotion(),
    get disposed() {
      return disposed;
    },
    $: <T extends Element = HTMLElement>(selector: string) => root.querySelector(selector) as T,
    timeout(callback, ms) {
      const id = window.setTimeout(() => {
        timeouts.delete(id);
        callback();
      }, ms);
      timeouts.add(id);
      return id;
    },
    clearTimeout(id) {
      window.clearTimeout(id);
      timeouts.delete(id);
    },
    idle(callback) {
      if (disposed) {
        return;
      }
      if (typeof window.requestIdleCallback !== 'function') {
        scope.timeout(() => callback(), 120);
        return;
      }
      const id = window.requestIdleCallback((deadline) => {
        idles.delete(id);
        callback(deadline);
      });
      idles.add(id);
    },
    defer(cleanup) {
      cleanups.push(cleanup);
    },
    dispose() {
      if (disposed) {
        return;
      }
      disposed = true;
      controller.abort();
      timeouts.forEach((id) => window.clearTimeout(id));
      idles.forEach((id) => window.cancelIdleCallback(id));
      timeouts.clear();
      idles.clear();
      while (cleanups.length) {
        try {
          cleanups.pop()();
        } catch (error) {
          console.error(error);
        }
      }
    },
  };
  return scope;
}
