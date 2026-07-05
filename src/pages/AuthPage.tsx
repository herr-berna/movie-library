import { FormEvent, useState } from 'react';
import { Navigate, useNavigate } from 'react-router-dom';
import AppHeader from '../components/AppHeader';
import { useAuth } from '../context/AuthContext';

type AuthMode = 'login' | 'register';

export default function AuthPage() {
  const navigate = useNavigate();
  const { user, login, register } = useAuth();
  const [mode, setMode] = useState<AuthMode>('login');
  const [username, setUsername] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [submitting, setSubmitting] = useState(false);
  const [error, setError] = useState<string | null>(null);

  if (user) {
    return <Navigate to="/profile" replace />;
  }

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setSubmitting(true);
    setError(null);

    try {
      if (mode === 'register') {
        await register(username, email, password);
      } else {
        await login(username, password);
      }
      navigate('/profile');
    } catch (err) {
      setError(err instanceof Error ? err.message : 'Nao foi possivel autenticar');
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <div className="home">
      <AppHeader />

      <main className="auth-shell">
        <section className="auth-panel">
          <div className="auth-tabs" aria-label="Modo de autenticacao">
            <button
              type="button"
              className={mode === 'login' ? 'active' : ''}
              onClick={() => setMode('login')}
            >
              Entrar
            </button>
            <button
              type="button"
              className={mode === 'register' ? 'active' : ''}
              onClick={() => setMode('register')}
            >
              Criar conta
            </button>
          </div>

          <form className="auth-form" onSubmit={handleSubmit}>
            <label>
              Usuario
              <input
                type="text"
                autoComplete="username"
                value={username}
                minLength={3}
                maxLength={50}
                required
                onChange={(event) => setUsername(event.target.value)}
              />
            </label>

            {mode === 'register' && (
              <label>
                Email
                <input
                  type="email"
                  autoComplete="email"
                  value={email}
                  required
                  onChange={(event) => setEmail(event.target.value)}
                />
              </label>
            )}

            <label>
              Senha
              <input
                type="password"
                autoComplete={mode === 'register' ? 'new-password' : 'current-password'}
                value={password}
                minLength={6}
                maxLength={128}
                required
                onChange={(event) => setPassword(event.target.value)}
              />
            </label>

            {error && <div className="inline-error">{error}</div>}

            <button type="submit" className="submit-button" disabled={submitting}>
              {submitting ? 'Enviando...' : mode === 'register' ? 'Criar conta' : 'Entrar'}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}
