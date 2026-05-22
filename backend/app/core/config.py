from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    openai_api_key: str
    sqlite_path: str = "/app/storage/sqlite/app.db"
    faqs_path: str = "/app/data/legal_faqs.json"

    model_config = SettingsConfigDict(
        env_file=".env", 
        extra="ignore",
    )


settings = Settings()