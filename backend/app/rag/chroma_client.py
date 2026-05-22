from pathlib import Path

from chromadb import PersistentClient

from app.core.config import settings


# Ensure the persist directory exists before initializing the client
Path(settings.chroma_persist_dir).mkdir(parents=True, exist_ok=True)

client = PersistentClient(path=settings.chroma_persist_dir)

collection = client.get_or_create_collection(
    name=settings.chroma_collection_name,
    metadata={"hnsw:space": "cosine"},
)


def init_chroma() -> None:
    """Log Chroma collection status at startup."""
    print(f"[chroma] Collection '{collection.name}' ready ({collection.count()} documents).")