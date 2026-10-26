import React from 'react';
import { CV_LOGOS, type CvLogoId } from './cvlogos';
import './cvlogo.css';

/** One or more organizations' logos, each covering the same area so they look the same size, in a column of fixed
 * width so the titles after them line up. */
export const CvLogo: React.FC<{ ids: CvLogoId[] }> = ({ ids }) => (
  <span className="cvl-slot" data-count={ids.length}>
    {ids.map((id) => {
      const logo = CV_LOGOS[id];
      return (
        <span
          key={id}
          className="cvl"
          data-img={logo.img}
          role="img"
          aria-label={logo.name}
          title={logo.name}
          style={
            {
              '--logo': `url(${logo.src})`,
              '--ratio': logo.ratio,
              '--sqrt-ratio': Math.sqrt(logo.ratio),
              '--k': logo.boost ?? 1,
              '--c': logo.c,
              '--cd': logo.cd,
            } as React.CSSProperties
          }
        >
          <img src={logo.src} alt="" decoding="async" />
        </span>
      );
    })}
  </span>
);
