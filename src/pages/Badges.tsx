import React, { useEffect } from 'react';
import { BadgeScene } from '@/components/badges/BadgeScene';

/** Unlisted experiment: keep it out of search results. */
function usePageMeta() {
  useEffect(() => {
    const previousTitle = document.title;
    const robots = document.createElement('meta');
    robots.name = 'robots';
    robots.content = 'noindex, nofollow';
    document.head.appendChild(robots);
    document.title = 'Badges | Federico Brancasi';
    return () => {
      robots.remove();
      document.title = previousTitle;
    };
  }, []);
}

const Badges: React.FC = () => {
  usePageMeta();
  return (
    <main>
      <BadgeScene />
    </main>
  );
};

export default Badges;
