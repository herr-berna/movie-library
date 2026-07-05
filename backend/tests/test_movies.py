import os
import sys
from pathlib import Path

os.environ["DATABASE_URL"] = "sqlite:///./test.db"
os.environ["JWT_SECRET_KEY"] = "test-secret"
os.environ["OMDB_API_KEY"] = "test-key"
sys.path.append(str(Path(__file__).resolve().parents[1]))

from fastapi.testclient import TestClient
from sqlalchemy import create_engine
from sqlalchemy.orm import sessionmaker
from sqlalchemy.pool import StaticPool

from app.database import Base, get_db
from app.main import app

engine = create_engine(
    "sqlite://",
    connect_args={"check_same_thread": False},
    poolclass=StaticPool,
)
TestingSessionLocal = sessionmaker(autocommit=False, autoflush=False, bind=engine)


def override_get_db():
    db = TestingSessionLocal()
    try:
        yield db
    finally:
        db.close()


app.dependency_overrides[get_db] = override_get_db
client = TestClient(app)


def setup_function():
    Base.metadata.drop_all(bind=engine)
    Base.metadata.create_all(bind=engine)


def auth_headers() -> dict[str, str]:
    client.post(
        "/auth/register",
        json={"username": "john", "email": "john@email.com", "password": "123456"},
    )
    response = client.post("/auth/login", data={"username": "john", "password": "123456"})
    token = response.json()["access_token"]
    return {"Authorization": f"Bearer {token}"}


def test_register_login_and_get_current_user():
    register_response = client.post(
        "/auth/register",
        json={"username": "john", "email": "john@email.com", "password": "123456"},
    )
    assert register_response.status_code == 201
    assert register_response.json() == {"message": "User created successfully"}

    login_response = client.post("/auth/login", data={"username": "john", "password": "123456"})
    assert login_response.status_code == 200
    assert login_response.json()["token_type"] == "bearer"

    token = login_response.json()["access_token"]
    me_response = client.get("/users/me", headers={"Authorization": f"Bearer {token}"})
    assert me_response.status_code == 200
    assert me_response.json()["username"] == "john"


def test_duplicate_registration_returns_conflict():
    payload = {"username": "john", "email": "john@email.com", "password": "123456"}
    assert client.post("/auth/register", json=payload).status_code == 201
    assert client.post("/auth/register", json=payload).status_code == 409


def test_favorites_crud_and_conflict(monkeypatch):
    async def fake_omdb_lookup(imdb_id: str) -> dict[str, str]:
        return {
            "Response": "True",
            "imdbID": imdb_id,
            "Title": "The Matrix",
            "Year": "1999",
            "Poster": "https://example.com/poster.jpg",
            "Genre": "Action, Sci-Fi",
            "Runtime": "136 min",
            "imdbRating": "8.7",
        }

    monkeypatch.setattr("app.routers.favorites.get_movie_by_imdb_id", fake_omdb_lookup)
    headers = auth_headers()

    create_response = client.post("/favorites", json={"imdb_id": "tt0133093"}, headers=headers)
    assert create_response.status_code == 201
    assert create_response.json()["imdb_id"] == "tt0133093"

    duplicate_response = client.post("/favorites", json={"imdb_id": "tt0133093"}, headers=headers)
    assert duplicate_response.status_code == 409

    list_response = client.get("/favorites", headers=headers)
    assert list_response.status_code == 200
    assert len(list_response.json()) == 1

    details_response = client.get("/favorites/details", headers=headers)
    assert details_response.status_code == 200
    assert details_response.json()[0]["title"] == "The Matrix"

    delete_response = client.delete("/favorites/tt0133093", headers=headers)
    assert delete_response.status_code == 204
    assert client.get("/favorites", headers=headers).json() == []


def test_unknown_movie_returns_not_found(monkeypatch):
    async def fake_omdb_lookup(imdb_id: str) -> dict[str, str]:
        from fastapi import HTTPException

        raise HTTPException(status_code=404, detail="Movie not found")

    monkeypatch.setattr("app.routers.favorites.get_movie_by_imdb_id", fake_omdb_lookup)
    response = client.post("/favorites", json={"imdb_id": "tt9999999"}, headers=auth_headers())
    assert response.status_code == 404


def test_movie_search_and_details(monkeypatch):
    async def fake_search_movies(query: str, page: int = 1) -> dict:
        return {
            "results": [
                {
                    "imdb_id": "tt0133093",
                    "title": "The Matrix",
                    "year": "1999",
                    "poster": "https://example.com/poster.jpg",
                    "type": "movie",
                }
            ],
            "total_results": 1,
            "page": page,
        }

    async def fake_omdb_lookup(imdb_id: str) -> dict[str, str]:
        return {
            "Response": "True",
            "imdbID": imdb_id,
            "Title": "The Matrix",
            "Year": "1999",
            "Poster": "https://example.com/poster.jpg",
            "Genre": "Action, Sci-Fi",
            "Runtime": "136 min",
            "imdbRating": "8.7",
            "Plot": "A computer hacker learns about the true nature of reality.",
            "Director": "Lana Wachowski, Lilly Wachowski",
            "Actors": "Keanu Reeves, Laurence Fishburne, Carrie-Anne Moss",
            "Type": "movie",
        }

    monkeypatch.setattr("app.routers.movies.search_movies", fake_search_movies)
    monkeypatch.setattr("app.routers.movies.get_movie_by_imdb_id", fake_omdb_lookup)

    search_response = client.get("/movies/search?query=matrix")
    assert search_response.status_code == 200
    assert search_response.json()["results"][0]["imdb_id"] == "tt0133093"

    details_response = client.get("/movies/tt0133093")
    assert details_response.status_code == 200
    assert details_response.json()["title"] == "The Matrix"
    assert details_response.json()["plot"]
