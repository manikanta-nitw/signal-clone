from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "Signal Clone"
    DATABASE_URL: str = "sqlite:///./signal.db"
    JWT_SECRET: str = "super-secret-key-change-in-production"
    JWT_ALGORITHM: str = "HS256"
    ACCESS_TOKEN_EXPIRE_MINUTES: int = 10080 # 7 days
    CORS_ORIGINS: str = "http://localhost:3000"

settings = Settings()