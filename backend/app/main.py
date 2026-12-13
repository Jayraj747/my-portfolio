"""FastAPI entry point wrapping all ML, DL, and RL projects from Minor Projects."""

from __future__ import annotations

from fastapi import FastAPI
from fastapi.middleware.cors import CORSMiddleware
from fastapi.staticfiles import StaticFiles

from app.config import ALLOWED_ORIGINS, DATASET_PATHS
from app.routers import dl, ml, rl

app = FastAPI(
    title="AI & ML Portfolio Inference API",
    description="Unified FastAPI service exposing interactive inference and simulation endpoints for 9 ML, DL, and RL projects.",
    version="1.0.0",
    docs_url="/api/ml/docs",
    openapi_url="/api/ml/openapi.json",
)

app.add_middleware(
    CORSMiddleware,
    allow_origins=ALLOWED_ORIGINS,
    allow_origin_regex=r"https?://(localhost|127\.0\.0\.1|192\.168\.\d+\.\d+)(:\d+)?",
    allow_credentials=True,
    allow_methods=["*"],
    allow_headers=["*"],
)

app.include_router(ml.router)
app.include_router(dl.router)
app.include_router(rl.router)

creditwise_viz = DATASET_PATHS["creditwise_viz"]
if creditwise_viz.exists():
    app.mount(
        "/api/ml/static/creditwise-viz",
        StaticFiles(directory=str(creditwise_viz)),
        name="creditwise-viz",
    )


@app.get("/health")
@app.get("/api/ml/health")
def health_check() -> dict[str, object]:
    datasets = {name: path.exists() for name, path in DATASET_PATHS.items()}
    return {
        "status": "ok",
        "service": "minor-projects-ml-api",
        "datasets_detected": datasets,
    }


@app.get("/api/ml/models")
def list_models() -> dict[str, object]:
    return {
        "total_projects": 9,
        "categories": {"ML": 6, "DL": 1, "RL": 2},
        "endpoints": [
            {"id": "creditwise", "category": "ML", "path": "/api/ml/creditwise/predict"},
            {"id": "turnover", "category": "ML", "path": "/api/ml/turnover/predict"},
            {"id": "health-status", "category": "ML", "path": "/api/ml/health-status/predict"},
            {"id": "iris", "category": "ML", "path": "/api/ml/iris/predict"},
            {"id": "house-price", "category": "ML", "path": "/api/ml/house-price/predict"},
            {"id": "smartcart", "category": "ML", "path": "/api/ml/smartcart/predict"},
            {"id": "digit-classifier", "category": "DL", "path": "/api/ml/digit/predict"},
            {"id": "flappy-bird", "category": "RL", "path": "/api/ml/flappy-bird/simulate"},
            {"id": "mario-ddqn", "category": "RL", "path": "/api/ml/mario/simulate"},
        ],
    }
