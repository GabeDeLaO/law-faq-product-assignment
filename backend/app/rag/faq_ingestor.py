from openai import OpenAI

from app.core.config import settings
from app.db.sqlite import get_connection
from app.rag.chroma_client import collection


client = OpenAI(api_key=settings.openai_api_key)


def _faq_to_document(faq) -> str:
    """Build the text to embed for a FAQ.

    Embeds question + answer concatenated. Category and title are stored
    in metadata for display but not embedded, since they add label noise.
    """
    return f"{faq['question']}\n\n{faq['answer']}"


def ingest_faqs_into_chroma() -> None:
    """Embed FAQs and upsert them into Chroma if collection is empty."""
    existing = collection.count()
    if existing > 0:
        print(f"[faq_ingestor] Chroma already has {existing} documents. Skipping.")
        return

    with get_connection() as conn:
        faqs = conn.execute(
            """
            SELECT faq_id, category, title, question, answer
            FROM faqs
            ORDER BY faq_id
            """
        ).fetchall()

    if not faqs:
        print("[faq_ingestor] No FAQs found in SQLite. Skipping Chroma ingestion.")
        return

    documents = [_faq_to_document(faq) for faq in faqs]
    ids = [faq["faq_id"] for faq in faqs]
    metadatas = [
        {
            "faq_id": faq["faq_id"],
            "category": faq["category"],
            "title": faq["title"],
            "question": faq["question"],
            "answer": faq["answer"],
        }
        for faq in faqs
    ]

    embedding_response = client.embeddings.create(
        model=settings.embedding_model,
        input=documents,
    )
    embeddings = [item.embedding for item in embedding_response.data]

    collection.upsert(
        ids=ids,
        documents=documents,
        embeddings=embeddings,
        metadatas=metadatas,
    )
    print(f"[faq_ingestor] Ingested {len(documents)} FAQs into Chroma.")