"""Pydantic v2 request and response schemas for all ML, DL, and RL endpoints."""

from __future__ import annotations

from typing import Literal
from pydantic import BaseModel, Field


# ---------------------------------------------------------------------------
# 1. CreditWise Loan Approval System
# ---------------------------------------------------------------------------
class CreditWiseRequest(BaseModel):
    applicant_income: float = Field(17795.0, ge=0, le=500000)
    coapplicant_income: float = Field(1387.0, ge=0, le=500000)
    employment_status: Literal["Salaried", "Self-employed", "Contract", "Unemployed"] = "Salaried"
    age: int = Field(38, ge=18, le=85)
    marital_status: Literal["Married", "Single"] = "Married"
    dependents: int = Field(1, ge=0, le=10)
    credit_score: int = Field(720, ge=300, le=850)
    existing_loans: int = Field(1, ge=0, le=15)
    dti_ratio: float = Field(0.28, ge=0.0, le=1.0)
    savings: float = Field(22000.0, ge=0, le=1000000)
    collateral_value: float = Field(45000.0, ge=0, le=2000000)
    loan_amount: float = Field(18000.0, ge=500, le=1000000)
    loan_term: int = Field(60, ge=12, le=360)
    loan_purpose: Literal["Business", "Car", "Education", "Home", "Personal"] = "Home"
    property_area: Literal["Rural", "Semiurban", "Urban"] = "Urban"
    education_level: Literal["Graduate", "Not Graduate"] = "Graduate"
    gender: Literal["Female", "Male"] = "Male"
    employer_category: Literal["Business", "Government", "MNC", "Private", "Unemployed"] = "MNC"
    model_type: Literal["logistic_regression", "gaussian_nb", "knn"] = "logistic_regression"


class CreditWiseResponse(BaseModel):
    approved: bool
    approval_probability: float
    decision_label: str
    risk_band: str
    model_used: str
    engineered_features: dict[str, float]
    feature_highlights: list[dict[str, str | float]]
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 2. Employee Turnover Prediction
# ---------------------------------------------------------------------------
class TurnoverRequest(BaseModel):
    job_satisfaction: float = Field(0.65, ge=0.0, le=1.0)
    performance_rating: float = Field(0.75, ge=0.0, le=1.0)
    years_at_company: float = Field(0.35, ge=0.0, le=1.0)
    work_life_balance: float = Field(0.60, ge=0.0, le=1.0)
    distance_from_home: float = Field(0.30, ge=0.0, le=1.0)
    monthly_income: float = Field(0.55, ge=0.0, le=1.0)
    education_level: float = Field(0.60, ge=0.0, le=1.0)
    age: float = Field(0.45, ge=0.0, le=1.0)
    num_companies_worked: float = Field(0.25, ge=0.0, le=1.0)
    employee_role: float = Field(0.50, ge=0.0, le=1.0)
    annual_bonus: float = Field(0.50, ge=0.0, le=1.0)
    training_hours: float = Field(0.60, ge=0.0, le=1.0)
    department: float = Field(0.50, ge=0.0, le=1.0)
    model_type: Literal["lasso", "ridge", "baseline"] = "lasso"


