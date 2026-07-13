from fastapi import APIRouter, Depends, Query
from sqlalchemy.orm import Session
from sqlalchemy import func

from app.database import get_db
from app.core.serializers import user_to_search_result
from app import models, schemas

router = APIRouter(prefix="/search", tags=["search"])


@router.get("", response_model=list[schemas.UserSearchResult])
def search_users(
    skill: str | None = Query(None, description="skill name to filter by"),
    faculty: str | None = Query(None),
    db: Session = Depends(get_db),
):
    q = db.query(models.User)

    if skill:
        q = q.join(models.User.skills).filter(func.lower(models.Skill.name) == skill.strip().lower())
    if faculty:
        q = q.filter(func.lower(models.User.faculty) == faculty.strip().lower())

    users = q.all()
    results = [user_to_search_result(db, u) for u in users]

    # rank: rating first, then review count as a tiebreaker (more reviews = more trustworthy at same rating)
    results.sort(key=lambda r: (r.avg_rating, r.review_count), reverse=True)
    return results


@router.get("/leaderboard", response_model=list[schemas.UserSearchResult])
def leaderboard(faculty: str | None = Query(None), db: Session = Depends(get_db)):
    q = db.query(models.User)
    if faculty:
        q = q.filter(func.lower(models.User.faculty) == faculty.strip().lower())
    results = [user_to_search_result(db, u) for u in q.all()]
    results = [r for r in results if r.review_count > 0]
    results.sort(key=lambda r: (r.avg_rating, r.review_count), reverse=True)
    return results[:10]
