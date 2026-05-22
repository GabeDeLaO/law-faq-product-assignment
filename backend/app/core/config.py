from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    openai_api_key: str | None = None

    model_config = SettingsConfigDict(
        env_file=".env", 
        extra="ignore",
    )

    sqlite_path: str = "/app/storage/sqlite/app.db"


settings = Settings()