class TurnoverResponse(BaseModel):
    turnover_risk: bool
    turnover_probability: float
    retention_probability: float
    risk_tier: str
    model_used: str
    engineered_features: dict[str, float]
    key_drivers: list[dict[str, str | float]]
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 3. NovaGen Health Status Predictor
# ---------------------------------------------------------------------------
class HealthStatusRequest(BaseModel):
    age: float = Field(38.0, ge=1.0, le=100.0)
    bmi: float = Field(24.5, ge=12.0, le=60.0)
    blood_pressure: float = Field(118.0, ge=70.0, le=220.0)
    cholesterol: float = Field(195.0, ge=100.0, le=400.0)
    glucose_level: float = Field(96.0, ge=50.0, le=350.0)
    heart_rate: float = Field(72.0, ge=40.0, le=180.0)
    sleep_hours: float = Field(7.0, ge=1.0, le=14.0)
    exercise_hours: float = Field(3.0, ge=0.0, le=14.0)
    water_intake: float = Field(3.0, ge=0.5, le=10.0)
    stress_level: float = Field(4.0, ge=0.0, le=10.0)
    smoking: int = Field(0, ge=0, le=2)
    alcohol: int = Field(0, ge=0, le=2)
    diet: int = Field(1, ge=0, le=2)
    mental_health: int = Field(1, ge=0, le=2)
    physical_activity: int = Field(1, ge=0, le=2)
    medical_history: int = Field(0, ge=0, le=2)
    allergies: int = Field(0, ge=0, le=2)
    diet_type: Literal["Omnivore", "Vegan", "Vegetarian"] = "Omnivore"
    blood_group: Literal["A", "AB", "B", "O"] = "O"
    model_type: Literal[
        "random_forest", "gradient_boosting", "voting", "knn", "logistic_regression"
    ] = "random_forest"


class HealthStatusResponse(BaseModel):
    high_risk: bool
    risk_probability: float
    health_status: str
    recall_priority_note: str
    model_used: str
    top_risk_factors: list[dict[str, str | float]]
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 4. Iris Flower Classifier
# ---------------------------------------------------------------------------
class IrisRequest(BaseModel):
    sepal_length_cm: float = Field(5.1, ge=3.0, le=9.0)
    sepal_width_cm: float = Field(3.5, ge=1.5, le=5.5)
    petal_length_cm: float = Field(1.4, ge=0.5, le=8.0)
    petal_width_cm: float = Field(0.2, ge=0.1, le=3.5)
    model_type: Literal["logistic_regression", "knn", "gaussian_nb"] = "logistic_regression"


class IrisResponse(BaseModel):
    predicted_species: str
    class_probabilities: dict[str, float]
    model_used: str
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 5. House Price Predictor
# ---------------------------------------------------------------------------
class HousePriceRequest(BaseModel):
    ms_subclass: int = Field(60, ge=20, le=190)
    ms_zoning: Literal["RL", "RM", "FV", "RH", "C (all)"] = "RL"
    lot_area: float = Field(9500.0, ge=1000.0, le=100000.0)
    lot_config: Literal["Inside", "Corner", "CulDSac", "FR2", "FR3"] = "Inside"
    bldg_type: Literal["1Fam", "2fmCon", "Duplex", "Twnhs", "TwnhsE"] = "1Fam"
    overall_cond: int = Field(6, ge=1, le=10)
    year_built: int = Field(2004, ge=1872, le=2026)
    year_remod_add: int = Field(2006, ge=1950, le=2026)
    exterior_1st: Literal[
        "VinylSd", "MetalSd", "Wd Sdng", "HdBoard", "BrkFace", "Plywood", "CemntBd", "Stucco", "AsbShng"
    ] = "VinylSd"
    bsmt_fin_sf2: float = Field(0.0, ge=0.0, le=3000.0)
    total_bsmt_sf: float = Field(1150.0, ge=0.0, le=6000.0)


class HousePriceResponse(BaseModel):
    predicted_price: float
    price_range: dict[str, float]
    estimated_price_per_sqft: float
    model_used: str
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 6. SmartCart Customer Segmentation
# ---------------------------------------------------------------------------
class SmartCartRequest(BaseModel):
    age: int = Field(42, ge=18, le=89)
    education: Literal["Undergraduate", "Graduate", "Postgraduate"] = "Graduate"
    living_with: Literal["Partner", "Alone"] = "Partner"
    income: float = Field(68000.0, ge=1000.0, le=300000.0)
    total_children: int = Field(1, ge=0, le=6)
    recency: int = Field(32, ge=0, le=120)
    mnt_wines: float = Field(420.0, ge=0.0, le=2000.0)
    mnt_fruits: float = Field(45.0, ge=0.0, le=500.0)
    mnt_meat_products: float = Field(310.0, ge=0.0, le=2000.0)
    mnt_fish_products: float = Field(65.0, ge=0.0, le=500.0)
    mnt_sweet_products: float = Field(40.0, ge=0.0, le=500.0)
    mnt_gold_prods: float = Field(55.0, ge=0.0, le=500.0)
    num_deals_purchases: int = Field(2, ge=0, le=20)
    num_web_purchases: int = Field(6, ge=0, le=30)
    num_catalog_purchases: int = Field(4, ge=0, le=30)
    num_store_purchases: int = Field(7, ge=0, le=30)
    num_web_visits_month: int = Field(4, ge=0, le=25)
    customer_tenure_days: int = Field(520, ge=0, le=1500)
    algorithm: Literal["kmeans", "agglomerative"] = "kmeans"


