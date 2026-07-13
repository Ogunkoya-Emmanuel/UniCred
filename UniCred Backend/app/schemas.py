from datetime import datetime
from typing import Optional
from pydantic import BaseModel, EmailStr


class SkillOut(BaseModel):
    id: int
    name: str

    class Config:
        from_attributes = True


class UserCreate(BaseModel):
    email: EmailStr
    password: str
    name: str
    faculty: Optional[str] = None
    department: Optional[str] = None
    level: Optional[str] = None


class UserLogin(BaseModel):
    email: EmailStr
    password: str


class ProfileUpdate(BaseModel):
    bio: Optional[str] = None
    faculty: Optional[str] = None
    department: Optional[str] = None
    level: Optional[str] = None
    photo_url: Optional[str] = None
    contact_handle: Optional[str] = None
    skill_names: Optional[list[str]] = None  # replaces skill list if provided


class PortfolioItemCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    link: Optional[str] = ""


class PortfolioItemOut(PortfolioItemCreate):
    id: int

    class Config:
        from_attributes = True


class UserOut(BaseModel):
    id: int
    name: str
    email: EmailStr
    faculty: Optional[str]
    department: Optional[str]
    level: Optional[str]
    bio: str
    photo_url: str
    contact_handle: str
    skills: list[SkillOut] = []
    portfolio_items: list[PortfolioItemOut] = []
    avg_rating: float = 0.0
    review_count: int = 0
    last_active: Optional[datetime] = None

    class Config:
        from_attributes = True


class UserSearchResult(BaseModel):
    id: int
    name: str
    faculty: Optional[str]
    skills: list[SkillOut] = []
    avg_rating: float = 0.0
    review_count: int = 0
    last_active: Optional[datetime] = None

    class Config:
        from_attributes = True


class ReviewCreate(BaseModel):
    target_id: int
    rating: int
    text: Optional[str] = ""


class ReviewOut(BaseModel):
    id: int
    author_id: int
    author_name: str
    rating: int
    text: str
    created_at: datetime

    class Config:
        from_attributes = True


class SkillRequestCreate(BaseModel):
    title: str
    description: Optional[str] = ""
    skill_name: Optional[str] = None


class SkillRequestOut(BaseModel):
    id: int
    author_id: int
    author_name: str
    title: str
    description: str
    skill: Optional[SkillOut] = None
    created_at: datetime

    class Config:
        from_attributes = True


class Token(BaseModel):
    access_token: str
    token_type: str = "bearer"
