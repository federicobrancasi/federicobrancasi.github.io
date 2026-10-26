import React from 'react';
import { Link } from 'react-router-dom';
import { useSitePage } from '../page';
import { Footer, Header } from '../shell';

const NotFound: React.FC = () => {
  useSitePage({
    title: 'Not found | Federico Brancasi',
    description: 'This page does not exist on branca.si.',
    path: window.location.pathname,
    noindex: true,
  });
  return (
    <div className="av av-home">
      <div className="site-grain" />
      <Header />
      <main className="av-home-main av-missing">
        <p className="av-kicker">404</p>
        <h1 className="av-statement">
          Nothing here. Try my <Link to="/work" className="av-link">work</Link>,{' '}
          <Link to="/films" className="av-link">films</Link> or <Link to="/cv" className="av-link">CV</Link>.
        </h1>
      </main>
      <Footer />
    </div>
  );
};

export default NotFound;
