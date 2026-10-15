import { N } from './films';
import { mod } from './util';

export interface Deck {
  /** The next film, never the one showing nor one that `usable` turns down; `current` itself if there's no other. */
  draw(current: number, usable?: (index: number) => boolean): number;
}

/** A shuffled deck of film indices: deals each once, in random order, then reshuffles. */
export function createDeck(indices: readonly number[]): Deck {
  let bag: number[] = [];
  const refill = () => {
    bag = [...indices];
    for (let i = bag.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [bag[i], bag[j]] = [bag[j], bag[i]];
    }
  };
  return {
    draw(current, usable = () => true) {
      for (let tries = 0; tries <= indices.length * 2; tries++) {
        if (!bag.length) {
          refill();
        }
        const pick = bag.pop();
        if (pick !== undefined && pick !== current && usable(pick)) {
          return pick;
        }
      }
      return current;
    },
  };
}

export interface ShuffleRun {
  /** Every animation frame: the position unwrapped (the film is position mod N), its speed in films a second, and the time from 0 to 1. */
  frame(position: number, speed: number, t: number): void;
  land(to: number): void;
}

export interface Shuffler {
  readonly running: boolean;
  start(from: number, to: number, run: ShuffleRun): void;
  cancel(): void;
}

/**
 * The shuffle's motion: a position that runs forward from the film `from` to the film `to`, round the collection at
 * least once, fast at first and then slowing to a stop like a roulette ball.
 */
export function createShuffler({ count = N, minSteps = 64 } = {}): Shuffler {
  let raf = 0;
  return {
    get running() {
      return raf !== 0;
    },
    start(from, to, { frame, land }) {
      cancelAnimationFrame(raf);
      let steps = mod(to - from, count);
      while (steps < minSteps) {
        steps += count;
      }
      const total = 2.1 + steps / 260;
      const start = performance.now();
      let last = from;
      let lastTime = start;
      const tick = (now: number) => {
        const t = Math.min(1, (now - start) / 1000 / total);
        const position = from + steps * (1 - Math.pow(1 - t, 4));
        const speed = (position - last) / Math.max(1e-3, (now - lastTime) / 1000);
        last = position;
        lastTime = now;
        raf = t < 1 ? requestAnimationFrame(tick) : 0;
        frame(position, speed, t);
        if (t >= 1) {
          land(mod(to, count));
        }
      };
      raf = requestAnimationFrame(tick);
    },
    cancel() {
      cancelAnimationFrame(raf);
      raf = 0;
    },
  };
}
