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
const LabB = lazy(() => import('./lab/b'));
const LabD = lazy(() => import('./lab/d'));
const LabE = lazy(() => import('./lab/e'));
const LabF = lazy(() => import('./lab/f'));
const LabG = lazy(() => import('./lab/g'));
const LabH = lazy(() => import('./lab/h'));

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
          <Route path="/lab/b/*" element={<Suspense fallback={<LabLoading />}><LabB /></Suspense>} />
          <Route path="/lab/d/*" element={<Suspense fallback={<LabLoading />}><LabD /></Suspense>} />
          <Route path="/lab/e/*" element={<Suspense fallback={<LabLoading />}><LabE /></Suspense>} />
          <Route path="/lab/f/*" element={<Suspense fallback={<LabLoading />}><LabF /></Suspense>} />
          <Route path="/lab/g/*" element={<Suspense fallback={<LabLoading />}><LabG /></Suspense>} />
          <Route path="/lab/h/*" element={<Suspense fallback={<LabLoading />}><LabH /></Suspense>} />
          <Route path="/simple" element={<SimpleTest />} />
          <Route path="/test" element={<NotFound />} />
          <Route path="*" element={<NotFound />} />
        </Routes>
      </BrowserRouter>
    </TooltipProvider>
  </QueryClientProvider>
);

export default App;
