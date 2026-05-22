from openai import OpenAI

from app.core.config import settings
from app.rag.retriever import RetrievedFAQ


client = OpenAI(api_key=settings.openai_api_key)


NO_CONTEXT_RESPONSE = (
    "I don't have information on that topic in the FAQ knowledge base. "
    "For questions outside the scope of these FAQs, please consult a licensed attorney."
)


SYSTEM_PROMPT = """You are a helpful legal information assistant. Answer the user's question using ONLY the FAQ context provided.

Rules:
- Use only the information in the provided FAQs. Do not invent facts, citations, statutes, or jurisdictional details.
- If the FAQs do not adequately address the question, say so plainly. Do not stretch them to fit.
- Always end your answer with a brief reminder that this is general information, not legal advice, and the user should consult a licensed attorney about their specific situation.
- Use plain language. If a legal term appears in the FAQs, explain it.
- Do not start with "Yes" or "No" alone — always explain.
- Keep answers concise: a few sentences to a short paragraph.
- If the user asks a follow-up question, use the prior conversation for context, but ground your answer in the current FAQ context provided."""


def _format_context(faqs: list[RetrievedFAQ]) -> str:
    blocks = []
    for faq in faqs:
        blocks.append(
            f"[{faq['faq_id']}] {faq['title']}\n"
            f"Q: {faq['question']}\n"
            f"A: {faq['answer']}"
        )
    return "\n\n".join(blocks)


def generate_answer(
    question: str, 
    retrieved: list[RetrievedFAQ],
    history: list[dict] | None = None,) -> str:

    """Return a grounded answer using the retrieved FAQs as context.
    
    history: optional list of prior {"role", "content"} messages for multi-turn context."""

    if not retrieved:
        return NO_CONTEXT_RESPONSE

    context = _format_context(retrieved)
    user_message = (
        f"FAQ context:\n\n{context}\n\n"
        f"User question: {question}"
    )

    messages: list[dict] = [{"role": "system", "content": SYSTEM_PROMPT}]
    if history:
        messages.extend(history)
    messages.append({"role": "user", "content": user_message})

    response = client.chat.completions.create(
        model=settings.chat_model,
        messages=messages,
        temperature=0.3,
    )
    return response.choices[0].message.content.strip()