class ClusterProfile(BaseModel):
    cluster_id: int
    persona_name: str
    avg_income: float
    avg_spending: float
    size: int
    centroid_pca: list[float]


class SmartCartResponse(BaseModel):
    cluster_id: int
    persona_name: str
    persona_description: str
    total_spending: float
    pca_coordinates: list[float]
    cluster_profiles: list[ClusterProfile]
    scatter_sample: list[dict[str, float | int]]
    model_used: str
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 7. Handwritten Digit Classification (CNN & RNN)
# ---------------------------------------------------------------------------
class DigitClassifyRequest(BaseModel):
    pixels: list[float] = Field(..., min_length=784, max_length=784)
    architecture: Literal["cnn", "rnn"] = "cnn"


class DigitClassifyResponse(BaseModel):
    predicted_digit: int
    confidence: float
    probabilities: list[float]
    architecture_used: str
    architecture_layers: list[str]
    metrics: dict[str, float]
    data_source: str


# ---------------------------------------------------------------------------
# 8. Flappy Bird DQN Simulation
# ---------------------------------------------------------------------------
class FlappyBirdRequest(BaseModel):
    gravity: float = Field(1.0, ge=0.5, le=2.0)
    pipe_speed: float = Field(1.0, ge=0.5, le=2.0)
    gap_size: float = Field(1.0, ge=0.6, le=1.6)
    epsilon: float = Field(0.05, ge=0.0, le=1.0)
    max_steps: int = Field(140, ge=40, le=300)
    seed: int = Field(42, ge=0, le=99999)


class FlappyFrame(BaseModel):
    step: int
    bird_y: float
    bird_vel: float
    action: int
    q_idle: float
    q_flap: float
    pipes: list[dict[str, float]]
    score: int
    reward: float
    terminated: bool


class FlappyBirdResponse(BaseModel):
    frames: list[FlappyFrame]
    total_reward: float
    pipes_cleared: int
    survival_steps: int
    hyperparameters: dict[str, float | int | str]
    training_history: list[dict[str, float | int]]
    policy_source: str
    data_source: str


# ---------------------------------------------------------------------------
# 9. Super Mario Bros DDQN Simulation
# ---------------------------------------------------------------------------
class MarioSimulateRequest(BaseModel):
    exploration_rate: float = Field(0.10, ge=0.0, le=1.0)
    jump_bias: float = Field(0.0, ge=-0.5, le=0.5)
    obstacle_density: float = Field(1.0, ge=0.5, le=1.5)
    max_steps: int = Field(120, ge=40, le=240)
    seed: int = Field(7, ge=0, le=99999)


class MarioFrame(BaseModel):
    step: int
    mario_x: float
    mario_y: float
    mario_vy: float
    action: int
    action_label: str
    q_walk: float
    q_jump: float
    td_error: float
    reward: float
    score: int
    obstacles: list[dict[str, float | str]]
    terminated: bool


class MarioSimulateResponse(BaseModel):
    frames: list[MarioFrame]
    total_reward: float
    distance_x: float
    cleared_obstacles: int
    mean_q_value: float
    architecture_summary: list[str]
    hyperparameters: dict[str, float | int | str]
    data_source: str
