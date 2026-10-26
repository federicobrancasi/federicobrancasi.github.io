import React, { useCallback, useState } from 'react';
import { AnimatePresence, motion } from 'motion/react';
import { AppleHelloEnglishEffect } from './AppleHelloEffect';
import './hello-intro.css';

/** The "hello", written out by hand, before the home page. A click skips it. */
export const HelloIntro: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [shown, setShown] = useState(true);
  const finish = useCallback(() => setShown(false), []);
  const afterHello = useCallback(() => window.setTimeout(finish, 250), [finish]);

  return (
    <AnimatePresence onExitComplete={onDone}>
      {shown && (
        <motion.div
          className="hello-intro"
          initial={{ opacity: 1 }}
          exit={{ opacity: 0 }}
          transition={{ duration: 0.45 }}
          onClick={finish}
          role="presentation"
        >
          <AppleHelloEnglishEffect className="hello-script" speed={1.2} onAnimationComplete={afterHello} />
        </motion.div>
      )}
    </AnimatePresence>
  );
};
