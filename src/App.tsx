import React, { Suspense, lazy } from 'react';
import { Toaster } from "@/components/ui/toaster";
import { Toaster as Sonner } from "@/components/ui/sonner";
import { TooltipProvider } from "@/components/ui/tooltip";
import { QueryClient, QueryClientProvider } from "@tanstack/react-query";
import { BrowserRouter, Routes, Route } from "react-router-dom";
import { ROUTES } from '@/constants';
import { getSiteTheme } from '@/lib/theme';
import Index from "./pages/Index";
import About from "./pages/About";
import Resume from "./pages/Resume";
import Projects from "./pages/Projects";
import Movies from "./pages/Movies";
import NotFound from "./pages/NotFound";
import SimpleTest from "./pages/SimpleTest";

// Lazy so the 3D stack (three.js + Rapier physics) only loads on the experimental badges page.
const Badges = lazy(() => import('./pages/Badges'));
// Lazy for the same reason: three.js and the films' engine only load on the unlisted 3D films page.
const MoviesPreview = lazy(() => import('./pages/MoviesPreview'));

/** The 3D films page's own dark or light, while its code loads. */
const MoviesPreviewLoading: React.FC = () => {
  const light = getSiteTheme() === 'light';
  return <div className={light ? 'min-h-screen bg-[#f5f4f0]' : 'min-h-screen bg-[#0a0a0a]'} />;
};

// Design explorations for the redesign, unlisted: each is a small site of its own (see src/lab).
const LabHub = lazy(() => import('./lab/LabHub'));
const LabA = lazy(() => import('./lab/a'));
const LabA1 = lazy(() => import('./lab/a1'));
const LabA1b = lazy(() => import('./lab/a1b'));
const LabA1c = lazy(() => import('./lab/a1c'));
const LabA1d = lazy(() => import('./lab/a1d'));
const LabA2 = lazy(() => import('./lab/a2'));
const LabA3 = lazy(() => import('./lab/a3'));
const LabB = lazy(() => import('./lab/b'));
const LabI = lazy(() => import('./lab/i'));
const LabJ = lazy(() => import('./lab/j'));
const LabK = lazy(() => import('./lab/k'));
const LabL = lazy(() => import('./lab/l'));
const LabM = lazy(() => import('./lab/m'));

const LabLoading: React.FC = () => (
  <div className={getSiteTheme() === 'light' ? 'min-h-screen bg-[#f5f4f0]' : 'min-h-screen bg-[#0a0a0a]'} />
);

const queryClient = new QueryClient({
  defaultOptions: {
    queries: {
      refetchOnWindowFocus: false,
      retry: 1,
    },
  },
});

const App: React.FC = () => (
  <QueryClientProvider client={queryClient}>
    <TooltipProvider>
      <Toaster />
      <Sonner />
      <BrowserRouter>
        <Routes>
          <Route path={ROUTES.HOME} element={<Index />} />
          <Route path={ROUTES.ABOUT} element={<About />} />
          <Route path={ROUTES.RESUME} element={<Resume />} />
          <Route path={ROUTES.PROJECTS} element={<Projects />} />
          <Route path={ROUTES.MOVIES} element={<Movies />} />
          <Route
            path={ROUTES.BADGES}
            element={
              <Suspense fallback={<div className="min-h-screen bg-[#BFBEB8]" />}>
                <Badges />
              </Suspense>
            }
          />
          <Route
            path={ROUTES.MOVIES_PREVIEW}
            element={
              <Suspense fallback={<MoviesPreviewLoading />}>
                <MoviesPreview />
              </Suspense>
            }
          />
          <Route path="/lab" element={<Suspense fallback={<LabLoading />}><LabHub /></Suspense>} />
          <Route path="/lab/a/*" element={<Suspense fallback={<LabLoading />}><LabA /></Suspense>} />
          <Route path="/lab/a1/*" element={<Suspense fallback={<LabLoading />}><LabA1 /></Suspense>} />
          <Route path="/lab/a1b/*" element={<Suspense fallback={<LabLoading />}><LabA1b /></Suspense>} />
          <Route path="/lab/a1c/*" element={<Suspense fallback={<LabLoading />}><LabA1c /></Suspense>} />
          <Route path="/lab/a1d/*" element={<Suspense fallback={<LabLoading />}><LabA1d /></Suspense>} />
          <Route path="/lab/a2/*" element={<Suspense fallback={<LabLoading />}><LabA2 /></Suspense>} />
          <Route path="/lab/a3/*" element={<Suspense fallback={<LabLoading />}><LabA3 /></Suspense>} />
          <Route path="/lab/b/*" element={<Suspense fallback={<LabLoading />}><LabB /></Suspense>} />
          <Route path="/lab/i/*" element={<Suspense fallback={<LabLoading />}><LabI /></Suspense>} />
          <Route path="/lab/j/*" element={<Suspense fallback={<LabLoading />}><LabJ /></Suspense>} />
          <Route path="/lab/k/*" element={<Suspense fallback={<LabLoading />}><LabK /></Suspense>} />
          <Route path="/lab/l/*" element={<Suspense fallback={<LabLoading />}><LabL /></Suspense>} />
          <Route path="/lab/m/*" element={<Suspense fallback={<LabLoading />}><LabM /></Suspense>} />
          <Route path="/simple" element={<SimpleTest />} />
          <Route path="/test" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
