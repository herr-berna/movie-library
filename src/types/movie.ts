export interface Movie {
  imdb_id: string;
  title: string;
  year: string;
  poster: string;
  type: string;
}

export interface MovieDetails extends Movie {
  plot: string;
  genre: string;
  runtime: string;
  imdb_rating: string;
  director: string;
  actors: string;
}

export interface ApiResponse {
  results: Movie[];
  total_results: number;
  page: number;
}
