"""Xpense Tracker – FastAPI application entry point."""
from fastapi import FastAPI, Request
from fastapi.responses import JSONResponse
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles
from sqlalchemy.exc import SQLAlchemyError
from fastapi.exceptions import RequestValidationError
from pathlib import Path
import logging

from app.config import get_settings
from app.database import engine, Base

# Import all models to register them with Base.metadata
from app.models import *  # noqa: F401, F403

from app.routes.auth import router as auth_router
from app.routes.users import router as users_router
from app.routes.expenses import router as expenses_router
from app.routes.income import router as income_router
from app.routes.budgets import router as budgets_router
from app.routes.dashboard import router as dashboard_router
from app.routes.reports import router as reports_router
from app.routes.currency import router as currency_router
from app.routes.admin.routes import router as admin_router

logging.basicConfig(level=logging.INFO)
logger = logging.getLogger(__name__)

settings = get_settings()

# Create all tables (for development; use Alembic in production)
Base.metadata.create_all(bind=engine)

app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="Xpense Tracker – Personal Finance Tracker API with Google OAuth",
    docs_url="/docs",
    redoc_url="/redoc",
)

# ── Exception handlers ───────────────────────────────────────────

@app.exception_handler(SQLAlchemyError)
async def sqlalchemy_handler(request: Request, exc: SQLAlchemyError):
    logger.error(f"Database error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "A database error occurred.", "code": "DB_ERROR"})


@app.exception_handler(RequestValidationError)
async def validation_handler(request: Request, exc: RequestValidationError):
    logger.error(f"Validation error: {exc}")
    # Clean up the errors to make them JSON serializable (converts ValueError objects to strings)
    cleaned_errors = []
    for error in exc.errors():
        err = error.copy()
        if "ctx" in err:
            err["ctx"] = {k: str(v) for k, v in err["ctx"].items()}
        cleaned_errors.append(err)
    
    return JSONResponse(
        status_code=422, 
        content={
            "detail": "Invalid input data.", 
            "errors": cleaned_errors, 
            "code": "VALIDATION_ERROR"
        }
    )


@app.exception_handler(Exception)
async def general_handler(request: Request, exc: Exception):
    logger.error(f"Unhandled error: {exc}")
    return JSONResponse(status_code=500, content={"detail": "An unexpected error occurred.", "code": "INTERNAL_ERROR"})


# ── CORS ─────────────────────────────────────────────────────────

app.add_middleware(
    CORSMiddleware,
    allow_origins=settings.CORS_ORIGINS,
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

# ── Static files ─────────────────────────────────────────────────

Path("uploads/receipts").mkdir(parents=True, exist_ok=True)
app.mount("/uploads", StaticFiles(directory="uploads"), name="uploads")

# ── Health check ─────────────────────────────────────────────────

@app.get("/health", tags=["Health"])
async def health_check():
    return {"status": "ok", "app": settings.APP_NAME, "version": settings.APP_VERSION}


# ── Register routers ─────────────────────────────────────────────

app.include_router(auth_router, prefix="/api/v1/auth", tags=["auth"])
app.include_router(users_router, prefix="/api/v1")
app.include_router(expenses_router, prefix="/api/v1")
app.include_router(income_router, prefix="/api/v1")
app.include_router(budgets_router, prefix="/api/v1")
app.include_router(dashboard_router, prefix="/api/v1")
app.include_router(reports_router, prefix="/api/v1")
app.include_router(currency_router, prefix="/api/v1")
app.include_router(admin_router, prefix="/api/v1/admin", tags=["Admin"])
