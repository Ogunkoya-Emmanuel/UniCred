from fastapi import Depends, HTTPException, status
from fastapi.security import OAuth2PasswordBearer
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.security import decode_token
from app import models

oauth2_scheme = OAuth2PasswordBearer(tokenUrl="/auth/login")


def get_current_user(token: str = Depends(oauth2_scheme), db: Session = Depends(get_db)) -> models.User:
    creds_error = HTTPException(status_code=status.HTTP_401_UNAUTHORIZED, detail="Could not validate credentials")
    payload = decode_token(token)
    if payload is None:
        raise creds_error
    user_id = payload.get("sub")
    if user_id is None:
        raise creds_error
    user = db.query(models.User).filter(models.User.id == int(user_id)).first()
    if user is None:
        raise creds_error
    return user
