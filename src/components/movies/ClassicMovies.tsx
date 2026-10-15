import React, { useState, useEffect } from 'react';
import { motion } from 'motion/react';
import { Link } from 'react-router-dom';
import { Layout } from '@/components/layout';
import { Button } from '@/components/ui/button';
import { ArrowLeft, RefreshCw } from 'lucide-react';
import { MOVIES, type Movie } from '@/content/movies';
import { createAnimationProps, createInitialProps, getAnimationDelay } from '@/utils/animations';

/** The films page as a random recommendation: also shown on the 3D films page when WebGL isn't available. */
export const ClassicMovies: React.FC = () => {
  const [currentMovie, setCurrentMovie] = useState<Movie | null>(null);
  const [shownMovies, setShownMovies] = useState<Set<number>>(new Set());

  const getRandomMovie = () => {
    // If all movies have been shown, reset the shown movies set
    if (shownMovies.size >= MOVIES.length) {
      setShownMovies(new Set());
    }
    
    // Get movies that haven't been shown yet
    const availableMovies = MOVIES.filter(movie => !shownMovies.has(movie.id));
    
    // If no available movies (shouldn't happen due to reset above), use all movies
    const moviesToChooseFrom = availableMovies.length > 0 ? availableMovies : MOVIES;
    
    const randomIndex = Math.floor(Math.random() * moviesToChooseFrom.length);
    const selectedMovie = moviesToChooseFrom[randomIndex];
    
    setCurrentMovie(selectedMovie);
    setShownMovies(prev => new Set([...prev, selectedMovie.id]));
  };

  useEffect(() => {
    // Set a random movie on component mount
    getRandomMovie();
  }, []);

  return (
    <Layout showParticles={false}>
      <div className="max-w-4xl mx-auto -mt-4 sm:mt-0">

        {/* Movie Display */}
        {currentMovie ? (
          <motion.div
            initial={createInitialProps()}
            animate={createAnimationProps(1, getAnimationDelay(1))}
            className="flex flex-col items-center mb-2"
          >
            <div className="relative mb-3 max-w-64 sm:max-w-sm">
              <img
                src={currentMovie.poster}
                alt={`${currentMovie.title} poster`}
                className="w-full rounded-lg shadow-2xl"
                loading="lazy"
              />
            </div>
            
            <div className="text-center max-w-xs sm:max-w-md px-1">
              <h2 className="text-lg sm:text-xl md:text-2xl font-semibold text-portfolio-primary mb-1">
                {currentMovie.title}
              </h2>
              <p className="text-portfolio-muted text-xs sm:text-sm leading-tight mb-2">
                {currentMovie.description}
              </p>
            </div>
          </motion.div>
        ) : (
          <div className="flex flex-col items-center mb-2">
            <div className="relative mb-3 max-w-64 sm:max-w-sm">
              <div className="w-full aspect-[2/3] bg-portfolio-muted/20 rounded-lg shadow-2xl animate-pulse" />
            </div>
            
            <div className="text-center max-w-xs sm:max-w-md px-1">
              <div className="h-6 bg-portfolio-muted/20 rounded mb-1 animate-pulse" />
              <div className="h-4 bg-portfolio-muted/20 rounded mb-2 animate-pulse" />
            </div>
          </div>
        )}

        {/* Action Buttons */}
        <motion.div
          initial={createInitialProps()}
          animate={createAnimationProps(1, getAnimationDelay(2))}
          className="flex flex-col sm:flex-row items-center justify-center gap-4"
        >
          <Button
            onClick={getRandomMovie}
            variant="outline"
            size="lg"
            className="gap-2 bg-portfolio-primary/10 border-portfolio-primary/30 hover:bg-portfolio-primary/20 hover:border-portfolio-primary/50 transition-colors touch-manipulation"
          >
            <RefreshCw className="w-4 h-4" />
            Another Recommendation
          </Button>
          
          <Button
            variant="outline"
            size="lg"
            asChild
            className="gap-2 bg-portfolio-primary/10 border-portfolio-primary/30 hover:bg-portfolio-primary/20 hover:border-portfolio-primary/50 transition-colors touch-manipulation"
          >
            <Link to="/">
              <ArrowLeft className="w-4 h-4" />
              Back to Portfolio
            </Link>
          </Button>
        </motion.div>
      </div>
    </Layout>
  );
};
