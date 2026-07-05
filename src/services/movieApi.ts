import { ApiResponse, MovieDetails } from '../types/movie';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || 'http://localhost:8000';

async function fetchFromApi(endpoint: string, params: Record<string, string | number> = {}) {
  const url = new URL(`${API_BASE_URL}${endpoint}`);
  
  Object.entries(params).forEach(([key, value]) => {
    url.searchParams.append(key, String(value));
  });

  const response = await fetch(url.toString());
  
  if (!response.ok) {
    throw new Error(`API Error: ${response.status} - ${response.statusText}`);
  }
  
  return response.json();
}

export async function getCatalogMovies(page: number = 1): Promise<ApiResponse> {
  return fetchFromApi('/movies/search', { query: 'star', page });
}

export async function searchMovies(query: string, page: number = 1): Promise<ApiResponse> {
  return fetchFromApi('/movies/search', { query, page });
}

export async function getMovieDetails(imdbId: string): Promise<MovieDetails> {
  return fetchFromApi(`/movies/${imdbId}`);
}

export function getPosterUrl(poster: string | null): string {
  if (!poster || poster === 'N/A') {
    return 'https://via.placeholder.com/500x750?text=No+Poster';
  }
  return poster;
}
