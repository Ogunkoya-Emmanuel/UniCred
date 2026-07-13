# UniCred backend

FastAPI backend. Run it:

```
pip install -r requirements.txt
uvicorn app.main:app --reload
```

Docs at http://127.0.0.1:8000/docs (FastAPI auto-generates this, use it to test endpoints without Postman).

## Endpoints so far

- POST /auth/signup, POST /auth/login
- GET/PUT /profiles/me, GET /profiles/{id}
- POST/DELETE /profiles/me/portfolio
- GET /search?skill=&faculty=, GET /search/leaderboard
- POST /reviews, GET /profiles/{id}/reviews
- POST /endorsements/{target_id}/{skill_name}, GET /endorsements/{target_id}/count
- POST/GET /requests, GET /requests/matches/{id}

## Not built yet (frontend needs to handle)

- Contact button just needs to show contact_handle from profile, no messaging backend
- No image upload endpoint yet, photo_url/portfolio links are just plain strings for now — wire up file upload later if there's time
