import React, { useEffect, useState } from 'react';
import { Link } from 'react-router-dom';
import { missingPath } from './path';

const WAIT = { type: 70, erase: 32, hold: 1300 };

/**
 * 3 · The sentence that loses its word: the home page's sentence, its place of work typed and erased a few times
 * (things that don't exist), then left blank, and the second line says what does.
 */
export const LostWord: React.FC = () => {
  const path = missingPath();
  const words = [`a page called ${path}`, 'a company that isn’t there', 'nowhere in particular'];
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  const [shown, setShown] = useState('');
  const [done, setDone] = useState(reduced);

  useEffect(() => {
    if (reduced) return;
    let cancelled = false;
    const sleep = (ms: number) => new Promise((resolve) => window.setTimeout(resolve, ms));
    (async () => {
      await sleep(700);
      for (const word of words) {
        for (let i = 1; i <= word.length && !cancelled; i += 1) {
          setShown(word.slice(0, i));
          await sleep(WAIT.type);
        }
        await sleep(WAIT.hold);
        for (let i = word.length; i >= 0 && !cancelled; i -= 1) {
          setShown(word.slice(0, i));
          await sleep(WAIT.erase);
        }
        await sleep(250);
      }
      if (!cancelled) setDone(true);
    })();
    return () => {
      cancelled = true;
    };
    // Once, as the page opens.
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="av-home-main nf nf3">
      <p className="av-kicker">404</p>
      <h1 className="av-statement nf3-sentence">
        I’m Federico, a research engineer at{' '}
        <span className="nf3-blank" data-done={done || undefined}>
          {done ? <span className="sr-only">a page that doesn’t exist</span> : shown}
          {!done && <span className="nf3-caret" aria-hidden="true" />}
        </span>
        .
      </h1>
      <p className="av-statement av-statement--second nf3-second" data-shown={done || undefined}>
        That page doesn’t exist. Here’s what does:{' '}
        <Link to="/work" className="av-link">
          my work
        </Link>
        ,{' '}
        <Link to="/films" className="av-link">
          my film list
        </Link>{' '}
        and{' '}
        <Link to="/cv" className="av-link">
          my CV
        </Link>
        .
      </p>
    </main>
  );
};
