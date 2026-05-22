from openai import OpenAI

from app.core.config import settings


client = OpenAI(api_key=settings.openai_api_key)


REWRITER_SYSTEM_PROMPT = """You rewrite follow-up questions into standalone questions for a legal FAQ retrieval system.

Rules:
- Output ONLY the rewritten question. No preamble, no explanation, no quotes.
- If the latest question is already standalone and clear, return it unchanged.
- If the latest question relies on prior conversation (pronouns like "it", "they", references like "what about emergencies"), rewrite it as a complete standalone question using the prior context.
- If the latest question introduces a new topic unrelated to the prior conversation, return it as-is — do not force the prior topic onto it.
- Preserve the user's original intent. Do not add facts or assumptions.
- Keep the rewrite concise and natural — phrase it as a real person would ask it."""


def rewrite_question(history: list[dict], current_question: str) -> str:
    """Rewrite a question using conversation history to produce a standalone query.

    history: list of {"role": "user"|"assistant", "content": str} dicts.
    current_question: the latest user question, which may reference prior context.

    Returns the rewritten standalone question, or the original if no rewrite was needed.
    """
    if not history:
        return current_question

    conversation_text = "\n".join(
        f"{msg['role'].capitalize()}: {msg['content']}" for msg in history
    )
    user_message = (
        f"Conversation so far:\n{conversation_text}\n\n"
        f"Latest user question: {current_question}\n\n"
        f"Rewritten standalone question:"
    )

    response = client.chat.completions.create(
        model=settings.chat_model,
        messages=[
            {"role": "system", "content": REWRITER_SYSTEM_PROMPT},
            {"role": "user", "content": user_message},
        ],
        temperature=0.0,
    )
    rewritten = response.choices[0].message.content.strip()

    # Strip surrounding quotes if the model added them despite instructions
    if rewritten.startswith('"') and rewritten.endswith('"'):
        rewritten = rewritten[1:-1].strip()

    return rewritten or current_question