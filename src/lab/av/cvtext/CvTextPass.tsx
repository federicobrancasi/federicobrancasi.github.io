import React, { useEffect, useRef } from 'react';
import { CvLogo } from '../cvlogo';
import { CV_LOGOS } from '../cvlogos';
import { ALL_ITEMS, CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS, type CvItem, type CvSectionData } from './data';
import { CvTextHead } from './parts';

const MONTHS = 'JanFebMarAprMayJunJulAugSepOctNovDec';
const SECTION_NO: Record<CvSectionData['id'], number> = { experience: 1, education: 2, projects: 3, awards: 4, certifications: 5 };

const city = (place = '') => {
  const name = place.split(',')[0].trim();
  return name === 'Zurich' ? 'Zürich' : name;
};
const country = (place = '') => place.split(',').slice(1).join(',').trim();
const tag = (place: string) => city(place).slice(0, 3).toUpperCase();

/** Every entry with a place, in time order (degrees begin in the autumn), each one flying from the one before. */
const JOURNEY = ALL_ITEMS.map((item, i) => {
  const month = item.when?.match(/[A-Z][a-z]{2}/)?.[0];
  return { item, at: item.start * 12 + (month ? MONTHS.indexOf(month) / 3 : 8) + i / 100 };
})
  .filter(({ item }) => item.place && item.start)
  .sort((a, b) => a.at - b.at)
  .map(({ item }) => item);

const ROUTES = new Map(JOURNEY.map((item, i) => [item.key, { from: JOURNEY[i - 1]?.place, to: item.place ?? '' }] as const));
const STOPS = JOURNEY.map((item) => city(item.place)).filter((stop, i, all) => stop !== all[i - 1]);

const names = (item: CvItem) => item.logos.map((id) => CV_LOGOS[id].name).join(' × ');
const carrierCode = (item: CvItem) => {
  const words = ((item.org ?? names(item)) || item.title).split(/[\s×]+/).filter((w) => w && !/^(of|the|and|for)$/i.test(w));
  return (words.length > 1 ? words.map((w) => w[0]).join('') : (words[0] ?? '')).slice(0, 2).toUpperCase();
};

const BAGS = [...SKILL_GROUPS, { title: 'Languages', items: LANGUAGES }];
const PIECES = BAGS.reduce((n, bag) => n + bag.items.length, 0);

const Barcode: React.FC<{ seed: string }> = ({ seed }) => {
  const bars: React.ReactElement[] = [];
  let x = 0;
  for (let i = 0; i < 34; i++) {
    const c = seed.charCodeAt(i % seed.length) * (i + 3);
    const w = 1 + (c % 3);
    bars.push(<rect key={i} x={x} width={w} height="24" />);
    x += w + 1 + ((c >> 3) % 2);
  }
  return (
    <svg className="ct22-code" viewBox={`0 0 ${x} 24`} preserveAspectRatio="none" fill="currentColor" aria-hidden="true">
      {bars}
    </svg>
  );
};

const Plane = () => (
  <svg className="ct22-plane" viewBox="0 0 16 16" aria-hidden="true">
    <path d="M15 8c0 .6-.9 1-2 1h-2.5L7.5 14.5H6L7.2 9h-3L3 10.6H2L2.7 8 2 5.4h1L4.2 7h3L6 1.5h1.5L10.5 7H13c1.1 0 2 .4 2 1z" />
  </svg>
);

