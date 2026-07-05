from fastapi import APIRouter, Query

from ..schemas import MovieDetailsRead, MovieSearchResponse
from ..services.omdb import get_movie_by_imdb_id, search_movies, to_movie_details

router = APIRouter(prefix="/movies", tags=["Movies"])

DEFAULT_CATALOG_QUERY = "star"


@router.get("/search", response_model=MovieSearchResponse)
async def search_movie_catalog(
    query: str = Query(DEFAULT_CATALOG_QUERY, min_length=1),
    page: int = Query(1, ge=1, le=100),
) -> dict:
    return await search_movies(query=query, page=page)


@router.get("/{imdb_id}", response_model=MovieDetailsRead)
async def get_movie_details(imdb_id: str) -> dict[str, str]:
    movie = await get_movie_by_imdb_id(imdb_id)
    return to_movie_details(movie)
