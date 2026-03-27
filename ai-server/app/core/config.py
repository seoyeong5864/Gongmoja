from pydantic_settings import BaseSettings, SettingsConfigDict


class Settings(BaseSettings):
    model_config = SettingsConfigDict(env_file=".env", env_file_encoding="utf-8", extra="ignore")

    # App
    APP_ENV: str = "development"
    DEBUG: bool = True

    # KIS (공모 일정 수집)
    KIS_APP_KEY: str = ""
    KIS_APP_SECRET: str = ""
    KIS_BASE_URL: str = "https://openapi.koreainvestment.com:9443"
    KIS_TR_ID_PUB_OFFER: str = ""

    # DART
    DART_API_KEY: str = ""
    DART_RAW_BASE_DIR: str = "data/dart_raw"

    # Chroma (서버 모드, docker-compose chroma 서비스)
    CHROMA_HOST: str = ""
    CHROMA_PORT: int = 8000
    CHROMA_PERSIST_DIR: str = ""

    # RAG / 임베딩
    RAG_CHROMA_COLLECTION: str = "ipo_dart_filings"
    RAG_CHUNK_SIZE: int = 900
    RAG_CHUNK_OVERLAP: int = 120
    RAG_EMBEDDING_BACKEND: str = "sentence_transformers"
    RAG_SENTENCE_TRANSFORMER_MODEL: str = "paraphrase-multilingual-MiniLM-L12-v2"
    RAG_OPENAI_EMBEDDING_MODEL: str = "text-embedding-3-small"
    OPENAI_API_KEY: str = ""

    # LLM (GMS proxy / Google)
    GOOGLE_API_KEY: str = ""
    GMS_API_KEY: str = ""
    GMS_BASE_URL: str = "https://gms.ssafy.io/gmsapi/api.openai.com/v1"
    GMS_CHAT_MODEL: str = "gpt-5.2"

    RAG_SEED_SKIP_EXISTING: bool = True
    RAG_SEED_IPO_DELAY_SEC: float = 0.35
    RAG_SEED_EXPECT_IPO_COUNT: int = 0

    # DB
    MYSQL_HOST: str = "localhost"
    MYSQL_PORT: int = 3306
    MYSQL_USER: str = ""
    MYSQL_PASSWORD: str = ""
    MYSQL_DATABASE: str = "gongmoja"

    # Redis
    REDIS_HOST: str = "localhost"
    REDIS_PORT: int = 6379
    REDIS_PASSWORD: str = ""

    # Celery
    CELERY_BROKER_URL: str = "redis://localhost:6379/0"
    CELERY_RESULT_BACKEND: str = "redis://localhost:6379/1"

    # Internal
    INTERNAL_API_KEY: str = ""

    # Crawler
    PROXY_URL: str | None = None

    # CORS (comma-separated)
    CORS_ORIGINS: str = "http://localhost:3000,http://127.0.0.1:3000"

    # Rate limit (LLM API)
    RATE_LIMIT_ML_PER_MINUTE: int = 10

    @property
    def database_url(self) -> str:
        return (
            f"mysql+aiomysql://{self.MYSQL_USER}:{self.MYSQL_PASSWORD}"
            f"@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}?charset=utf8mb4"
        )

    @property
    def database_url_sync(self) -> str:
        return (
            f"mysql+pymysql://{self.MYSQL_USER}:{self.MYSQL_PASSWORD}"
            f"@{self.MYSQL_HOST}:{self.MYSQL_PORT}/{self.MYSQL_DATABASE}?charset=utf8mb4"
        )

    @property
    def redis_url(self) -> str:
        if self.REDIS_PASSWORD:
            return f"redis://:{self.REDIS_PASSWORD}@{self.REDIS_HOST}:{self.REDIS_PORT}/0"
        return f"redis://{self.REDIS_HOST}:{self.REDIS_PORT}/0"


settings = Settings()