const Ticket: React.FC<{ item: CvItem; flight: string; full: boolean }> = ({ item, flight, full }) => {
  const route = ROUTES.get(item.key);
  const [y1, y2] = item.years ? item.years.split('—').map((y) => y.trim()) : ['—'];
  const title = item.url ? (
    <a href={item.url} target="_blank" rel="noopener noreferrer">
      {item.title}
    </a>
  ) : (
    item.title
  );
  return (
    <li className="ct22-cell cvl-entry">
      <article className="ct22-ticket" data-mini={full ? undefined : ''}>
        <div className="ct22-main">
          <div className="ct22-top">
            <CvLogo ids={item.logos} />
            <span className="ct22-carrier">{item.org ?? names(item)}</span>
            <span className="ct22-kind">{full ? 'Boarding pass' : flight}</span>
          </div>
          {full ? (
            <>
              <div className="ct22-route">
                <p className="ct22-port">
                  <span className="ct22-k">From</span>
                  <span className="ct22-city">{route?.from ? city(route.from) : '—'}</span>
                  <span className="ct22-country">{country(route?.from)}</span>
                </p>
                <span className="ct22-track" aria-hidden="true">
                  <Plane />
                </span>
                <p className="ct22-port ct22-port--to">
                  <span className="ct22-k">To</span>
                  <span className="ct22-city">{route ? city(route.to) : '—'}</span>
                  <span className="ct22-country">{country(route?.to)}</span>
                </p>
              </div>
              <dl className="ct22-fields">
                <div className="ct22-wide">
                  <dt>Class</dt>
                  <dd>{title}</dd>
                </div>
                <div>
                  <dt>Flight</dt>
                  <dd>{flight}</dd>
                </div>
                <div>
                  <dt>Date</dt>
                  <dd>{item.when ?? item.years}</dd>
                </div>
                <div>
                  <dt>Passenger</dt>
                  <dd>Brancasi / Federico</dd>
                </div>
              </dl>
            </>
          ) : (
            <h4 className="ct22-title">{title}</h4>
          )}
          {item.summary && <p className="ct22-text">{item.summary}</p>}
          {item.bullets.length > 0 && (
            <ul className="ct22-notes">
              {item.bullets.map((line) => (
                <li key={line}>{line}</li>
              ))}
            </ul>
          )}
          {!full && item.when && <p className="ct22-when">{item.when}</p>}
        </div>
        <div className="ct22-stub">
          <span className="ct22-k">{y2 ? 'Years' : 'Year'}</span>
          <p className="ct22-years">
            <span>{y1}</span>
            {y2 && (
              <>
                <span className="ct22-dash">—</span>
                <span>{y2}</span>
              </>
            )}
          </p>
          {route && (
            <p className="ct22-iata">
              {route.from ? `${tag(route.from)} → ` : ''}
              {tag(route.to)}
            </p>
          )}
          <Barcode seed={item.key} />
          {full && <span className="ct22-flight">{flight}</span>}
        </div>
      </article>
    </li>
  );
};

export const CvTextPass: React.FC = () => {
  const root = useRef<HTMLElement>(null);

  useEffect(() => {
    const el = root.current;
    if (!el || !('IntersectionObserver' in window) || window.matchMedia('(prefers-reduced-motion: reduce)').matches) return undefined;
    el.dataset.armed = '';
    const io = new IntersectionObserver(
      (entries) =>
        entries.forEach((entry) => {
          if (!entry.isIntersecting) return;
          (entry.target as HTMLElement).dataset.in = '';
          io.unobserve(entry.target);
        }),
      { rootMargin: '0px 0px -12% 0px', threshold: 0.15 },
    );
    el.querySelectorAll('.ct22-cell').forEach((cell) => io.observe(cell));
    return () => io.disconnect();
  }, []);

  return (
    <section ref={root} className="av-cvtext ct ct22" aria-labelledby="av-cvtext-title">
      <CvTextHead>
        <p className="ct22-itin">
          <span className="ct22-itin-k">Itinerary</span>
          {STOPS.map((stop, i) => (
            <React.Fragment key={`${stop}-${i}`}>
              {i > 0 && <span className="ct22-leg" aria-hidden="true" />}
              <span>{stop}</span>
            </React.Fragment>
          ))}
        </p>
      </CvTextHead>

      {CV_TEXT_SECTIONS.map((section) => {
        const full = section.id === 'experience' || section.id === 'education';
        const no = SECTION_NO[section.id];
        return (
          <div key={section.id}>
            <header className="ct22-gate">
              <h3 id={`cv-${section.id}`} className="ct22-h">
                {section.label}
              </h3>
              <p className="ct22-gate-meta">
                Gate {no} · {section.items.length} {full ? 'boarding passes' : 'stubs'}
              </p>
            </header>
            <ol className={`ct22-list ct22-list--${section.id}`}>
              {section.items.map((item, i) => (
                <Ticket key={item.key} item={item} full={full} flight={`${carrierCode(item)} ${no}${String(i + 1).padStart(2, '0')}`} />
              ))}
            </ol>
          </div>
        );
      })}

      <header className="ct22-gate">
        <h3 id="cv-skills" className="ct22-h">
          Skills
        </h3>
        <p className="ct22-gate-meta">Baggage manifest · {BAGS.length} bags</p>
      </header>
      <div className="ct22-manifest-wrap">
        <table className="ct22-manifest">
          <thead>
            <tr>
              <th scope="col">Tag</th>
              <th scope="col">Contents</th>
              <th scope="col">Pcs</th>
            </tr>
          </thead>
          <tbody>
            {BAGS.map((bag, i) => (
              <tr key={bag.title}>
                <td className="ct22-tag">FB-{String(i + 1).padStart(3, '0')}</td>
                <td>
                  <p className="ct22-bag">{bag.title}</p>
                  <ul className="ct22-items">
                    {bag.items.map((skill) => (
                      <li key={skill}>{skill}</li>
                    ))}
                  </ul>
                </td>
                <td className="ct22-pcs">{bag.items.length}</td>
              </tr>
            ))}
          </tbody>
          <tfoot>
            <tr>
              <td />
              <td>Total checked</td>
              <td className="ct22-pcs">{PIECES}</td>
            </tr>
          </tfoot>
        </table>
      </div>
    </section>
  );
};
