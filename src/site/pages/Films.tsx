import React from 'react';
import { FilmsScene } from '@/components/movies/FilmsScene';
import { MOVIES } from '@/content/movies';
import { PAGES, useSitePage } from '../page';
import { Footer, Header, HeaderItems } from '../shell';

/** The films as a plain grid of posters, for browsers that can't draw the 3D shelf. */
const FilmList: React.FC = () => (
  <div className="av">
    <div className="site-grain" />
    <Header solid />
    <main className="av-column av-filmlist">
      <p className="av-kicker">Films</p>
      <h1 className="av-h1">The films I love</h1>
      <ul>
        {MOVIES.map((movie) => (
          <li key={movie.id}>
            <img src={movie.poster} alt="" loading="lazy" />
            <p className="av-row-title">{movie.title}</p>
            <p className="av-body">{movie.description}</p>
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
