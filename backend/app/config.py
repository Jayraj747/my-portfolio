"""Runtime configuration and dataset/artifact path resolution."""

from __future__ import annotations

import os
from pathlib import Path


def resolve_projects_root() -> Path:
    """Resolve the root directory containing the Minor Projects folders."""
    env_root = os.getenv("PROJECTS_ROOT")
    if env_root:
        return Path(env_root).resolve()
    return Path(__file__).resolve().parents[2]


PROJECTS_ROOT: Path = resolve_projects_root()
BACKEND_ROOT: Path = Path(__file__).resolve().parents[1]
ARTIFACTS_DIR: Path = BACKEND_ROOT / "artifacts"
ARTIFACTS_DIR.mkdir(parents=True, exist_ok=True)

DATASET_PATHS: dict[str, Path] = {
    "creditwise": PROJECTS_ROOT / "CraeditWise Loan System" / "loan_approval_data.csv",
    "creditwise_viz": PROJECTS_ROOT / "CraeditWise Loan System" / "visualization",
    "turnover": PROJECTS_ROOT / "Employee Turnover" / "employee_turnover.csv",
    "health": PROJECTS_ROOT / "Health Status Predictor" / "novagen_dataset.csv",
    "iris": PROJECTS_ROOT / "Iris" / "Iris.csv",
    "house_price": PROJECTS_ROOT / "Predict_House_Price" / "HousePricePrediction.csv",
    "smartcart": PROJECTS_ROOT / "SmartCart Clustering System" / "smartcart_customers.csv",
    "mnist_raw": PROJECTS_ROOT / "HandwrittenDigitClassification" / "data" / "MNIST" / "raw",
    "flappy_weights": PROJECTS_ROOT / "Flappy Bird" / "runs" / "flappybirdv0.pt",
    "flappy_log": PROJECTS_ROOT / "Flappy Bird" / "runs" / "flappybirdv0.log",
    "flappy_params": PROJECTS_ROOT / "Flappy Bird" / "parameters.yaml",
    "mario_script": PROJECTS_ROOT / "Mario" / "mario_rl_tutorial.py",
}

ALLOWED_ORIGINS: list[str] = [
    origin.strip()
    for origin in os.getenv(
        "CORS_ORIGINS",
        "http://localhost:3000,http://127.0.0.1:3000,http://localhost,http://localhost:80",
    ).split(",")
    if origin.strip()
]
