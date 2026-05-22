import json

from fastapi import APIRouter

from app.db.sqlite import get_connection
from app.rag.generator import generate_answer
from app.rag.retriever import retrieve_relevant_faqs
from app.schemas.ask import AskRequest, AskResponse, FAQSource


router = APIRouter()


@router.post("/ask", response_model=AskResponse)
def ask(payload: AskRequest) -> AskResponse:
    retrieved = retrieve_relevant_faqs(payload.question)
    answer = generate_answer(payload.question, retrieved)

    _log_query(payload.question, answer, [r["faq_id"] for r in retrieved])

    sources = [
        FAQSource(
            faq_id=r["faq_id"], 
            title=r["title"], 
            category=r["category"], 
            score=r["score"]
        )
        for r in retrieved
    ]
    return AskResponse(answer=answer, sources=sources)


def _log_query(question: str, answer: str, faq_ids: list[str]) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO query_logs (question, answer, retrieved_faq_ids)
            VALUES (?, ?, ?)
            """,
            (question, answer, json.dumps(faq_ids)),
        )