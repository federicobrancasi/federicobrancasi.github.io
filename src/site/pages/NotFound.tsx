import React from 'react';
import { Link, useLocation } from 'react-router-dom';
import { DeletedScene } from '../notfound/DeletedScene';
import { LostInZurich } from '../notfound/LostInZurich';
import { LostWord } from '../notfound/LostWord';
import { VisitorBadge } from '../notfound/VisitorBadge';
import { useSitePage } from '../page';
import { Footer, Header } from '../shell';
import '../notfound/notfound.css';

// TEMPORARY while choosing: ?v=1…4 shows a version of the page.
const VERSIONS = [DeletedScene, VisitorBadge, LostWord, LostInZurich];
const NAMES = ['Deleted scene', 'Visitor badge', 'The lost word', 'Lost in Zürich'];

const NotFound: React.FC = () => {
  useSitePage({
    title: 'Not found | Federico Brancasi',
    description: 'This page does not exist on branca.si.',
    path: window.location.pathname,
    noindex: true,
  });
  const { pathname, search } = useLocation();
  const pick = Math.min(VERSIONS.length, Math.max(1, Number(new URLSearchParams(search).get('v')) || 1));
  const Version = VERSIONS[pick - 1];
  return (
    <div className="av av-home">
      <div className="site-grain" />
      <Header />
      <Version key={pick} />
      <Footer />
      <nav className="nf-switch" aria-label="404 versions">
        <span>404</span>
        {VERSIONS.map((_, index) => (
          <Link key={index} to={`${pathname}?v=${index + 1}`} aria-current={index + 1 === pick} title={NAMES[index]}>
            {index + 1}
          </Link>
        ))}
      </nav>
    </div>
  );
};

export default NotFound;
