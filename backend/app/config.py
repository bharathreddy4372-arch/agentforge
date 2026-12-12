import os
from pydantic_settings import BaseSettings

class Settings(BaseSettings):
    APP_NAME: str = "AgentForge AI"
    APP_VERSION: str = "1.0.0"
    ENVIRONMENT: str = "development"
    DEBUG: bool = True
    
    # Database
    DATABASE_URL: str = "sqlite:///./agentforge.db"
    
    # API & WebSocket
    HOST: str = "0.0.0.0"
    PORT: int = 8000
    CORS_ORIGINS: list[str] = ["http://localhost:5173", "http://127.0.0.1:5173", "*"]
    
    # Google AI / Gemini API
    GEMINI_API_KEY: str = os.getenv("GEMINI_API_KEY", "")
    PRIMARY_MODEL: str = "gemini-2.5-pro"
    SECONDARY_MODEL: str = "gemini-2.5-flash"
    FALLBACK_MODEL: str = "gemini-1.5-flash"
    
    # MCP Configuration
    MCP_SERVER_NAME: str = "local-knowledge-mcp"
    MCP_DEFAULT_PORT: int = 8080
    
    # Self-Healing Constraints
    MAX_RETRIES: int = 3
    INITIAL_BACKOFF_SECONDS: float = 1.0
    BACKOFF_MULTIPLIER: float = 2.0
    EXECUTION_TIMEOUT_SECONDS: int = 120
    
    class Config:
        env_file = ".env"
        extra = "ignore"

settings = Settings()
