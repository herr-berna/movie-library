from datetime import datetime

from pydantic import BaseModel, ConfigDict, EmailStr, Field


class MessageResponse(BaseModel):
    message: str


class UserCreate(BaseModel):
    username: str = Field(..., min_length=3, max_length=50)
    email: EmailStr
    password: str = Field(..., min_length=6, max_length=128)


class UserRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    id: int
    username: str
    email: EmailStr
    created_at: datetime


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"


class FavoriteCreate(BaseModel):
    imdb_id: str = Field(..., pattern=r"^tt\d{7,12}$")


class FavoriteRead(BaseModel):
    model_config = ConfigDict(from_attributes=True)

    imdb_id: str
    added_at: datetime


class FavoriteDetails(BaseModel):
    imdb_id: str
    title: str
    year: str
    poster: str
    genre: str
    runtime: str
    imdb_rating: str


class MovieSearchItem(BaseModel):
    imdb_id: str
    title: str
    year: str
    poster: str
    type: str


class MovieSearchResponse(BaseModel):
    results: list[MovieSearchItem]
    total_results: int
    page: int


class MovieDetailsRead(FavoriteDetails):
    plot: str
    director: str
    actors: str
    type: str
