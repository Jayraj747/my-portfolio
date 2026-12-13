"""Pytest endpoint verification for all ML, DL, and RL FastAPI routes."""

from __future__ import annotations

from fastapi.testclient import TestClient

from app.main import app

client = TestClient(app)


def test_health_and_models_registry() -> None:
    res = client.get("/api/ml/health")
    assert res.status_code == 200
    body = res.json()
    assert body["status"] == "ok"
    assert "datasets_detected" in body

    models_res = client.get("/api/ml/models")
    assert models_res.status_code == 200
    assert models_res.json()["total_projects"] == 9


def test_creditwise_predict() -> None:
    res = client.post(
        "/api/ml/creditwise/predict",
        json={
            "applicant_income": 22000,
            "coapplicant_income": 4000,
            "credit_score": 760,
            "dti_ratio": 0.22,
            "model_type": "logistic_regression",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert isinstance(data["approved"], bool)
    assert 0.0 <= data["approval_probability"] <= 1.0
    assert "Credit_Score_sq" in data["engineered_features"]


def test_turnover_predict() -> None:
    res = client.post(
        "/api/ml/turnover/predict",
        json={
            "job_satisfaction": 0.15,
            "work_life_balance": 0.2,
            "monthly_income": 0.25,
            "distance_from_home": 0.85,
            "model_type": "lasso",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert 0.0 <= data["turnover_probability"] <= 1.0
    assert len(data["key_drivers"]) == 5


def test_health_status_predict() -> None:
    res = client.post(
        "/api/ml/health-status/predict",
        json={
            "age": 54,
            "bmi": 31.2,
            "blood_pressure": 148,
            "cholesterol": 245,
            "glucose_level": 140,
            "model_type": "random_forest",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert 0.0 <= data["risk_probability"] <= 1.0
    assert "recall" in data["metrics"]


def test_iris_predict() -> None:
    res = client.post(
        "/api/ml/iris/predict",
        json={
            "sepal_length_cm": 5.1,
            "sepal_width_cm": 3.5,
            "petal_length_cm": 1.4,
            "petal_width_cm": 0.2,
            "model_type": "logistic_regression",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["predicted_species"] == "Iris-setosa"
    assert abs(sum(data["class_probabilities"].values()) - 1.0) < 0.02


def test_house_price_predict() -> None:
    res = client.post(
        "/api/ml/house-price/predict",
        json={
            "lot_area": 10500,
            "overall_cond": 7,
            "year_built": 2008,
            "total_bsmt_sf": 1350,
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert data["predicted_price"] > 50000


def test_smartcart_predict() -> None:
    res = client.post(
        "/api/ml/smartcart/predict",
        json={
            "income": 76000,
            "mnt_wines": 650,
            "mnt_meat_products": 480,
            "total_children": 0,
            "algorithm": "kmeans",
        },
    )
    assert res.status_code == 200
    data = res.json()
    assert 0 <= data["cluster_id"] <= 3
    assert len(data["cluster_profiles"]) == 4
    assert len(data["pca_coordinates"]) == 3


def test_digit_predict_and_sample() -> None:
    sample_res = client.get("/api/ml/digit/sample/3")
    assert sample_res.status_code == 200
    pixels = sample_res.json()["pixels"]
    assert len(pixels) == 784

    pred_res = client.post(
        "/api/ml/digit/predict",
        json={"pixels": pixels, "architecture": "cnn"},
    )
    assert pred_res.status_code == 200
    pred = pred_res.json()
    assert 0 <= pred["predicted_digit"] <= 9
    assert len(pred["probabilities"]) == 10


def test_flappy_bird_and_mario_simulate() -> None:
    flappy_res = client.post(
        "/api/ml/flappy-bird/simulate",
        json={"gravity": 1.0, "pipe_speed": 1.0, "gap_size": 1.1, "epsilon": 0.0, "max_steps": 60},
    )
    assert flappy_res.status_code == 200
    flappy = flappy_res.json()
    assert len(flappy["frames"]) >= 1
    assert "gamma" in flappy["hyperparameters"]

    mario_res = client.post(
        "/api/ml/mario/simulate",
        json={"exploration_rate": 0.05, "obstacle_density": 1.0, "max_steps": 60},
    )
    assert mario_res.status_code == 200
    mario = mario_res.json()
    assert len(mario["frames"]) >= 1
    assert mario["distance_x"] > 4.0
