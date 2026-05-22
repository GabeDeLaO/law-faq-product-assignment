from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    openai_api_key: str
    sqlite_path: str = "/app/storage/sqlite/app.db"
    faqs_path: str = "/app/data/legal_faqs.json"
    chroma_persist_dir: str = "/app/storage/chroma"
    chroma_collection_name: str = "legal_faqs"
    embedding_model: str = "text-embedding-3-small"
    chat_model: str = "gpt-4.1-mini"

    retrieval_top_k: int = 2
    retrieval_min_score: float = 0.4

    model_config = SettingsConfigDict(
        env_file=".env", 
        extra="ignore",
    )


settings = Settings()