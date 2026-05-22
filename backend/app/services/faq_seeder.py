import json
from pathlib import Path

from app.core.config import settings
from app.db.sqlite import get_connection


def seed_faqs() -> None:
    """Load FAQs from the JSON file and insert them into SQLite."""

    with get_connection() as conn:
        count = conn.execute("SELECT COUNT(*) FROM faqs").fetchone()[0]
        if count > 0:
            print(f"[faq_seeder] FAQs already seeded ({count} rows). Skipping.")
            return

        faqs_path = Path(settings.faqs_path)
        if not faqs_path.exists():
            raise FileNotFoundError(
                f"FAQ dataset not found at {faqs_path}. "
                "Make sure data/legal_faqs.json exists and is mounted into the container."
            )

        with faqs_path.open() as f:
            faqs = json.load(f)

        conn.executemany(
            "INSERT INTO faqs (faq_id, category, title, question, answer) VALUES (?, ?, ?, ?, ?)",
            [
                (faq["faq_id"], faq["category"], faq["title"], faq["question"], faq["answer"])
                for faq in faqs
            ],
        )
        print(f"[faq_seeder] Seeded {len(faqs)} FAQs into SQLite.")