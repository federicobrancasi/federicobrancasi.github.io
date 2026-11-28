import React, { Suspense, lazy } from 'react';
import { BrowserRouter, Navigate, Route, Routes, useLocation } from 'react-router-dom';
import Home from './site/pages/Home';

// The 3D badges and films (three.js, Rapier physics) only load on the pages that show them.
const Work = lazy(() => import('./site/pages/Work'));
const Films = lazy(() => import('./site/pages/Films'));
const Cv = lazy(() => import('./site/pages/Cv'));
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

const App: React.FC = () => (
  <BrowserRouter>
    <Suspense fallback={<Loading />}>
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/work" element={<Work />} />
        <Route path="/films" element={<Films />} />
        <Route path="/cv" element={<Cv />} />
        {MOVED.map(([from, to, hash]) => (
          <Route key={from} path={from} element={<Moved to={to} hash={hash} />} />
        ))}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </Suspense>
  </BrowserRouter>
);

export default App;
