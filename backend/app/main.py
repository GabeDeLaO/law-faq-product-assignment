from fastapi import FastAPI
from app.api.v1.router import router as v1_router
from app.core.config import settings  # noqa: F401

app = FastAPI(title="Legal FAQ RAG API")

app.include_router(v1_router, prefix="/api/v1")