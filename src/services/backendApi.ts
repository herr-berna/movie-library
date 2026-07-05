const BACKEND_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';
const TOKEN_STORAGE_KEY = 'movie_library_token';

export interface RegisterPayload {
  username: string;
  email: string;
  password: string;
}

export interface LoginPayload {
  username: string;
  password: string;
}

export interface UserProfile {
  id: number;
  username: string;
  email: string;
  created_at: string;
}

export interface Favorite {
  imdb_id: string;
  added_at: string;
}

export interface FavoriteDetails {
  imdb_id: string;
  title: string;
  year: string;
  poster: string;
  genre: string;
  runtime: string;
  imdb_rating: string;
}

export function getStoredToken(): string | null {
  return localStorage.getItem(TOKEN_STORAGE_KEY);
}

export function storeToken(token: string) {
  localStorage.setItem(TOKEN_STORAGE_KEY, token);
}

export function clearStoredToken() {
  localStorage.removeItem(TOKEN_STORAGE_KEY);
}

async function request<T>(endpoint: string, options: RequestInit = {}): Promise<T> {
  const token = getStoredToken();
  const headers = new Headers(options.headers);

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }

  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const response = await fetch(`${BACKEND_BASE_URL}${endpoint}`, {
    ...options,
    headers,
  });

  if (response.status === 204) {
    return undefined as T;
  }

  const data = await response.json().catch(() => null);

  if (!response.ok) {
    const message = data?.detail || 'Erro ao comunicar com a API';
    throw new Error(Array.isArray(message) ? message[0]?.msg || 'Dados invalidos' : message);
  }

  return data as T;
}

export async function registerUser(payload: RegisterPayload): Promise<void> {
  await request('/auth/register', {
    method: 'POST',
    body: JSON.stringify(payload),
  });
}

export async function loginUser(payload: LoginPayload): Promise<string> {
  const formData = new URLSearchParams();
  formData.set('username', payload.username);
  formData.set('password', payload.password);

  const data = await request<{ access_token: string }>('/auth/login', {
    method: 'POST',
    headers: { 'Content-Type': 'application/x-www-form-urlencoded' },
    body: formData,
  });

  storeToken(data.access_token);
  return data.access_token;
}

export async function getCurrentUser(): Promise<UserProfile> {
  return request<UserProfile>('/users/me');
}

export async function getFavorites(): Promise<Favorite[]> {
  return request<Favorite[]>('/favorites');
}

export async function getFavoriteDetails(): Promise<FavoriteDetails[]> {
  return request<FavoriteDetails[]>('/favorites/details');
}

export async function addFavorite(imdbId: string): Promise<Favorite> {
  return request<Favorite>('/favorites', {
    method: 'POST',
    body: JSON.stringify({ imdb_id: imdbId }),
  });
}

export async function removeFavorite(imdbId: string): Promise<void> {
  await request(`/favorites/${imdbId}`, { method: 'DELETE' });
}
