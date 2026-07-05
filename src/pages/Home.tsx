import { useState, useEffect } from 'react';
import AppHeader from '../components/AppHeader';
import MovieCard from '../components/MovieCard';
import { useAuth } from '../context/AuthContext';
import { addFavorite, getFavorites, removeFavorite } from '../services/backendApi';
import { getCatalogMovies, searchMovies } from '../services/movieApi';
import { Movie } from '../types/movie';

export default function Home() {
  const { user } = useAuth();
  const [movies, setMovies] = useState<Movie[]>([]);
  const [favoriteIds, setFavoriteIds] = useState<string[]>([]);
  const [loading, setLoading] = useState(true);
  const [favoriteLoadingId, setFavoriteLoadingId] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [favoriteError, setFavoriteError] = useState<string | null>(null);
  const [searchQuery, setSearchQuery] = useState('');

  useEffect(() => {
    fetchMovies();
  }, []);

  useEffect(() => {
    if (searchQuery.trim()) {
      performSearch();
    } else {
      fetchPopular();
    }
  }, [searchQuery]);

  useEffect(() => {
    if (user) {
      fetchFavoriteIds();
    } else {
      setFavoriteIds([]);
    }
  }, [user]);

  async function fetchPopular() {
    try {
      setLoading(true);
      setError(null);
      const data = await getCatalogMovies();
      setMovies(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar filmes');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  async function performSearch() {
    try {
      setLoading(true);
      setError(null);
      const data = await searchMovies(searchQuery);
      setMovies(data.results);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao buscar filmes');
      setMovies([]);
    } finally {
      setLoading(false);
    }
  }

  async function fetchMovies() {
    await fetchPopular();
  }

  async function fetchFavoriteIds() {
    try {
      setFavoriteError(null);
      const data = await getFavorites();
      setFavoriteIds(data.map((favorite) => favorite.imdb_id));
    } catch (err) {
      setFavoriteError(err instanceof Error ? err.message : 'Erro ao carregar favoritos');
    }
  }

  async function handleFavoriteToggle(imdbId: string) {
    if (!user) {
      setFavoriteError('Entre na sua conta para favoritar filmes');
      return;
    }

    try {
      setFavoriteLoadingId(imdbId);
      setFavoriteError(null);

      if (favoriteIds.includes(imdbId)) {
        await removeFavorite(imdbId);
        setFavoriteIds((current) => current.filter((favoriteId) => favoriteId !== imdbId));
      } else {
        await addFavorite(imdbId);
        setFavoriteIds((current) => [...current, imdbId]);
      }
    } catch (err) {
      setFavoriteError(err instanceof Error ? err.message : 'Erro ao atualizar favorito');
    } finally {
      setFavoriteLoadingId(null);
    }
  }

  return (
    <div className="home">
      <AppHeader onSearch={setSearchQuery} />

      <main className="main-content">
        {loading && <div className="loading">Carregando filmes...</div>}
        
        {error && <div className="error">Erro: {error}</div>}
        {favoriteError && <div className="error">Erro: {favoriteError}</div>}
        
        {!loading && !error && movies.length === 0 && (
          <div className="no-results">Nenhum filme encontrado.</div>
        )}
        
        {!loading && !error && movies.length > 0 && (
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard
                key={movie.imdb_id}
                movie={movie}
                isFavorite={favoriteIds.includes(movie.imdb_id)}
                favoriteLoading={favoriteLoadingId === movie.imdb_id}
                onFavoriteToggle={handleFavoriteToggle}
              />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
