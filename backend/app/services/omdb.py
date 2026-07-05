import logging

import httpx
from fastapi import HTTPException, status

from ..settings import settings

logger = logging.getLogger(__name__)
OMDB_URL = "https://www.omdbapi.com/"


async def get_movie_by_imdb_id(imdb_id: str) -> dict[str, str]:
    if not settings.omdb_api_key:
        raise HTTPException(
            status_code=status.HTTP_503_SERVICE_UNAVAILABLE,
            detail="OMDb API key is not configured",
        )

    try:
        async with httpx.AsyncClient(timeout=10.0) as client:
            response = await client.get(
                OMDB_URL,
                params={"apikey": settings.omdb_api_key, "i": imdb_id},
            )
            response.raise_for_status()
    except httpx.HTTPError as exc:
        logger.warning("OMDb request failed for %s: %s", imdb_id, exc)
        raise HTTPException(
            status_code=status.HTTP_502_BAD_GATEWAY,
            detail="Could not reach OMDb",
        ) from exc

    data = response.json()
    if data.get("Response") == "False":
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Movie not found")
    return data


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
