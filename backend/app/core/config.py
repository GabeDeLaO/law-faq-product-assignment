from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    openai_api_key: str
    sqlite_path: str = "/app/storage/sqlite/app.db"

    model_config = SettingsConfigDict(
        env_file=".env", 
        extra="ignore",
    )


settings = Settings()