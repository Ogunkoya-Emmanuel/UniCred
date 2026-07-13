from fastapi import APIRouter, Depends, HTTPException
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.deps import get_current_user
from app.core.serializers import user_to_out
from app import models, schemas

router = APIRouter(prefix="/profiles", tags=["profiles"])


def get_or_create_skill(db: Session, name: str) -> models.Skill:
    name = name.strip().lower()
    skill = db.query(models.Skill).filter(models.Skill.name == name).first()
    if not skill:
        skill = models.Skill(name=name)
        db.add(skill)
        db.flush()
    return skill


@router.get("/me", response_model=schemas.UserOut)
def get_my_profile(current_user: models.User = Depends(get_current_user), db: Session = Depends(get_db)):
    return user_to_out(db, current_user)


@router.put("/me", response_model=schemas.UserOut)
def update_my_profile(
    payload: schemas.ProfileUpdate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    for field in ["bio", "faculty", "department", "level", "photo_url", "contact_handle"]:
        value = getattr(payload, field)
        if value is not None:
            setattr(current_user, field, value)

    if payload.skill_names is not None:
        current_user.skills = [get_or_create_skill(db, s) for s in payload.skill_names if s.strip()]

    db.commit()
    db.refresh(current_user)
    return user_to_out(db, current_user)


@router.get("/{user_id}", response_model=schemas.UserOut)
def get_profile(user_id: int, db: Session = Depends(get_db)):
    user = db.query(models.User).filter(models.User.id == user_id).first()
    if not user:
        raise HTTPException(status_code=404, detail="User not found")
    return user_to_out(db, user)


@router.post("/me/portfolio", response_model=schemas.PortfolioItemOut)
def add_portfolio_item(
    payload: schemas.PortfolioItemCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = models.PortfolioItem(owner_id=current_user.id, **payload.model_dump())
    db.add(item)
    db.commit()
    db.refresh(item)
    return item


@router.delete("/me/portfolio/{item_id}")
def delete_portfolio_item(
    item_id: int,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    item = db.query(models.PortfolioItem).filter(
        models.PortfolioItem.id == item_id, models.PortfolioItem.owner_id == current_user.id
    ).first()
    if not item:
        raise HTTPException(status_code=404, detail="Not found")
    db.delete(item)
    db.commit()
    return {"ok": True}
