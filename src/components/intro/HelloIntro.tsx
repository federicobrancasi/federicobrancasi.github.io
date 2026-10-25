import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppleHelloEnglishEffect } from '@/components/AppleHelloEffect';
import './hello-intro.css';

export type HelloVariant = 'script' | 'typed' | 'curtain' | 'slab' | 'tiles';

const TYPED = 'hello';

/** "hello", typed in mono with a block cursor, while crosshairs draw in at the corners. */
const Typed: React.FC<{ onDone: () => void; meta: string }> = ({ onDone, meta }) => {
  const [count, setCount] = useState(0);
  useEffect(() => {
    if (count < TYPED.length) {
      const timer = window.setTimeout(() => setCount((value) => value + 1), count === 0 ? 420 : 120);
      return () => window.clearTimeout(timer);
    }
    const timer = window.setTimeout(onDone, 900);
    return () => window.clearTimeout(timer);
  }, [count, onDone]);
  return (
    <div className="hello-typed">
      {(['tl', 'tr', 'bl', 'br'] as const).map((corner) => (
        <span key={corner} className={`hello-cross hello-cross--${corner}`} />
      ))}
      <p className="hello-typed-line">
        <span className="hello-typed-prompt">&gt;</span>
        <span>{TYPED.slice(0, count)}</span>
        <span className="hello-typed-cursor" />
      </p>
      <p className="hello-typed-meta">{meta}</p>
    </div>
  );
};

/** "Hel" / "lo." in giant heavy type, block by block, then a red bar wipes the screen away. */
const Slab: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1500);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  return (
    <div className="hello-slab">
      <span className="hello-slab-line" style={{ '--i': 0 } as React.CSSProperties}>
        Hel
      </span>
      <span className="hello-slab-line" style={{ '--i': 1 } as React.CSSProperties}>
        lo.
      </span>
      <span className="hello-slab-bar" />
    </div>
  );
};

/** Rounded tiles assemble from the middle; the middle one says hello. */
const Tiles: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  useEffect(() => {
    const timer = window.setTimeout(onDone, 1700);
    return () => window.clearTimeout(timer);
  }, [onDone]);
  const order = [4, 2, 6, 1, 0, 3, 5, 7, 8];
  return (
    <div className="hello-tiles">
      {order.map((delay, index) => (
        <span
          key={index}
          className={index === 4 ? 'hello-tile hello-tile--word' : 'hello-tile'}
          style={{ '--i': delay } as React.CSSProperties}
        >
          {index === 4 ? 'hello' : null}
        </span>
      ))}
    </div>
  );
};

interface HelloIntroProps {
  variant: HelloVariant;
  onDone: () => void;
  /** The small line under the typed hello. */
  meta?: string;
}

/** The site's "hello" before the home page, in each design's own manner. */
export const HelloIntro: React.FC<HelloIntroProps> = ({ variant, onDone, meta = 'SHEET 01 / 04 · LOADING' }) => {
  const [phase, setPhase] = useState<'hello' | 'open' | 'gone'>('hello');
  const finish = useCallback(() => {
    if (variant === 'curtain') {
      setPhase('open');
      window.setTimeout(() => setPhase('gone'), 900);
    } else {
      setPhase('gone');
    }
  }, [variant]);
  const afterHello = useCallback(() => window.setTimeout(finish, 250), [finish]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {phase !== 'gone' && (
        <motion.div
          className={`hello-intro hello-intro--${variant}`}
          data-phase={phase}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: variant === 'curtain' ? 0.2 : 0.45 }}
          onClick={finish}
          role="presentation"
        >
          {variant === 'curtain' && (
            <>
              <span className="hello-bar hello-bar--top" />
              <span className="hello-bar hello-bar--bottom" />
            </>
          )}
          {variant === 'typed' ? (
            <Typed onDone={finish} meta={meta} />
          ) : variant === 'slab' ? (
            <Slab onDone={finish} />
          ) : variant === 'tiles' ? (
            <Tiles onDone={finish} />
          ) : (
            phase === 'hello' && (
              <AppleHelloEnglishEffect className="hello-script" speed={1.2} onAnimationComplete={afterHello} />
            )
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
