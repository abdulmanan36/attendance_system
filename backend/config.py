from pydantic_settings import BaseSettings
from functools import lru_cache


class Settings(BaseSettings):
    """Application settings loaded from environment variables"""
    
    # Supabase Configuration
    supabase_url: str
    supabase_key: str
    
    # Face Recognition Configuration
    face_match_threshold: float = 0.6
    
    # API Configuration
    api_title: str = "Facial Attendance System API"
    api_version: str = "1.0.0"
    api_description: str = "FastAPI backend for facial recognition-based attendance system"
    
    # CORS Configuration
    cors_origins: list = [
        "http://localhost:3000",
        "http://localhost:3001",
        "https://*.vercel.app",
    ]
    
    class Config:
        env_file = ".env"
        case_sensitive = False


@lru_cache()
def get_settings() -> Settings:
    """Get cached settings instance"""
    return Settings()
