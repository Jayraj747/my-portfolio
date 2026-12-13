"""Machine Learning inference routes for all 6 tabular ML projects."""

from __future__ import annotations

from fastapi import APIRouter

from app.config import DATASET_PATHS
from app.schemas import (
    CreditWiseRequest,
    CreditWiseResponse,
    HealthStatusRequest,
    HealthStatusResponse,
    HousePriceRequest,
    HousePriceResponse,
    IrisRequest,
    IrisResponse,
    SmartCartRequest,
    SmartCartResponse,
    TurnoverRequest,
    TurnoverResponse,
)
from app.services import ml_models

router = APIRouter(prefix="/api/ml", tags=["Machine Learning"])


@router.post("/creditwise/predict", response_model=CreditWiseResponse)
def creditwise_predict(payload: CreditWiseRequest) -> CreditWiseResponse:
    return ml_models.predict_creditwise(payload)


@router.get("/creditwise/charts")
def creditwise_charts() -> dict[str, list[str]]:
    viz_dir = DATASET_PATHS["creditwise_viz"]
    if not viz_dir.exists():
        return {"charts": []}
    files = sorted(f.name for f in viz_dir.iterdir() if f.suffix.lower() == ".png")
    return {"charts": [f"/api/ml/static/creditwise-viz/{name}" for name in files]}


@router.post("/turnover/predict", response_model=TurnoverResponse)
def turnover_predict(payload: TurnoverRequest) -> TurnoverResponse:
    return ml_models.predict_turnover(payload)


@router.post("/health-status/predict", response_model=HealthStatusResponse)
def health_status_predict(payload: HealthStatusRequest) -> HealthStatusResponse:
    return ml_models.predict_health_status(payload)


@router.post("/iris/predict", response_model=IrisResponse)
def iris_predict(payload: IrisRequest) -> IrisResponse:
    return ml_models.predict_iris(payload)


@router.post("/house-price/predict", response_model=HousePriceResponse)
def house_price_predict(payload: HousePriceRequest) -> HousePriceResponse:
    return ml_models.predict_house_price(payload)


@router.post("/smartcart/predict", response_model=SmartCartResponse)
def smartcart_predict(payload: SmartCartRequest) -> SmartCartResponse:
    return ml_models.predict_smartcart(payload)
