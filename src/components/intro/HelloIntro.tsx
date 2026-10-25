import React, { useCallback, useEffect, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppleHelloEnglishEffect } from '@/components/AppleHelloEffect';
import './hello-intro.css';

export type HelloVariant = 'script' | 'typed';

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

interface HelloIntroProps {
  variant: HelloVariant;
  onDone: () => void;
  /** The small line under the typed hello. */
  meta?: string;
}

/** The site's "hello" before the home page, in each design's own manner. */
export const HelloIntro: React.FC<HelloIntroProps> = ({ variant, onDone, meta = 'SHEET 01 / 04 · LOADING' }) => {
  const [shown, setShown] = useState(true);
  const finish = useCallback(() => setShown(false), []);
  const afterHello = useCallback(() => window.setTimeout(finish, 250), [finish]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {shown && (
        <motion.div
          className={`hello-intro hello-intro--${variant}`}
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          onClick={finish}
          role="presentation"
        >
          {variant === 'typed' ? (
            <Typed onDone={finish} meta={meta} />
          ) : (
            <AppleHelloEnglishEffect className="hello-script" speed={1.2} onAnimationComplete={afterHello} />
          )}
        </motion.div>
      )}
    </AnimatePresence>
  );
};
