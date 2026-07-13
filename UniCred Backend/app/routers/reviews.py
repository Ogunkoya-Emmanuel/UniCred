from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.deps import get_current_user
from app import models, schemas

router = APIRouter(tags=["reviews"])


@router.post("/reviews", response_model=schemas.ReviewOut)
def create_review(
    payload: schemas.ReviewCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if payload.target_id == current_user.id:
        raise HTTPException(status_code=400, detail="Can't review yourself")
    if not (1 <= payload.rating <= 5):
        raise HTTPException(status_code=400, detail="Rating must be 1-5")

    target = db.query(models.User).filter(models.User.id == payload.target_id).first()
    if not target:
        raise HTTPException(status_code=404, detail="User not found")

    review = models.Review(
        target_id=payload.target_id,
        author_id=current_user.id,
        rating=payload.rating,
        text=payload.text or "",
    )
    db.add(review)
    db.commit()
    db.refresh(review)

    return schemas.ReviewOut(
        id=review.id,
        author_id=current_user.id,
        author_name=current_user.name,
        rating=review.rating,
        text=review.text,
        created_at=review.created_at,
    )


@router.get("/profiles/{user_id}/reviews", response_model=list[schemas.ReviewOut])
def get_reviews_for_user(user_id: int, db: Session = Depends(get_db)):
    reviews = db.query(models.Review).filter(models.Review.target_id == user_id).order_by(
        models.Review.created_at.desc()
    ).all()
    return [
        schemas.ReviewOut(
            id=r.id, author_id=r.author_id, author_name=r.author.name,
            rating=r.rating, text=r.text, created_at=r.created_at,
        )
        for r in reviews
    ]


@router.post("/endorsements/{target_id}/{skill_name}")
def endorse_skill(
    target_id: int,
    skill_name: str,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    if target_id == current_user.id:
        raise HTTPException(status_code=400, detail="Can't endorse yourself")

    skill = db.query(models.Skill).filter(models.Skill.name == skill_name.strip().lower()).first()
    if not skill:
        raise HTTPException(status_code=404, detail="Skill not found")

    existing = db.query(models.Endorsement).filter(
        models.Endorsement.target_id == target_id,
        models.Endorsement.endorser_id == current_user.id,
        models.Endorsement.skill_id == skill.id,
    ).first()
    if existing:
        return {"ok": True, "already_endorsed": True}

    db.add(models.Endorsement(target_id=target_id, endorser_id=current_user.id, skill_id=skill.id))
    db.commit()
    return {"ok": True}


@router.get("/endorsements/{target_id}/count")
def endorsement_counts(target_id: int, db: Session = Depends(get_db)):
    rows = db.query(models.Skill.name, models.Endorsement.id).join(
        models.Endorsement, models.Endorsement.skill_id == models.Skill.id
    ).filter(models.Endorsement.target_id == target_id).all()

    counts: dict[str, int] = {}
    for skill_name, _ in rows:
        counts[skill_name] = counts.get(skill_name, 0) + 1
    return counts
