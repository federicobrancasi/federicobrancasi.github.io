import React from 'react';
import { Link } from 'react-router-dom';
import { BadgeScene } from '@/components/badges/BadgeScene';
import { visitorBadge } from '@/content/badges';
import { useSitePage } from '../page';
import { Header } from '../shell';
import '../work.css';

const BADGES = [visitorBadge];
const DOORS: [string, string][] = [
  ['/work', 'Work'],
  ['/films', 'Films'],
  ['/cv', 'CV'],
  ['/', 'Home'],
];

/**
 * The page that isn't: the Work page's badge wall, with one grey visitor badge hanging, its access denied. Like the
 * work page, its story is beside the badge (under it on phones), and it says which doors do open.
 */
const NotFound: React.FC = () => {
  useSitePage({
    title: 'Not found | Federico Brancasi',
    description: 'This page does not exist on branca.si.',
    path: window.location.pathname,
    noindex: true,
  });
  return (
    <div className="av avw nf">
      <Header over />
      <main>
        <BadgeScene className="avw-wall" layout="all" overlay="none" name={null} logos={false} badges={BADGES}>
          <div className="avw-role">
            <p className="avw-count">
              404 <span>·</span> Visitor pass
            </p>
            <h1 className="avw-org nf-title">No badge opens this page.</h1>
            <p className="avw-title">Nobody has one: the page doesn’t exist.</p>
            <ul className="avw-did">
              <li>These doors open, though. Go and have a look.</li>
            </ul>
            <p className="avw-chips">
              <span className="avw-chips-label">Open</span>
              {DOORS.map(([to, label]) => (
                <Link key={to} to={to}>
                  {label}
                </Link>
              ))}
            </p>
            <p className="avw-next">While you’re here, give the badge a spin ↻</p>
          </div>
        </BadgeScene>
      </main>
    </div>
  );
};

export default NotFound;
