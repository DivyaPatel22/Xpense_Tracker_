"""Application configuration with PostgreSQL and Google OAuth support."""
import os
from functools import lru_cache
from typing import List
from pydantic_settings import BaseSettings
from pydantic import Field


class Settings(BaseSettings):
    """Application settings loaded from environment variables."""

    # ── Application ──────────────────────────────────────────────
    APP_NAME: str = "Xpense Tracker"
    APP_VERSION: str = "2.0.0"
    DEBUG: bool = Field(default=True)

    # ── Database (PostgreSQL) ────────────────────────────────────
    DATABASE_URL: str = Field(
        default="postgresql://postgres:postgres@localhost:5432/expenseiq"
    )

    # ── JWT ──────────────────────────────────────────────────────
    JWT_SECRET_KEY: str = Field(
        default="change-this-to-a-very-long-random-secret-key-min-32-chars!"
    )
    JWT_ALGORITHM: str = "HS256"
    JWT_ACCESS_TOKEN_EXPIRE_HOURS: int = 24
    JWT_REFRESH_TOKEN_EXPIRE_DAYS: int = 7

    # ── Google OAuth 2.0 ─────────────────────────────────────────
    GOOGLE_CLIENT_ID: str = Field(default="")
    GOOGLE_CLIENT_SECRET: str = Field(default="")
    GOOGLE_REDIRECT_URI: str = Field(
        default="http://localhost:8000/api/v1/auth/google/callback"
    )

    # ── Frontend ─────────────────────────────────────────────────
    FRONTEND_URL: str = Field(default="http://localhost:5173")

    # ── CORS ─────────────────────────────────────────────────────
    CORS_ORIGINS: List[str] = [
        "http://localhost:3000",
        "http://localhost:5173",
        "http://127.0.0.1:3000",
        "http://127.0.0.1:5173",
    ]

    # ── Password Reset ───────────────────────────────────────────
    RESET_PASSWORD_TOKEN_EXPIRE_HOURS: int = 1

    # ── Email / SMTP ─────────────────────────────────────────────
    SMTP_SERVER: str = Field(default="smtp.gmail.com")
    SMTP_PORT: int = Field(default=587)
    SMTP_USERNAME: str = Field(default="")
    SMTP_PASSWORD: str = Field(default="")
    SMTP_FROM_EMAIL: str = Field(default="noreply@expenseiq.com")

    model_config = {
        "env_file": ".env",
        "case_sensitive": True,
    }


@lru_cache()
def get_settings() -> Settings:
    """Return cached settings instance."""
    return Settings()
