from contextlib import asynccontextmanager
from fastapi import FastAPI

from app.api.v1.router import router as v1_router
from app.db.sqlite import init_db
from app.services.faq_seeder import seed_faqs
from app.rag.chroma_client import init_chroma
from app.rag.faq_ingestor import ingest_faqs_into_chroma

@asynccontextmanager
async def lifespan(app: FastAPI):
    init_db()
    seed_faqs()
    init_chroma()
    ingest_faqs_into_chroma()
    yield

app = FastAPI(
    title="Legal FAQ RAG API", 
    lifespan=lifespan
)

app.include_router(v1_router, prefix="/api/v1")