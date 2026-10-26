import React from 'react';
import { useSearchParams } from 'react-router-dom';
import { CV_LOGOS, readLogoStyle, type CvLogoId } from './cvlogos';
import './cvlogo.css';

/** One or more organizations' logos, in a slot of fixed width so the titles after them line up. */
export const CvLogo: React.FC<{ ids: CvLogoId[] }> = ({ ids }) => (
  <span className="cvl-slot" data-count={ids.length}>
    {ids.map((id) => {
      const logo = CV_LOGOS[id];
      return (
        <span
          key={id}
          className="cvl"
          data-img={logo.img}
          data-gray-img={logo.grayImg || undefined}
          role="img"
          aria-label={logo.name}
          title={logo.name}
          style={{ '--logo': `url(${logo.src})`, '--ratio': logo.ratio, '--c': logo.c, '--cd': logo.cd } as React.CSSProperties}
        >
          <img src={logo.src} alt="" decoding="async" />
        </span>
      );
    })}
  </span>
);

/** Logos: Gray · Color, for comparing the two looks; kept in the address (?logos=color). */
export const LogoStyleSwitch: React.FC = () => {
  const [params, setParams] = useSearchParams();
  const style = readLogoStyle(params);
  const pick = (value: 'gray' | 'color') => {
    const next = new URLSearchParams(params);
    if (value === 'color') {
      next.set('logos', 'color');
    } else {
      next.delete('logos');
    }
    setParams(next, { replace: true });
  };
  return (
    <nav className="avv avv--logos" aria-label="Logo style">
      <span className="avv-label">Logos</span>
      {(['gray', 'color'] as const).map((value) => (
        <button key={value} type="button" aria-pressed={style === value} onClick={() => pick(value)}>
          {value === 'gray' ? 'Gray' : 'Color'}
        </button>
      ))}
    </nav>
  );
};
