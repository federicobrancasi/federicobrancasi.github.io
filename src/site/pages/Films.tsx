import React from 'react';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { FILMS } from '@/components/movies/engine/films';
import { PAGES, useSitePage } from '../page';
import { Footer, Header, HeaderItems } from '../shell';

/** The films as a plain grid of posters, for browsers that can't draw the 3D shelf. */
const FilmList: React.FC = () => (
  <div className="av">
    <div className="site-grain" />
    <Header solid />
    <main className="av-column av-filmlist">
      <p className="av-kicker">Films</p>
      <h1 className="av-h1">Every film I own</h1>
      <ul>
        {FILMS.map((film) => (
          <li key={film.id}>
            <img src={film.thumb} alt="" loading="lazy" />
            <p className="av-row-title">{film.title}</p>
            <p className="av-body">{film.description}</p>
          </li>
        ))}
      </ul>
    </main>
    <Footer />
  </div>
);

const Films: React.FC = () => {
  useSitePage(PAGES['/films']);
  return <FilmsScene className="av-films" header={<HeaderItems />} fallback={<FilmList />} />;
};

export default Films;
