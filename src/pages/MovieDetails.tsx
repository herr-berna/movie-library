import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import { getMovieDetails, getPosterUrl } from '../services/movieApi';
import { Movie } from '../types/movie';

export default function MovieDetails() {
  const { id } = useParams<{ id: string }>();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  async function fetchMovieDetails() {
    if (!id) return;

    try {
      setLoading(true);
      setError(null);
      const data = await getMovieDetails(Number(id));
      setMovie(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar detalhes do filme');
    } finally {
      setLoading(false);
    }
  }

  if (loading) return <div className="loading-full">Carregando...</div>;

  if (error) return (
    <div className="error-full">
      <p>Erro: {error}</p>
      <Link to="/" className="back-link">← Voltar</Link>
    </div>
  );

  if (!movie) return (
    <div className="error-full">
      <p>Filme não encontrado.</p>
      <Link to="/" className="back-link">← Voltar</Link>
    </div>
  );

  const year = movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A';
  const rating = movie.vote_average ? movie.vote_average.toFixed(1) : 'N/A';
  const runtime = movie.runtime ? `${movie.runtime} min` : 'N/A';
  const genreNames = movie.genres?.map(g => g.name).join(', ') || 'N/A';

  return (
    <div className="movie-details">
      <Link to="/" className="back-link">← Voltar</Link>
      
      <div className="details-container">
        <div className="details-poster">
          <img 
            src={getPosterUrl(movie.poster_path)} 
            alt={movie.title}
          />
        </div>
        
        <div className="details-info">
          <h1>{movie.title}</h1>
          
          <div className="meta-info">
            <div className="meta-item">
              <span className="label">Ano:</span>
              <span>{year}</span>
            </div>
            <div className="meta-item">
              <span className="label">Classificação:</span>
              <span className="rating-badge">{rating}</span>
            </div>
            <div className="meta-item">
              <span className="label">Duração:</span>
              <span>{runtime}</span>
            </div>
            <div className="meta-item">
              <span className="label">Gêneros:</span>
              <span>{genreNames}</span>
            </div>
          </div>

          <div className="overview">
            <h2>Sinopse</h2>
            <p>{movie.overview || 'Sem descrição disponível.'}</p>
          </div>
        </div>
      </div>
    </div>
  );
}
