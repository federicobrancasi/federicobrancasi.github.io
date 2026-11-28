import React from 'react';
import { Link } from 'react-router-dom';

/** Where to go instead: the three pages, and home. */
export const Elsewhere: React.FC<{ lead?: string }> = ({ lead = 'These ones exist:' }) => (
  <p className="nf-elsewhere">
    <span>{lead}</span>{' '}
    <Link to="/work" className="av-link">
      Work
    </Link>
    <span aria-hidden="true"> · </span>
    <Link to="/films" className="av-link">
      Films
    </Link>
    <span aria-hidden="true"> · </span>
    <Link to="/cv" className="av-link">
      CV
    </Link>
    <span aria-hidden="true"> · </span>
    <Link to="/" className="av-link">
      Home
    </Link>
  </p>
);
