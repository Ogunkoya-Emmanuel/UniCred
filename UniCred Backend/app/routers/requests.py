from fastapi import APIRouter, Depends
from sqlalchemy.orm import Session

from app.database import get_db
from app.core.deps import get_current_user
from app.routers.profiles import get_or_create_skill
from app import models, schemas

router = APIRouter(prefix="/requests", tags=["requests"])


@router.post("", response_model=schemas.SkillRequestOut)
def create_request(
    payload: schemas.SkillRequestCreate,
    current_user: models.User = Depends(get_current_user),
    db: Session = Depends(get_db),
):
    skill = get_or_create_skill(db, payload.skill_name) if payload.skill_name else None

    req = models.SkillRequest(
        author_id=current_user.id,
        title=payload.title,
        description=payload.description or "",
        skill_id=skill.id if skill else None,
    )
    db.add(req)
    db.commit()
    db.refresh(req)

    return schemas.SkillRequestOut(
        id=req.id, author_id=current_user.id, author_name=current_user.name,
        title=req.title, description=req.description,
        skill=schemas.SkillOut.model_validate(skill) if skill else None,
        created_at=req.created_at,
    )


@router.get("", response_model=list[schemas.SkillRequestOut])
def list_requests(db: Session = Depends(get_db)):
    reqs = db.query(models.SkillRequest).order_by(models.SkillRequest.created_at.desc()).all()
    return [
        schemas.SkillRequestOut(
            id=r.id, author_id=r.author_id, author_name=r.author.name,
            title=r.title, description=r.description,
            skill=schemas.SkillOut.model_validate(r.skill) if r.skill else None,
            created_at=r.created_at,
        )
        for r in reqs
    ]


@router.get("/matches/{request_id}", response_model=list[schemas.UserSearchResult])
def matches_for_request(request_id: int, db: Session = Depends(get_db)):
    from app.core.serializers import user_to_search_result

    req = db.query(models.SkillRequest).filter(models.SkillRequest.id == request_id).first()
    if not req or not req.skill_id:
        return []

    users = db.query(models.User).join(models.User.skills).filter(
        models.Skill.id == req.skill_id
    ).all()
    results = [user_to_search_result(db, u) for u in users]
    results.sort(key=lambda r: (r.avg_rating, r.review_count), reverse=True)
    return results
