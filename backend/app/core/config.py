import urllib.parse
from pathlib import Path
from pydantic import AliasChoices, Field
from pydantic_settings import BaseSettings, SettingsConfigDict

BACKEND_DIR = Path(__file__).resolve().parents[2]
ENV_FILE = BACKEND_DIR / ".env"


class Settings(BaseSettings):
    PROJECT_NAME: str = "Bioplast Chile - Sistema de Operaciones y Trazabilidad"
    API_V1_STR: str = "/api"

    # AWS RDS PostgreSQL (cargado desde .env o variables de entorno)
    DB_HOST: str = Field(..., validation_alias=AliasChoices("DB_HOST", "AWS_HOST_BD"))
    DB_PORT: str = Field(default="5432", validation_alias=AliasChoices("DB_PORT", "AWS_PORT_BD"))
    DB_USER: str = Field(..., validation_alias=AliasChoices("DB_USER", "AWS_USER_BD"))
    DB_PASSWORD: str = Field(..., validation_alias=AliasChoices("DB_PASSWORD", "AWS_PASSWORD_BD"))
    DB_NAME: str = Field(default="postgres", validation_alias=AliasChoices("DB_NAME", "AWS_NAME_BD"))
    DB_SCHEMA: str = Field(
        default="bdbioplastchile",
        validation_alias=AliasChoices("DB_SCHEMA", "AWS_SCHEME_BD", "AWS_SCHEMA_BD"),
    )

    # JWT & Auth
    SECRET_KEY: str = Field(
        default="bioplast_chile_super_secure_traceability_key_2026_x99!#",
        validation_alias=AliasChoices("SECRET_KEY", "JWT_SECRET_KEY"),
    )
    ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 60 * 24 * 7  # 7 days

    # Public domain for QR
    PUBLIC_DOMAIN: str = "https://appbpch.raevsi.cl"

    @property
    def SQLALCHEMY_DATABASE_URI(self) -> str:
        encoded_user = urllib.parse.quote_plus(self.DB_USER)
        encoded_password = urllib.parse.quote_plus(self.DB_PASSWORD)
        return (
            f"postgresql+psycopg2://{encoded_user}:{encoded_password}@"
            f"{self.DB_HOST}:{self.DB_PORT}/{self.DB_NAME}?options=-csearch_path%3D{self.DB_SCHEMA},bioplastchile,public"
        )

    model_config = SettingsConfigDict(
        env_file=str(ENV_FILE),
        env_file_encoding="utf-8",
        extra="allow",
    )


settings = Settings()
