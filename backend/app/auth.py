from sqlalchemy import or_
from sqlalchemy.orm import Session

from .models import User
from .security import hash_password, verify_password


def get_user_by_username_or_email(db: Session, username: str, email: str) -> User | None:
    return db.query(User).filter(or_(User.username == username, User.email == email)).first()


def authenticate_user(db: Session, username: str, password: str) -> User | None:
    user = db.query(User).filter(User.username == username).first()
    if not user or not verify_password(password, user.password_hash):
        return None
    return user


def create_user(db: Session, username: str, email: str, password: str) -> User:
    user = User(username=username, email=email, password_hash=hash_password(password))
    db.add(user)
    db.commit()
    db.refresh(user)
    return user
