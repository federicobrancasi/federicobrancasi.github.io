import React, { useEffect, useState } from 'react';
import { PRINT_POSES, ZURICH_PICTURE } from '../data';
import { useZurichTime } from '../page';
import { Elsewhere } from './parts';
import { missingPath } from './path';

const PHOTOS = 'gallery' in ZURICH_PICTURE ? ZURICH_PICTURE.gallery : [];
/** The photos that land before the map: the lake, the old town, the lights. */
const SHOWN = [0, 2, 4, 6];

/** The last print: Lake Zürich drawn, a pin in the water, "You are here". */
const MapPrint: React.FC = () => (
  <svg className="nf4-map" viewBox="0 0 300 200" role="img" aria-label="A map of Lake Zürich with a pin in the water">
    <rect width="300" height="200" fill="#ecebe4" />
    <g stroke="#d6d4cb" strokeWidth="1">
      <path d="M0 40 H300 M0 90 H300 M0 140 H300 M60 0 V200 M150 0 V200 M240 0 V200" fill="none" />
    </g>
    <path
      d="M118 0 C122 22 112 36 120 54 C130 76 150 84 168 102 C188 122 206 132 232 148 C252 160 270 176 300 182 V200 H262 C236 186 214 168 192 156 C168 142 150 128 132 110 C116 94 100 80 98 56 C96 36 104 18 100 0 Z"
      fill="#b9cfdc"
    />
    <path d="M100 0 C104 18 96 36 98 56" fill="none" stroke="#9fbccd" strokeWidth="1.2" />
    <text x="186" y="128" fontFamily="Inter, sans-serif" fontSize="9" fill="#5b7a8c" transform="rotate(32 186 128)">
      Zürichsee
    </text>
    <text x="30" y="34" fontFamily="Inter, sans-serif" fontSize="9" fill="#7a786f">
      Zürich
    </text>
    <g transform="translate(164 96)">
      <path d="M0 0 C-9 -12 -12 -18 -12 -24 A12 12 0 1 1 12 -24 C12 -18 9 -12 0 0 Z" fill="#d4462f" />
      <circle cy="-24" r="4.5" fill="#ecebe4" />
    </g>
    <text x="180" y="72" fontFamily="Inter, sans-serif" fontWeight="600" fontSize="11" fill="#1f1f1f">
      You are here
    </text>
  </svg>
);

/** 4 · Lost in Zürich: the city's photos land like prints, the last one a map with a pin in the lake. */
export const LostInZurich: React.FC = () => {
  const time = useZurichTime();
  const reduced = window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  // How many prints have landed: the photos one by one, then the map on top.
  const [landed, setLanded] = useState(reduced ? SHOWN.length + 1 : 1);
  useEffect(() => {
    if (landed > SHOWN.length) return;
    const timer = window.setTimeout(() => setLanded((value) => value + 1), 900);
    return () => window.clearTimeout(timer);
  }, [landed]);
  const prints = SHOWN.slice(0, Math.min(landed, SHOWN.length));
  const mapDown = landed > SHOWN.length;

  return (
    <main className="nf nf4">
      <div className="nf4-stack av-follower-stack" aria-hidden={!mapDown}>
        {prints.map((photo, index) => (
          <img
            key={photo}
            src={PHOTOS[photo]}
            alt=""
            data-leaving={(mapDown ? index < prints.length - 1 : index < prints.length - 3) || undefined}
            style={PRINT_POSES[index % PRINT_POSES.length]}
          />
        ))}
        {mapDown && (
          <span className="nf4-print" style={PRINT_POSES[5]}>
            <MapPrint />
          </span>
        )}
      </div>
      <div className="nf4-text">
        <p className="av-kicker">404</p>
        <h1 className="nf4-title">You are here. The page isn’t.</h1>
        <p className="nf4-sub">
          It’s {time} in Zürich, and <code>{missingPath()}</code> still doesn’t exist.
        </p>
        <Elsewhere />
      </div>
    </main>
  );
};
