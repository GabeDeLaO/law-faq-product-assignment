import json

from fastapi import APIRouter

from app.db.sqlite import get_connection
from app.rag.generator import generate_answer
from app.rag.retriever import retrieve_relevant_faqs
from app.rag.rewriter import rewrite_question
from app.schemas.ask import AskRequest, AskResponse, FAQSource


router = APIRouter()

HISTORY_CAP = 6

@router.post("/ask", response_model=AskResponse)
def ask(payload: AskRequest) -> AskResponse:
    history_dicts = [msg.model_dump() for msg in payload.history[-HISTORY_CAP:]]

    if history_dicts:
        retrieval_query = rewrite_question(history_dicts, payload.question)
    else:
        retrieval_query = payload.question

    rewritten = retrieval_query if retrieval_query != payload.question else None

    retrieved = retrieve_relevant_faqs(retrieval_query)
    answer = generate_answer(retrieval_query, retrieved, history=history_dicts)

    _log_query(payload.question, answer, [r["faq_id"] for r in retrieved])

    sources = [
        FAQSource(
            faq_id=r["faq_id"],
            title=r["title"],
            category=r["category"],
            score=r["score"],
        )
        for r in retrieved
    ]
    return AskResponse(answer=answer, sources=sources, rewritten_question=rewritten)


def _log_query(question: str, answer: str, faq_ids: list[str]) -> None:
    with get_connection() as conn:
        conn.execute(
            """
            INSERT INTO query_logs (question, answer, retrieved_faq_ids)
            VALUES (?, ?, ?)
            """,
            (question, answer, json.dumps(faq_ids)),
        )