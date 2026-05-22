from typing import TypedDict

from openai import OpenAI

from app.core.config import settings
from app.rag.chroma_client import collection


client = OpenAI(api_key=settings.openai_api_key)


class RetrievedFAQ(TypedDict):
    faq_id: str
    title: str
    category: str
    question: str
    answer: str
    score: float


def retrieve_relevant_faqs(question: str) -> list[RetrievedFAQ]:
    """Embed the question, query Chroma, and return matches above the threshold."""

    embedding_response = client.embeddings.create(
        model=settings.embedding_model,
        input=question,
    )
    query_embedding = embedding_response.data[0].embedding

    results = collection.query(
        query_embeddings=[query_embedding],
        n_results=settings.retrieval_top_k,
    )

    ids = results["ids"][0]
    distances = results["distances"][0]
    metadatas = results["metadatas"][0]

    retrieved: list[RetrievedFAQ] = []
    for faq_id, distance, metadata in zip(ids, distances, metadatas):
        
        score = 1.0 - distance
        if score < settings.retrieval_min_score:
            continue
        retrieved.append({
            "faq_id": faq_id,
            "title": metadata["title"],
            "category": metadata["category"],
            "question": metadata["question"],
            "answer": metadata["answer"],
            "score": score,
        })

    return retrieved