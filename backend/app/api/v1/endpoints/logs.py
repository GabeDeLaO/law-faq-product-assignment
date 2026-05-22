import json

from fastapi import APIRouter

from app.db.sqlite import get_connection
from app.schemas.logs import LogsResponse, QueryLog


router = APIRouter()


@router.get("/logs", response_model=LogsResponse)
def list_logs() -> LogsResponse:
    with get_connection() as conn:
        rows = conn.execute(
            """
            SELECT id, timestamp, question, answer, retrieved_faq_ids
            FROM query_logs
            ORDER BY timestamp DESC
            """
        ).fetchall()

    logs = [
        QueryLog(
            id=row["id"],
            timestamp=row["timestamp"],
            question=row["question"],
            answer=row["answer"],
            retrieved_faq_ids=json.loads(row["retrieved_faq_ids"]),
        )
        for row in rows
    ]
    return LogsResponse(logs=logs)