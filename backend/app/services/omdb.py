import logging

import httpx
from fastapi import HTTPException, status

from ..settings import settings

logger = logging.getLogger(__name__)
OMDB_URL = "https://www.omdbapi.com/"


def ensure_omdb_key() -> None:
    if not settings.omdb_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OMDb API key is not configured",
        )


async def request_omdb(params: dict[str, str | int]) -> dict:
    ensure_omdb_key()

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                OMDB_URL,
                params={"apikey": settings.omdb_api_key, **params},
            )
            response.raise_for_status()
    except httpx.HTTPError as exc:
        logger.warning("OMDb request failed for %s: %s", params, exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not reach OMDb",
        ) from exc

    return response.json()


async def get_movie_by_imdb_id(imdb_id: str) -> dict[str, str]:
    data = await request_omdb({"i": imdb_id, "plot": "full"})
    if data.get("Response") == "False":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")
    return data


async def search_movies(query: str, page: int = 1) -> dict:
    data = await request_omdb({"s": query, "page": page, "type": "movie"})
    if data.get("Response") == "False":
        return {"results": [], "total_results": 0, "page": page}

    return {
        "results": [to_search_item(movie) for movie in data.get("Search", [])],
        "total_results": int(data.get("totalResults", 0)),
        "page": page,
    }


def to_search_item(movie: dict[str, str]) -> dict[str, str]:
    return {
        "imdb_id": movie.get("imdbID", ""),
        "title": movie.get("Title", ""),
        "year": movie.get("Year", ""),
        "poster": movie.get("Poster", ""),
        "type": movie.get("Type", ""),
    }


def to_favorite_details(movie: dict[str, str]) -> dict[str, str]:
    return {
        "imdb_id": movie.get("imdbID", ""),
        "title": movie.get("Title", ""),
        "year": movie.get("Year", ""),
        "poster": movie.get("Poster", ""),
        "genre": movie.get("Genre", ""),
        "runtime": movie.get("Runtime", ""),
        "imdb_rating": movie.get("imdbRating", ""),
    }


def to_movie_details(movie: dict[str, str]) -> dict[str, str]:
    return {
        **to_favorite_details(movie),
        "plot": movie.get("Plot", ""),
        "director": movie.get("Director", ""),
        "actors": movie.get("Actors", ""),
        "type": movie.get("Type", ""),
    }
