from fastapi import APIRouter, Depends, HTTPException, Query, Response, status
from sqlalchemy.orm import Session

from ..database import get_db
from ..dependencies import get_current_user
from ..models import Favorite, User
from ..schemas import FavoriteCreate, FavoriteDetails, FavoriteRead
from ..services.omdb import get_movie_by_imdb_id, to_favorite_details

router = APIRouter(prefix="/favorites", tags=["Favorites"])


@router.get("", response_model=list[FavoriteRead])
def list_favorites(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[Favorite]:
    return (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id)
        .order_by(Favorite.added_at.desc())
        .offset(skip)
        .limit(limit)
        .all()
    )


@router.get("/details", response_model=list[FavoriteDetails])
async def list_favorite_details(
    skip: int = Query(0, ge=0),
    limit: int = Query(100, ge=1, le=100),
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> list[dict[str, str]]:
    favorites = list_favorites(skip=skip, limit=limit, current_user=current_user, db=db)
    details: list[dict[str, str]] = []
    for favorite in favorites:
        movie = await get_movie_by_imdb_id(favorite.imdb_id)
        details.append(to_favorite_details(movie))
    return details


@router.post("", response_model=FavoriteRead, status_code=status.HTTP_201_CREATED)
async def add_favorite(
    payload: FavoriteCreate,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Favorite:
    await get_movie_by_imdb_id(payload.imdb_id)

    existing_favorite = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.imdb_id == payload.imdb_id)
        .first()
    )
    if existing_favorite:
        raise HTTPException(status_code=status.HTTP_409_CONFLICT, detail="Movie already favorited")

    favorite = Favorite(user_id=current_user.id, imdb_id=payload.imdb_id)
    db.add(favorite)
    db.commit()
    db.refresh(favorite)
    return favorite


@router.delete("/{imdb_id}", status_code=status.HTTP_204_NO_CONTENT)
def delete_favorite(
    imdb_id: str,
    current_user: User = Depends(get_current_user),
    db: Session = Depends(get_db),
) -> Response:
    favorite = (
        db.query(Favorite)
        .filter(Favorite.user_id == current_user.id, Favorite.imdb_id == imdb_id)
        .first()
    )
    if not favorite:
        raise HTTPException(status_code=status.HTTP_404_NOT_FOUND, detail="Favorite not found")

    db.delete(favorite)
    db.commit()
    return Response(status_code=status.HTTP_204_NO_CONTENT)
