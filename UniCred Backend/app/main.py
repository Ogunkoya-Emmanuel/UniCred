from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.database import Base, engine
from app.routers import auth, profiles, search, reviews, requests

Base.metadata.create_all(bind=engine)

app = FastAPI(title="UniCred API")

app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],  # tighten before actual deploy, fine for hackathon
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(auth.router)
app.include_router(profiles.router)
app.include_router(search.router)
app.include_router(reviews.router)
app.include_router(requests.router)


@app.get("/")
def root():
    return {"status": "UniCred API running"}
