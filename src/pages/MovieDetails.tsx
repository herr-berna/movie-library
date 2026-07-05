import { useState, useEffect } from 'react';
import { useParams, Link } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { addFavorite, getFavorites, removeFavorite } from '../services/backendApi';
import { getMovieDetails, getPosterUrl } from '../services/movieApi';
import { Movie } from '../types/movie';

export default function MovieDetails() {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const [movie, setMovie] = useState<Movie | null>(null);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoriteLoading, setFavoriteLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);

  useEffect(() => {
    fetchMovieDetails();
  }, [id]);

  useEffect(() => {
    if (user) {
      fetchFavoriteIds();
    } else {
      setFavoriteIds([]);
    }
  }, [user]);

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

  async function fetchFavoriteIds() {
    try {
      const data = await getFavorites();
      setFavoriteIds(data.map((favorite) => favorite.imdb_id));
    } catch (err) {
      setFavoriteError(err instanceof Error ? err.message : 'Erro ao carregar favoritos');
    }
  }

  async function handleFavoriteToggle() {
    if (!movie?.imdb_id) return;

    try {
      setFavoriteLoading(true);
      setFavoriteError(null);

      if (favoriteIds.includes(movie.imdb_id)) {
        await removeFavorite(movie.imdb_id);
        setFavoriteIds((current) => current.filter((imdbId) => imdbId !== movie.imdb_id));
      } else {
        await addFavorite(movie.imdb_id);
        setFavoriteIds((current) => [...current, movie.imdb_id as string]);
      }
    } catch (err) {
      setFavoriteError(err instanceof Error ? err.message : 'Erro ao atualizar favorito');
    } finally {
      setFavoriteLoading(false);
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
  const isFavorite = Boolean(movie.imdb_id && favoriteIds.includes(movie.imdb_id));

  return (
    <div className="movie-details-page">
      <AppHeader />
      <main className="movie-details">
      <Link to="/" className="back-link">← Voltar</Link>
      
      <div className="details-container">
        <div className="details-poster">
          <img 
            src={getPosterUrl(movie.poster_path)} 
            alt={movie.title}
          />
        </div>
        
        <div className="details-info">
          <div className="details-heading">
            <h1>{movie.title}</h1>
            {user ? (
              <button
                type="button"
                className={isFavorite ? 'favorite-button active' : 'favorite-button'}
                disabled={!movie.imdb_id || favoriteLoading}
                onClick={handleFavoriteToggle}
              >
                {favoriteLoading ? 'Salvando...' : isFavorite ? 'Favorito' : 'Favoritar'}
              </button>
            ) : (
              <Link to="/auth" className="favorite-button">Entrar para favoritar</Link>
            )}
          </div>

          {favoriteError && <div className="inline-error">{favoriteError}</div>}
          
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
      </main>
    </div>
  );
}
