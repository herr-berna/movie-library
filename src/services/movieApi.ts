import { Movie, ApiResponse } from '../types/movie';

const API_BASE_URL = 'https://api.themoviedb.org/3';
const API_KEY = import.meta.env.VITE_TMDB_API_KEY;
const IMAGE_BASE_URL = 'https://image.tmdb.org/t/p/w500';

if (!API_KEY) {
  console.warn('VITE_TMDB_API_KEY is not set. Please check your .env file.');
}

async function fetchFromApi(endpoint: string, params: Record<string, string | number> = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  
  url.searchParams.append('api_key', API_KEY || '');
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });

  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} - ${response.statusText}`);
  }
  
  return response.json();
}

export async function getPopularMovies(page: number = 1): Promise<ApiResponse> {
  return fetchFromApi('/movie/popular', { page });
}

export async function searchMovies(query: string, page: number = 1): Promise<ApiResponse> {
  return fetchFromApi('/search/movie', { query, page });
}

export async function getMovieDetails(movieId: number): Promise<Movie> {
  return fetchFromApi(`/movie/${movieId}`);
}

export function getPosterUrl(posterPath: string | null): string {
  if (!posterPath) {
    return 'https://via.placeholder.com/500x750?text=No+Poster';
  }
  return `${IMAGE_BASE_URL}${posterPath}`;
}
