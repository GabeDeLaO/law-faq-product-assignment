from datetime import datetime

from pydantic import BaseModel


class QueryLog(BaseModel):
    id: int
    timestamp: datetime
    question: str
    answer: str
    retrieved_faq_ids: list[str]


class LogsResponse(BaseModel):
    logs: list[QueryLog]