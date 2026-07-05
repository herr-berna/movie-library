import { Movie } from '../types/movie';
import { getPosterUrl } from '../services/movieApi';
import { Link } from 'react-router-dom';
import { MouseEvent } from 'react';

interface MovieCardProps {
  movie: Movie;
  isFavorite?: boolean;
  favoriteLoading?: boolean;
  onFavoriteToggle?: (imdbId: string) => void;
}

export default function MovieCard({
  movie,
  isFavorite = false,
  favoriteLoading = false,
  onFavoriteToggle,
}: MovieCardProps) {
  function handleFavoriteClick(event: MouseEvent<HTMLButtonElement>) {
    event.preventDefault();
    event.stopPropagation();
    onFavoriteToggle?.(movie.imdb_id);
  }

  return (
    <Link to={`/movie/${movie.imdb_id}`} className="movie-card">
      <div className="movie-card-image">
        <img 
          src={getPosterUrl(movie.poster)} 
          alt={movie.title}
          loading="lazy"
        />
        <div className="movie-card-overlay">
          <button
            type="button"
            className={isFavorite ? 'card-favorite active' : 'card-favorite'}
            disabled={favoriteLoading}
            onClick={handleFavoriteClick}
          >
            {favoriteLoading ? '...' : isFavorite ? 'Favorito' : 'Favoritar'}
          </button>
        </div>
      </div>
      <div className="movie-card-info">
        <h3>{movie.title}</h3>
        <p className="year">{movie.year}</p>
      </div>
    </Link>
  );
}
