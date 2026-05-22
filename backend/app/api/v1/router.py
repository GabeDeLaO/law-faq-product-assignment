from fastapi import APIRouter

from app.api.v1.endpoints import ask, logs

router = APIRouter()


@router.get("/health")
def health():
    return {"status": "ok"}

router.include_router(ask.router)
router.include_router(logs.router)