import React, { useEffect } from 'react';
import { FilmsScene } from '@/components/movies/FilmsScene';

/** Unlisted for now: kept out of search results. */
function usePageMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    document.title = 'Films | Federico Brancasi';
    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, []);
}

/** Unlisted preview of the 3D films page (13B Nocturne); without WebGL 2 it's the 2D page. */
const MoviesPreview: React.FC = () => {
  usePageMeta();
  return <FilmsScene />;
};

export default MoviesPreview;
