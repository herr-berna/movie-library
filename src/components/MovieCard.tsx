import { Movie } from '../types/movie';
import { getPosterUrl } from '../services/movieApi';
import { Link } from 'react-router-dom';

interface MovieCardProps {
  movie: Movie;
}

export default function MovieCard({ movie }: MovieCardProps) {
  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';

  return (
    <Link to={`/movie/${movie.id}`} className="movie-card">
      <div className="movie-card-image">
        <img 
          src={getPosterUrl(movie.poster_path)} 
          alt={movie.title}
          loading="lazy"
        />
        <div className="movie-card-overlay">
          <div className="rating">{rating}</div>
        </div>
      </div>
      <div className="movie-card-info">
        <h3>{movie.title}</h3>
        <p className="year">{year}</p>
      </div>
    </Link>
  );
}
