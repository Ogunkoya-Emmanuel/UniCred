from sqlalchemy.orm import Session
from sqlalchemy import func
from app import models, schemas


def user_to_out(db: Session, user: models.User) -> schemas.UserOut:
    stats = db.query(
        func.avg(models.Review.rating), func.count(models.Review.id)
    ).filter(models.Review.target_id == user.id).first()
    avg_rating = round(stats[0], 1) if stats[0] else 0.0
    review_count = stats[1] or 0

    out = schemas.UserOut.model_validate(user)
    out.avg_rating = avg_rating
    out.review_count = review_count
    return out


def user_to_search_result(db: Session, user: models.User) -> schemas.UserSearchResult:
    stats = db.query(
        func.avg(models.Review.rating), func.count(models.Review.id)
    ).filter(models.Review.target_id == user.id).first()
    avg_rating = round(stats[0], 1) if stats[0] else 0.0
    review_count = stats[1] or 0

    out = schemas.UserSearchResult.model_validate(user)
    out.avg_rating = avg_rating
    out.review_count = review_count
    return out
