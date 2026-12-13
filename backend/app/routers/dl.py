"""Deep Learning inference routes for MNIST Handwritten Digit Classification."""

from __future__ import annotations

from fastapi import APIRouter

from app.schemas import DigitClassifyRequest, DigitClassifyResponse
from app.services import dl_models

router = APIRouter(prefix="/api/ml", tags=["Deep Learning"])


@router.post("/digit/predict", response_model=DigitClassifyResponse)
def digit_predict(payload: DigitClassifyRequest) -> DigitClassifyResponse:
    return dl_models.predict_digit(payload)


@router.get("/digit/sample/{digit}")
def digit_sample(digit: int) -> dict[str, object]:
    return dl_models.get_digit_sample(digit)
