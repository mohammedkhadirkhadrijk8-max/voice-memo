from contextlib import asynccontextmanager
from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from app.core.config import settings
from app.core.database import engine, Base
import app.models  # Ensures all models are registered on Base

# API Routes imports
from app.api.auth import router as auth_router
from app.api.voice import router as voice_router
from app.api.notes import router as notes_router
from app.api.chat import router as chat_router
from app.api.assignments import router as assignments_router

@asynccontextmanager
async def lifespan(app: FastAPI):
    # Automatically create database tables on startup (perfect for development/sqlite setup)
    async with engine.begin() as conn:
        await conn.run_sync(Base.metadata.create_all)
    yield
    # Shutdown logic (optional)
    await engine.dispose()

app = FastAPI(
    title=settings.PROJECT_NAME,
    lifespan=lifespan,
    version="1.0.0"
)

# Enable CORS (Cross-Origin Resource Sharing)
app.add_middleware(
    CORSMiddleware,
    allow_origins=["*"],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# Root status route
@app.get("/", tags=["status"])
async def root_status():
    return {
        "status": "online",
        "project": settings.PROJECT_NAME,
        "default_provider": settings.DEFAULT_AI_PROVIDER
    }

# Register all Routers
app.include_router(auth_router, prefix=settings.API_V1_STR)
app.include_router(voice_router, prefix=settings.API_V1_STR)
app.include_router(notes_router, prefix=settings.API_V1_STR)
app.include_router(chat_router, prefix=settings.API_V1_STR)
app.include_router(assignments_router, prefix=settings.API_V1_STR)
