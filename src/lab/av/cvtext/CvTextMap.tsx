import React, { useMemo, useState } from "react";
import { CvLogo } from "../cvlogo";
import { CV_TEXT_SECTIONS, LANGUAGES, SKILL_GROUPS, type CvItem } from "./data";
import { CvTextHead } from "./parts";

type CityId =
  | "london"
  | "zurich"
  | "geneva"
  | "trento"
  | "munich"
  | "budapest"
  | "helsinki";

/** The places, by longitude and latitude, drawn on a simple equirectangular map of 4°W–28°E, 42°–62.5°N. */
const CITIES: Record<
  CityId,
  { name: string; lon: number; lat: number; side: "left" | "right" }
> = {
  london: { name: "London", lon: -0.13, lat: 51.5, side: "right" },
  zurich: { name: "Zürich", lon: 8.54, lat: 47.37, side: "left" },
  geneva: { name: "Geneva", lon: 6.14, lat: 46.2, side: "left" },
  trento: { name: "Trento", lon: 11.12, lat: 46.07, side: "right" },
  munich: { name: "Munich", lon: 11.58, lat: 48.14, side: "right" },
  budapest: { name: "Budapest", lon: 19.04, lat: 47.5, side: "right" },
  helsinki: { name: "Helsinki", lon: 24.94, lat: 60.17, side: "left" },
};
const W = 1000;
const H = 720;
const x = (lon: number) => ((lon + 4) / 32) * W;
const y = (lat: number) => ((62.5 - lat) / 20.5) * H;

/** The route, in the order he got there: the bachelor in Trento, the joint master (Zürich, Helsinki, Budapest), the
 * hackathons in London and Munich, CERN in Geneva, then Microsoft back in Zürich. */
const ROUTE: { city: CityId; year: string }[] = [
  { city: "trento", year: "2020" },
  { city: "zurich", year: "2023" },
  { city: "helsinki", year: "2023" },
  { city: "budapest", year: "2023" },
  { city: "london", year: "2025" },
  { city: "munich", year: "2025" },
  { city: "geneva", year: "2025" },
  { city: "zurich", year: "2026" },
];

/** Where an entry happened: its place, or, for projects and awards, where it was built or held. Online courses have none. */
function cityOf(item: CvItem): CityId | null {
  const place = item.place ?? "";
  if (/Zurich|Zürich/.test(place)) return "zurich";
  if (/Geneva/.test(place)) return "geneva";
  if (/Trento/.test(place)) return "trento";
  if (/Helsinki/.test(place)) return "helsinki";
  if (/Budapest/.test(place)) return "budapest";
  if (/London/.test(item.title)) return "london";
  if (/Munich/.test(item.title)) return "munich";
  if (item.title === "Startup Lab") return "trento";
  if (
    item.key === "hydra-llm-router" ||
    item.key === "deepquant-quantization-framework"
  )
    return "zurich";
  if (
    item.key === "quantdiff-mixed-precision-framework" ||
    item.key === "neural-anomaly-metric"
  )
    return "geneva";
  return null;
}

/** A gentle arc from one stop to the next, bowing to the left of the direction of travel. */
function arc(from: CityId, to: CityId) {
  const [x1, y1, x2, y2] = [
    x(CITIES[from].lon),
    y(CITIES[from].lat),
    x(CITIES[to].lon),
    y(CITIES[to].lat),
  ];
  const [mx, my] = [(x1 + x2) / 2, (y1 + y2) / 2];
  const bow = 0.18;
  return `M${x1.toFixed(1)} ${y1.toFixed(1)} Q${(mx - (y2 - y1) * bow).toFixed(1)} ${(my + (x2 - x1) * bow).toFixed(1)} ${x2.toFixed(1)} ${y2.toFixed(1)}`;
}

/** 13 · Map: a hairline route map of the places of his life, joined in time order; pick a city to light up what
 * happened there, or point at an entry to see where it was. */
