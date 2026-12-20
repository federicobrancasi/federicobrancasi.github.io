import React, { Suspense, lazy, useEffect, useRef } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './site/pages/Home';

// The 3D badges and films (three.js, Rapier physics) only load on the pages that show them.
const Work = lazy(() => import('./site/pages/Work'));
const Films = lazy(() => import('./site/pages/Films'));
const Cv = lazy(() => import('./site/pages/Cv'));
const Help = lazy(() => import('./site/pages/Help'));
const Project = lazy(() => import('./site/pages/Project'));
const NotFound = lazy(() => import('./site/pages/NotFound'));

/** The page's colors while its code loads. */
const Loading: React.FC = () => <div className="av" />;

/** An old address, sent on to where its page is now, with its query (?badge=…) kept. */
const Moved: React.FC<{ to: string; hash?: string }> = ({ to, hash }) => {
  const { search, hash: current } = useLocation();
  return <Navigate replace to={{ pathname: to, search, hash: hash ?? current }} />;
};

const MOVED: [string, string, string?][] = [
  ['/about', '/'],
  ['/resume', '/cv'],
  ['/projects', '/work', '#projects'],
  ['/badges', '/work'],
  ['/movies', '/films'],
  ['/movies-preview', '/films'],
  ['/lab', '/'],
  ['/lab/a1', '/'],
  ['/lab/a1/work', '/work'],
  ['/lab/a1/films', '/films'],
  ['/lab/a1/cv', '/cv'],
];

/**
 * GoatCounter (index.html) counts the page a visit lands on, with the site it came from. Pages opened inside the site
 * are counted here, with the previous page as their referrer, so one visit from ChatGPT doesn't count as several.
 */
const PageViews: React.FC = () => {
  const { pathname, search } = useLocation();
  const previous = useRef<string | null>(null);
  useEffect(() => {
    const path = pathname + search;
    const from = previous.current;
    previous.current = path;
    if (from !== null && from !== path) window.goatcounter?.count?.({ path, referrer: window.location.origin + from });
  }, [pathname, search]);
  return null;
};

const App: React.FC = () => (
  <BrowserRouter>
    <PageViews />
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/work/:slug" element={<Project />} />
        <Route path="/films" element={<Films />} />
        <Route path="/cv" element={<Cv />} />
        <Route path="/help" element={<Help />} />
        {MOVED.map(([from, to, hash]) => (
          <Route key={from} path={from} element={<Moved to={to} hash={hash} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
