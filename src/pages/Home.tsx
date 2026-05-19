import { useState, useEffect } from 'react';
import MovieCard from '../components/MovieCard';
import SearchBar from '../components/SearchBar';
import { getPopularMovies, searchMovies } from '../services/movieApi';
import { Movie } from '../types/movie';

export default function Home() {
  const [movies, setMovies] = useState<Movie[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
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

  async function fetchPopular() {
    try {
      setLoading(true);
      setError(null);
      const data = await getPopularMovies();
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

  return (
    <div className="home">
      <header className="header">
        <h1>Biblioteca de Filmes</h1>
        <SearchBar onSearch={setSearchQuery} />
      </header>

      <main className="main-content">
        {loading && <div className="loading">Carregando filmes...</div>}
        
        {error && <div className="error">Erro: {error}</div>}
        
        {!loading && !error && movies.length === 0 && (
          <div className="no-results">Nenhum filme encontrado.</div>
        )}
        
        {!loading && !error && movies.length > 0 && (
          <div className="movies-grid">
            {movies.map((movie) => (
              <MovieCard key={movie.id} movie={movie} />
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