export const CvTextMap: React.FC = () => {
  const [picked, setPicked] = useState<CityId | null>(null);
  const [pointing, setPointing] = useState<CityId | null>(null);
  const counts = useMemo(() => {
    const result: Partial<Record<CityId, number>> = {};
    CV_TEXT_SECTIONS.forEach((section) =>
      section.items.forEach((item) => {
        const city = cityOf(item);
        if (city) result[city] = (result[city] ?? 0) + 1;
      }),
    );
    return result;
  }, []);
  const yearsAt = (city: CityId) =>
    [
      ...new Set(
        ROUTE.filter((stop) => stop.city === city).map((stop) => stop.year),
      ),
    ].join(" · ");
  const lit = picked ?? pointing;

  return (
    <section
      className="av-cvtext ct ct13"
      aria-labelledby="av-cvtext-title"
      data-picked={picked ?? undefined}
    >
      <CvTextHead />
      <figure className="ct13-map">
        <div className="ct13-canvas">
          <svg
            viewBox={`0 0 ${W} ${H}`}
            role="img"
            aria-label="A map of the places on the CV, joined in time order"
          >
            {[-4, 4, 12, 20, 28].map((lon) => (
              <line
                key={`lon${lon}`}
                className="ct13-grat"
                x1={x(lon)}
                x2={x(lon)}
                y1={0}
                y2={H}
              />
            ))}
            {[44, 48, 52, 56, 60].map((lat) => (
              <line
                key={`lat${lat}`}
                className="ct13-grat"
                x1={0}
                x2={W}
                y1={y(lat)}
                y2={y(lat)}
              />
            ))}
            {ROUTE.slice(1).map((stop, index) => (
              <path
                key={`${ROUTE[index].city}-${stop.city}-${index}`}
                className="ct13-leg"
                d={arc(ROUTE[index].city, stop.city)}
                pathLength={1}
                style={{ "--i": index } as React.CSSProperties}
              />
            ))}
            {(Object.keys(CITIES) as CityId[]).map((city) => (
              <g
                key={city}
                className="ct13-stop"
                data-lit={lit === city || undefined}
                data-now={city === "zurich" || undefined}
              >
                {city === "zurich" && (
                  <circle
                    className="ct13-pulse"
                    cx={x(CITIES[city].lon)}
                    cy={y(CITIES[city].lat)}
                    r={9}
                  />
                )}
                <circle
                  className="ct13-dot"
                  cx={x(CITIES[city].lon)}
                  cy={y(CITIES[city].lat)}
                  r={lit === city ? 9 : 6}
                />
              </g>
            ))}
          </svg>
          {(Object.keys(CITIES) as CityId[]).map((city) => (
            <button
              key={city}
              type="button"
              className="ct13-city"
              data-side={CITIES[city].side}
              aria-pressed={picked === city}
              style={{
                left: `${(x(CITIES[city].lon) / W) * 100}%`,
                top: `${(y(CITIES[city].lat) / H) * 100}%`,
              }}
              onClick={() => setPicked(picked === city ? null : city)}
            >
              <span className="ct13-city-name">{CITIES[city].name}</span>
              <span className="ct13-city-years">{yearsAt(city)}</span>
            </button>
          ))}
        </div>
        <figcaption className="ct13-caption">
          {picked ? (
            <>
              <span>
                {CITIES[picked].name}: {counts[picked] ?? 0}{" "}
                {counts[picked] === 1 ? "entry" : "entries"}
              </span>
              <button type="button" onClick={() => setPicked(null)}>
                Show all
              </button>
            </>
          ) : (
            <span>
              Trento → Zürich → Helsinki → Budapest → London → Munich → Geneva →
              Zürich. Pick a city.
            </span>
          )}
        </figcaption>
      </figure>

      {CV_TEXT_SECTIONS.map((section) => (
        <div key={section.id} className="ct13-section">
          <h3 id={`cv-${section.id}`} className="ct13-h">
            {section.label} <span>{section.items.length}</span>
          </h3>
          <ul className="ct13-list">
            {section.items.map((item) => {
              const city = cityOf(item);
              const dim = Boolean(picked) && city !== picked;
              return (
                <li
                  key={item.key}
                  className="cvl-entry ct13-entry"
                  data-dim={dim || undefined}
                  onMouseEnter={() => setPointing(city)}
                  onMouseLeave={() => setPointing(null)}
                >
                  <CvLogo ids={item.logos} />
                  <div className="ct13-text">
                    <p className="ct13-title">
                      {item.url ? (
                        <a
                          href={item.url}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          {item.title}
                        </a>
                      ) : (
                        item.title
                      )}
                      {item.org && <em>, {item.org}</em>}
                    </p>
                    <p className="ct13-meta">
                      {city ? CITIES[city].name : "Online"}
                      {(item.when || item.years) &&
                        ` · ${item.when ?? item.years}`}
                    </p>
                    {(item.summary || item.bullets.length > 0) && (
                      <p className="ct13-body">
                        {item.summary ?? item.bullets.join(" ")}
                      </p>
                    )}
                  </div>
                </li>
              );
            })}
          </ul>
        </div>
      ))}

      <div className="ct13-section">
        <h3 id="cv-skills" className="ct13-h">
          Skills
        </h3>
        <dl className="ct13-skills">
          {[...SKILL_GROUPS, { title: "Languages", items: LANGUAGES }].map(
            (group) => (
              <div key={group.title}>
                <dt>{group.title}</dt>
                <dd>{group.items.join(" · ")}</dd>
              </div>
            ),
          )}
        </dl>
      </div>
    </section>
  );
};
