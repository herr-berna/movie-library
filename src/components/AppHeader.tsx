import { Link, NavLink } from 'react-router-dom';
import SearchBar from './SearchBar';
import { useAuth } from '../context/AuthContext';

interface AppHeaderProps {
  onSearch?: (query: string) => void;
}

export default function AppHeader({ onSearch }: AppHeaderProps) {
  const { user, logout } = useAuth();

  return (
    <header className="header">
      <div className="header-top">
        <Link to="/" className="brand">Biblioteca de Filmes</Link>

        <nav className="nav-actions" aria-label="Navegacao principal">
          <NavLink to="/" className="nav-link">Filmes</NavLink>
          {user ? (
            <>
              <NavLink to="/profile" className="nav-link">Perfil</NavLink>
              <button type="button" className="text-button" onClick={logout}>
                Sair
              </button>
            </>
          ) : (
            <NavLink to="/auth" className="primary-link">Entrar</NavLink>
          )}
        </nav>
      </div>

      {onSearch && <SearchBar onSearch={onSearch} />}
    </header>
  );
}
