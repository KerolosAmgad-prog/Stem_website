"""Environment-backed application settings."""

from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    database_url: str
    jwt_secret: str
    token_expiration_minutes: int = 60
    school_timezone: str = "Africa/Cairo"

    model_config = SettingsConfigDict(env_file=".env", extra="ignore")


settings = Settings()
