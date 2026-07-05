import { useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';
import { FavoriteDetails, getFavoriteDetails, removeFavorite } from '../services/backendApi';

export default function Profile() {
  const { user, loading } = useAuth();
  const [favorites, setFavorites] = useState<FavoriteDetails[]>([]);
  const [fetching, setFetching] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [removingId, setRemovingId] = useState<string | null>(null);

  useEffect(() => {
    if (user) {
      fetchFavorites();
    }
  }, [user]);

  async function fetchFavorites() {
    try {
      setFetching(true);
      setError(null);
      const data = await getFavoriteDetails();
      setFavorites(data);
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao carregar favoritos');
    } finally {
      setFetching(false);
    }
  }

  async function handleRemove(imdbId: string) {
    try {
      setRemovingId(imdbId);
      await removeFavorite(imdbId);
      setFavorites((current) => current.filter((favorite) => favorite.imdb_id !== imdbId));
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Erro ao remover favorito');
    } finally {
      setRemovingId(null);
    }
  }

  if (loading) {
    return <div className="loading-full">Carregando perfil...</div>;
  }

  if (!user) {
    return <Navigate to="/auth" replace />;
  }

  return (
    <div className="home">
      <AppHeader />

      <main className="profile-page">
        <section className="profile-header">
          <div>
            <h1>{user.username}</h1>
            <p>{user.email}</p>
          </div>
          <div className="profile-stat">
            <strong>{favorites.length}</strong>
            <span>favoritos</span>
          </div>
        </section>

        <section className="library-section">
          <h2>Minha biblioteca</h2>

          {fetching && <div className="loading">Carregando favoritos...</div>}
          {error && <div className="error">Erro: {error}</div>}

          {!fetching && !error && favorites.length === 0 && (
            <div className="no-results">Nenhum favorito salvo ainda.</div>
          )}

          {!fetching && favorites.length > 0 && (
            <div className="favorites-grid">
              {favorites.map((favorite) => (
                <article className="favorite-card" key={favorite.imdb_id}>
                  <div className="favorite-poster">
                    <img
                      src={favorite.poster && favorite.poster !== 'N/A' ? favorite.poster : 'https://via.placeholder.com/500x750?text=No+Poster'}
                      alt={favorite.title}
                      loading="lazy"
                    />
                  </div>
                  <div className="favorite-info">
                    <h3>{favorite.title}</h3>
                    <p>{favorite.year}</p>
                    <p>{favorite.genre || 'Genero nao informado'}</p>
                    <div className="favorite-meta">
                      <span>{favorite.runtime || 'N/A'}</span>
                      <span>{favorite.imdb_rating || 'N/A'}</span>
                    </div>
                    <button
                      type="button"
                      className="danger-button"
                      disabled={removingId === favorite.imdb_id}
                      onClick={() => handleRemove(favorite.imdb_id)}
                    >
                      {removingId === favorite.imdb_id ? 'Removendo...' : 'Remover'}
                    </button>
                  </div>
                </article>
              ))}
            </div>
          )}
        </section>
      </main>
    </div>
  );
}
