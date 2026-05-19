export interface Movie {
  id: number;
  title: string;
  poster_path: string | null;
  release_date: string;
  vote_average: number;
  overview: string;
  genre_ids?: number[];
  runtime?: number;
  genres?: Genre[];
}

export interface Genre {
  id: number;
  name: string;
}

export interface ApiResponse {
  results: Movie[];
  total_pages: number;
  total_results: number;
  page: number;
}
