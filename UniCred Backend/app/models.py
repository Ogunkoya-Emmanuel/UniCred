from datetime import datetime
from sqlalchemy import Column, Integer, String, Text, DateTime, ForeignKey, Float, Table
from sqlalchemy.orm import relationship
from app.database import Base

# many-to-many: users <-> skills
user_skills = Table(
    "user_skills",
    Base.metadata,
    Column("user_id", Integer, ForeignKey("users.id"), primary_key=True),
    Column("skill_id", Integer, ForeignKey("skills.id"), primary_key=True),
)


class User(Base):
    __tablename__ = "users"

    id = Column(Integer, primary_key=True, index=True)
    email = Column(String, unique=True, index=True, nullable=False)
    hashed_password = Column(String, nullable=False)
    name = Column(String, nullable=False)
    faculty = Column(String)
    department = Column(String)
    level = Column(String)  # e.g. "300L"
    bio = Column(Text, default="")
    photo_url = Column(String, default="")
    contact_handle = Column(String, default="")  # whatsapp/email they want shown
    created_at = Column(DateTime, default=datetime.utcnow)
    last_active = Column(DateTime, default=datetime.utcnow)

    skills = relationship("Skill", secondary=user_skills, back_populates="users")
    portfolio_items = relationship("PortfolioItem", back_populates="owner", cascade="all, delete-orphan")
    reviews_received = relationship("Review", foreign_keys="Review.target_id", back_populates="target")
    reviews_written = relationship("Review", foreign_keys="Review.author_id", back_populates="author")


class Skill(Base):
    __tablename__ = "skills"

    id = Column(Integer, primary_key=True, index=True)
    name = Column(String, unique=True, index=True, nullable=False)

    users = relationship("User", secondary=user_skills, back_populates="skills")


class PortfolioItem(Base):
    __tablename__ = "portfolio_items"

    id = Column(Integer, primary_key=True, index=True)
    owner_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    link = Column(String, default="")

    owner = relationship("User", back_populates="portfolio_items")


class Review(Base):
    __tablename__ = "reviews"

    id = Column(Integer, primary_key=True, index=True)
    target_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # who's being reviewed
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)  # who wrote it
    rating = Column(Integer, nullable=False)  # 1-5
    text = Column(Text, default="")
    created_at = Column(DateTime, default=datetime.utcnow)

    target = relationship("User", foreign_keys=[target_id], back_populates="reviews_received")
    author = relationship("User", foreign_keys=[author_id], back_populates="reviews_written")


class Endorsement(Base):
    __tablename__ = "endorsements"

    id = Column(Integer, primary_key=True, index=True)
    target_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    endorser_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=False)


class SkillRequest(Base):
    __tablename__ = "skill_requests"

    id = Column(Integer, primary_key=True, index=True)
    author_id = Column(Integer, ForeignKey("users.id"), nullable=False)
    title = Column(String, nullable=False)
    description = Column(Text, default="")
    skill_id = Column(Integer, ForeignKey("skills.id"), nullable=True)
    created_at = Column(DateTime, default=datetime.utcnow)

    author = relationship("User")
    skill = relationship("Skill")
