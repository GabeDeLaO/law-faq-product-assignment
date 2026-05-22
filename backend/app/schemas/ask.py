from typing import Literal

from pydantic import BaseModel, Field

class ConversationMessage(BaseModel):
    role: Literal["user", "assistant"]
    content: str

class AskRequest(BaseModel):
    question: str = Field(..., min_length=1, max_length=2000)
    history: list[ConversationMessage] = Field(default_factory=list, max_length=20)


class FAQSource(BaseModel):
    faq_id: str
    title: str
    category: str
    score: float


class AskResponse(BaseModel):
    answer: str
    sources: list[FAQSource]
    rewritten_question: str | None = None