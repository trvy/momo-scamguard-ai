from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware

from app.core.config import settings

from app.api import (
    cases,
    context,
    payment,
    network,
    report
)


app = FastAPI(
    title=settings.APP_NAME,
    version=settings.APP_VERSION,
    description="AI-powered scam detection platform"
)


# CORS configuration
app.add_middleware(
    CORSMiddleware,
    allow_origins=[
        "http://localhost:3000",
        "http://127.0.0.1:3000"
    ],
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)


# Register API routers
app.include_router(
    cases.router,
    prefix="/api/cases",
    tags=["Cases"]
)

app.include_router(
    context.router,
    prefix=settings.API_PREFIX,
    tags=["Scam Context"]
)

app.include_router(
    payment.router,
    prefix=settings.API_PREFIX,
    tags=["Payment Consistency"]
)

app.include_router(
    network.router,
    prefix=settings.API_PREFIX,
    tags=["Scam Network"]
)

app.include_router(
    report.router,
    prefix=settings.API_PREFIX,
    tags=["Risk Report"]
)


@app.get("/")
def root():
    return {
        "message": "Welcome to MoMo ScamGuard AI API",
        "version": settings.APP_VERSION
    }


@app.get("/health")
def health_check():
    return {
        "status": "healthy",
        "service": "MoMo ScamGuard AI"
    }