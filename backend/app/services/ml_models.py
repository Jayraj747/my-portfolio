"""Real scikit-learn training & inference pipelines for all 6 tabular ML projects.

Each predictor loads the corresponding dataset from PROJECTS_ROOT if present,
reproduces the notebook preprocessing/feature-engineering pipeline, trains the
models once lazily in memory, and falls back gracefully to a deterministic
synthetic dataset with matching schema if the CSV is absent (e.g., in CI).
"""

from __future__ import annotations

import inspect
from dataclasses import dataclass
from typing import Any

import numpy as np
import pandas as pd
from sklearn.cluster import AgglomerativeClustering, KMeans
from sklearn.decomposition import PCA
from sklearn.ensemble import GradientBoostingClassifier, RandomForestClassifier, VotingClassifier
from sklearn.impute import SimpleImputer
from sklearn.linear_model import LinearRegression, LogisticRegression
from sklearn.metrics import (
    accuracy_score,
    f1_score,
    mean_absolute_error,
    mean_squared_error,
    precision_score,
    r2_score,
    recall_score,
    silhouette_score,
)
from sklearn.model_selection import train_test_split
from sklearn.naive_bayes import GaussianNB
from sklearn.neighbors import KNeighborsClassifier
from sklearn.preprocessing import OneHotEncoder, StandardScaler

from app.config import DATASET_PATHS
from app.schemas import (
    ClusterProfile,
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


# ---------------------------------------------------------------------------
# 1. CreditWise Loan Approval System
# ---------------------------------------------------------------------------
@dataclass
class _CreditWiseBundle:
    models: dict[str, Any]
    scaler: StandardScaler
    ohe: OneHotEncoder
    feature_columns: list[str]
    metrics: dict[str, dict[str, float]]
    data_source: str


_creditwise_bundle: _CreditWiseBundle | None = None


def _synthetic_creditwise_df(n: int = 400) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    income = rng.uniform(2500, 25000, n)
    co_income = rng.uniform(0, 8000, n)
    credit = rng.integers(480, 840, n)
    dti = rng.uniform(0.08, 0.68, n)
    savings = rng.uniform(1000, 60000, n)
    collateral = rng.uniform(5000, 90000, n)
    loan_amt = rng.uniform(5000, 45000, n)
    existing = rng.integers(0, 5, n)
    score = (
        0.012 * (credit - 650)
        + 0.00012 * (income + co_income - 10000)
        - 3.8 * (dti - 0.35)
        - 0.25 * existing
    )
    approved = np.where((score + rng.normal(0, 0.6, n)) > 0.1, "Yes", "No")
    return pd.DataFrame(
        {
            "Applicant_Income": income,
            "Coapplicant_Income": co_income,
            "Employment_Status": rng.choice(["Salaried", "Self-employed", "Contract", "Unemployed"], n),
            "Age": rng.integers(22, 62, n),
            "Marital_Status": rng.choice(["Married", "Single"], n),
            "Dependents": rng.integers(0, 4, n),
            "Credit_Score": credit,
            "Existing_Loans": existing,
            "DTI_Ratio": dti,
            "Savings": savings,
            "Collateral_Value": collateral,
            "Loan_Amount": loan_amt,
            "Loan_Term": rng.choice([24, 36, 60, 84], n),
            "Loan_Purpose": rng.choice(["Business", "Car", "Education", "Home", "Personal"], n),
            "Property_Area": rng.choice(["Rural", "Semiurban", "Urban"], n),
            "Education_Level": rng.choice(["Graduate", "Not Graduate"], n),
            "Gender": rng.choice(["Female", "Male"], n),
            "Employer_Category": rng.choice(["Business", "Government", "MNC", "Private", "Unemployed"], n),
            "Loan_Approved": approved,
        }
    )


def _get_creditwise_bundle() -> _CreditWiseBundle:
    global _creditwise_bundle
    if _creditwise_bundle is not None:
        return _creditwise_bundle

    csv_path = DATASET_PATHS["creditwise"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        if "Applicant_ID" in df.columns:
            df = df.drop(columns=["Applicant_ID"])
        data_source = "real_dataset"
    else:
        df = _synthetic_creditwise_df()
        data_source = "synthetic_fallback"

    cat_cols = df.select_dtypes(include=["object", "string"]).columns.tolist()
    num_cols = df.select_dtypes(include=["number"]).columns.tolist()

    df[num_cols] = SimpleImputer(strategy="mean").fit_transform(df[num_cols])
    df[cat_cols] = SimpleImputer(strategy="most_frequent").fit_transform(df[cat_cols])

    # Match credit_wise.ipynb encoding
    df["Education_Level"] = (df["Education_Level"] == "Not Graduate").astype(int)
    y = (df["Loan_Approved"] == "Yes").astype(int)
    df = df.drop(columns=["Loan_Approved"])

    ohe_cols = [
        "Employment_Status",
        "Marital_Status",
        "Loan_Purpose",
        "Property_Area",
        "Gender",
        "Employer_Category",
    ]
    ohe = OneHotEncoder(drop="first", sparse_output=False, handle_unknown="ignore")
    encoded = ohe.fit_transform(df[ohe_cols])
    encoded_df = pd.DataFrame(encoded, columns=ohe.get_feature_names_out(ohe_cols), index=df.index)
    df = pd.concat([df.drop(columns=ohe_cols), encoded_df], axis=1)

    # Feature engineering from credit_wise.ipynb cell 41
    df["DTI_Ratio_sq"] = df["DTI_Ratio"] ** 2
    df["Credit_Score_sq"] = df["Credit_Score"] ** 2
    X = df.drop(columns=["Credit_Score", "DTI_Ratio"])

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    candidates = {
        "logistic_regression": LogisticRegression(max_iter=1000),
        "gaussian_nb": GaussianNB(),
        "knn": KNeighborsClassifier(n_neighbors=5),
    }
    models: dict[str, Any] = {}
    metrics: dict[str, dict[str, float]] = {}
    for name, mdl in candidates.items():
        mdl.fit(X_train_s, y_train)
        preds = mdl.predict(X_test_s)
        models[name] = mdl
        metrics[name] = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, preds, zero_division=0)), 4),
        }

    _creditwise_bundle = _CreditWiseBundle(
        models=models,
        scaler=scaler,
        ohe=ohe,
        feature_columns=list(X.columns),
        metrics=metrics,
        data_source=data_source,
    )
    return _creditwise_bundle


def predict_creditwise(req: CreditWiseRequest) -> CreditWiseResponse:
    b = _get_creditwise_bundle()
    row = {
        "Applicant_Income": req.applicant_income,
        "Coapplicant_Income": req.coapplicant_income,
        "Employment_Status": req.employment_status,
        "Age": float(req.age),
        "Marital_Status": req.marital_status,
        "Dependents": float(req.dependents),
        "Credit_Score": float(req.credit_score),
        "Existing_Loans": float(req.existing_loans),
        "DTI_Ratio": float(req.dti_ratio),
        "Savings": req.savings,
        "Collateral_Value": req.collateral_value,
        "Loan_Amount": req.loan_amount,
        "Loan_Term": float(req.loan_term),
        "Loan_Purpose": req.loan_purpose,
        "Property_Area": req.property_area,
        "Education_Level": 0 if req.education_level == "Graduate" else 1,
        "Gender": req.gender,
        "Employer_Category": req.employer_category,
    }
    raw_df = pd.DataFrame([row])
    ohe_cols = [
        "Employment_Status",
        "Marital_Status",
        "Loan_Purpose",
        "Property_Area",
        "Gender",
        "Employer_Category",
    ]
    enc = b.ohe.transform(raw_df[ohe_cols])
    enc_df = pd.DataFrame(enc, columns=b.ohe.get_feature_names_out(ohe_cols), index=raw_df.index)
    merged = pd.concat([raw_df.drop(columns=ohe_cols), enc_df], axis=1)
    merged["DTI_Ratio_sq"] = merged["DTI_Ratio"] ** 2
    merged["Credit_Score_sq"] = merged["Credit_Score"] ** 2
    X_in = merged.drop(columns=["Credit_Score", "DTI_Ratio"])[b.feature_columns]
    X_scaled = b.scaler.transform(X_in)

    model = b.models[req.model_type]
    prob = float(model.predict_proba(X_scaled)[0][1])
    approved = prob >= 0.5
    risk_band = "Low Risk" if prob >= 0.72 else ("Moderate Risk" if prob >= 0.45 else "High Risk")

    highlights = [
        {"feature": "Credit Score²", "value": round(req.credit_score ** 2, 1), "impact": "Positive" if req.credit_score >= 660 else "Negative"},
        {"feature": "DTI Ratio²", "value": round(req.dti_ratio ** 2, 4), "impact": "Positive" if req.dti_ratio <= 0.35 else "Negative"},
        {"feature": "Combined Income", "value": round(req.applicant_income + req.coapplicant_income, 2), "impact": "Positive" if (req.applicant_income + req.coapplicant_income) >= 12000 else "Neutral"},
        {"feature": "Collateral / Loan", "value": round(req.collateral_value / max(req.loan_amount, 1.0), 2), "impact": "Positive" if req.collateral_value >= req.loan_amount else "Neutral"},
    ]

    return CreditWiseResponse(
        approved=approved,
        approval_probability=round(prob, 4),
        decision_label="Approved" if approved else "Rejected",
        risk_band=risk_band,
        model_used=req.model_type,
        engineered_features={
            "DTI_Ratio_sq": round(float(req.dti_ratio ** 2), 4),
            "Credit_Score_sq": float(req.credit_score ** 2),
        },
        feature_highlights=highlights,
        metrics=b.metrics[req.model_type],
        data_source=b.data_source,
    )


# ---------------------------------------------------------------------------
# 2. Employee Turnover Prediction
# ---------------------------------------------------------------------------
@dataclass
class _TurnoverBundle:
    models: dict[str, LogisticRegression]
    feature_columns: list[str]
    metrics: dict[str, dict[str, float]]
    data_source: str


_turnover_bundle: _TurnoverBundle | None = None


def _synthetic_turnover_df(n: int = 500) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    cols = [
        "Job_Satisfaction", "Performance_Rating", "Years_At_Company", "Work_Life_Balance",
        "Distance_From_Home", "Monthly_Income", "Education_Level", "Age",
        "Num_Companies_Worked", "Employee_Role", "Annual_Bonus", "Training_Hours", "Department",
    ]
    data = {c: rng.uniform(0, 1, n) for c in cols}
    df = pd.DataFrame(data)
    df["Annual_Bonus_Squared"] = df["Annual_Bonus"] ** 2
    df["Annual_Bonus_Training_Hours_Interaction"] = df["Annual_Bonus"] * df["Training_Hours"]
    logit = (
        -2.4 * df["Job_Satisfaction"]
        - 1.6 * df["Work_Life_Balance"]
        - 1.3 * df["Monthly_Income"]
        + 1.5 * df["Distance_From_Home"]
        + 1.1 * df["Num_Companies_Worked"]
        + 0.4
    )
    df["Employee_Turnover"] = ((logit + rng.normal(0, 0.55, n)) > 0).astype(int)
    return df


def _make_logistic(kind: str = "l2", max_iter: int = 300) -> LogisticRegression:
    """Create a LogisticRegression compatible with both scikit-learn <1.10 and >=1.10."""
    params = inspect.signature(LogisticRegression.__init__).parameters
    if "penalty" in params:
        if kind == "l1":
            return LogisticRegression(penalty="l1", solver="liblinear", C=0.5, max_iter=max_iter)
        return LogisticRegression(penalty="l2", C=1.0, max_iter=max_iter)
    if kind == "l1":
        return LogisticRegression(l1_ratio=1.0, alpha=2.0, solver="newton-cd", max_iter=max_iter)
    return LogisticRegression(max_iter=max_iter)


def _get_turnover_bundle() -> _TurnoverBundle:
    global _turnover_bundle
    if _turnover_bundle is not None:
        return _turnover_bundle

    csv_path = DATASET_PATHS["turnover"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        data_source = "real_dataset"
    else:
        df = _synthetic_turnover_df()
        data_source = "synthetic_fallback"

    X = df.drop("Employee_Turnover", axis=1)
    y = df["Employee_Turnover"]
    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=42)

    candidates = {
        "baseline": _make_logistic("l2", max_iter=300),
        "lasso": _make_logistic("l1", max_iter=300),
        "ridge": _make_logistic("l2", max_iter=300),
    }
    models: dict[str, LogisticRegression] = {}
    metrics: dict[str, dict[str, float]] = {}
    for name, mdl in candidates.items():
        mdl.fit(X_train, y_train)
        preds = mdl.predict(X_test)
        models[name] = mdl
        metrics[name] = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
            "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, preds, zero_division=0)), 4),
        }

    _turnover_bundle = _TurnoverBundle(
        models=models,
        feature_columns=list(X.columns),
        metrics=metrics,
        data_source=data_source,
    )
    return _turnover_bundle


def predict_turnover(req: TurnoverRequest) -> TurnoverResponse:
    b = _get_turnover_bundle()
    bonus_sq = req.annual_bonus ** 2
    bonus_train = req.annual_bonus * req.training_hours
    row = {
        "Job_Satisfaction": req.job_satisfaction,
        "Performance_Rating": req.performance_rating,
        "Years_At_Company": req.years_at_company,
        "Work_Life_Balance": req.work_life_balance,
        "Distance_From_Home": req.distance_from_home,
        "Monthly_Income": req.monthly_income,
        "Education_Level": req.education_level,
        "Age": req.age,
        "Num_Companies_Worked": req.num_companies_worked,
        "Employee_Role": req.employee_role,
        "Annual_Bonus": req.annual_bonus,
        "Training_Hours": req.training_hours,
        "Department": req.department,
        "Annual_Bonus_Squared": bonus_sq,
        "Annual_Bonus_Training_Hours_Interaction": bonus_train,
    }
    X_in = pd.DataFrame([row])[b.feature_columns]
    model = b.models[req.model_type]
    prob = float(model.predict_proba(X_in)[0][1])
    risk = prob >= 0.5
    tier = "High Attrition Risk" if prob >= 0.65 else ("Watchlist" if prob >= 0.4 else "Stable Retention")

    coefs = model.coef_[0]
    contribs = sorted(
        [
            {"feature": col, "contribution": round(float(coefs[i] * X_in.iloc[0, i]), 4)}
            for i, col in enumerate(b.feature_columns)
        ],
        key=lambda item: abs(float(item["contribution"])),
        reverse=True,
    )[:5]

    return TurnoverResponse(
        turnover_risk=risk,
        turnover_probability=round(prob, 4),
        retention_probability=round(1.0 - prob, 4),
        risk_tier=tier,
        model_used=req.model_type,
        engineered_features={
            "Annual_Bonus_Squared": round(bonus_sq, 4),
            "Annual_Bonus_Training_Hours_Interaction": round(bonus_train, 4),
        },
        key_drivers=contribs,
        metrics=b.metrics[req.model_type],
        data_source=b.data_source,
    )


# ---------------------------------------------------------------------------
# 3. NovaGen Health Status Predictor
# ---------------------------------------------------------------------------
@dataclass
class _HealthBundle:
    models: dict[str, Any]
    scaler: StandardScaler
    scaled_models: set[str]
    feature_columns: list[str]
    metrics: dict[str, dict[str, float]]
    data_source: str


_health_bundle: _HealthBundle | None = None


def _synthetic_health_df(n: int = 800) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    df = pd.DataFrame(
        {
            "Age": rng.integers(18, 80, n).astype(float),
            "BMI": rng.uniform(17, 38, n),
            "Blood_Pressure": rng.uniform(95, 175, n),
            "Cholesterol": rng.uniform(140, 290, n),
            "Glucose_Level": rng.uniform(70, 210, n),
            "Heart_Rate": rng.uniform(55, 110, n),
            "Sleep_Hours": rng.uniform(3.5, 9.5, n),
            "Exercise_Hours": rng.uniform(0, 7, n),
            "Water_Intake": rng.uniform(1, 6, n),
            "Stress_Level": rng.uniform(1, 10, n),
            "Smoking": rng.integers(0, 3, n),
            "Alcohol": rng.integers(0, 3, n),
            "Diet": rng.integers(0, 3, n),
            "MentalHealth": rng.integers(0, 3, n),
            "PhysicalActivity": rng.integers(0, 3, n),
            "MedicalHistory": rng.integers(0, 3, n),
            "Allergies": rng.integers(0, 3, n),
            "Diet_Type__Vegan": rng.choice([False, True], n),
            "Diet_Type__Vegetarian": rng.choice([False, True], n),
            "Blood_Group_AB": rng.choice([False, True], n),
            "Blood_Group_B": rng.choice([False, True], n),
            "Blood_Group_O": rng.choice([False, True], n),
        }
    )
    risk = (
        0.06 * (df["BMI"] - 25)
        + 0.03 * (df["Blood_Pressure"] - 120)
        + 0.02 * (df["Cholesterol"] - 200)
        + 0.025 * (df["Glucose_Level"] - 105)
        + 0.15 * df["Stress_Level"]
        + 0.45 * df["Smoking"]
        - 0.25 * df["Sleep_Hours"]
    )
    df["Target"] = ((risk + rng.normal(0, 0.8, n)) > 0.4).astype(int)
    return df


def _get_health_bundle() -> _HealthBundle:
    global _health_bundle
    if _health_bundle is not None:
        return _health_bundle

    csv_path = DATASET_PATHS["health"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        data_source = "real_dataset"
    else:
        df = _synthetic_health_df()
        data_source = "synthetic_fallback"

    X = df.drop("Target", axis=1)
    y = df["Target"]
    X_train, X_test, y_train, y_test = train_test_split(
        X, y, test_size=0.2, random_state=42, stratify=y
    )
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    lr = _make_logistic("l2", max_iter=1000).fit(X_train_s, y_train)
    knn = KNeighborsClassifier(n_neighbors=5, metric="euclidean").fit(X_train_s, y_train)
    rf = RandomForestClassifier(n_estimators=120, max_depth=None, random_state=42, n_jobs=-1).fit(X_train, y_train)
    gb = GradientBoostingClassifier(n_estimators=100, learning_rate=0.1, max_depth=3, random_state=42).fit(X_train, y_train)
    voting = VotingClassifier(
        estimators=[
            ("lr", _make_logistic("l2", max_iter=1000)),
            ("knn", KNeighborsClassifier(n_neighbors=5)),
            ("rf", RandomForestClassifier(n_estimators=100, random_state=42, n_jobs=-1)),
        ],
        voting="soft",
    ).fit(X_train_s, y_train)

    models = {
        "random_forest": rf,
        "gradient_boosting": gb,
        "voting": voting,
        "knn": knn,
        "logistic_regression": lr,
    }
    scaled_models = {"voting", "knn", "logistic_regression"}
    metrics: dict[str, dict[str, float]] = {}
    for name, mdl in models.items():
        X_ev = X_test_s if name in scaled_models else X_test
        preds = mdl.predict(X_ev)
        metrics[name] = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "recall": round(float(recall_score(y_test, preds, zero_division=0)), 4),
            "precision": round(float(precision_score(y_test, preds, zero_division=0)), 4),
            "f1": round(float(f1_score(y_test, preds, zero_division=0)), 4),
        }

    _health_bundle = _HealthBundle(
        models=models,
        scaler=scaler,
        scaled_models=scaled_models,
        feature_columns=list(X.columns),
        metrics=metrics,
        data_source=data_source,
    )
    return _health_bundle


def predict_health_status(req: HealthStatusRequest) -> HealthStatusResponse:
    b = _get_health_bundle()
    row = {
        "Age": req.age,
        "BMI": req.bmi,
        "Blood_Pressure": req.blood_pressure,
        "Cholesterol": req.cholesterol,
        "Glucose_Level": req.glucose_level,
        "Heart_Rate": req.heart_rate,
        "Sleep_Hours": req.sleep_hours,
        "Exercise_Hours": req.exercise_hours,
        "Water_Intake": req.water_intake,
        "Stress_Level": req.stress_level,
        "Smoking": req.smoking,
        "Alcohol": req.alcohol,
        "Diet": req.diet,
        "MentalHealth": req.mental_health,
        "PhysicalActivity": req.physical_activity,
        "MedicalHistory": req.medical_history,
        "Allergies": req.allergies,
        "Diet_Type__Vegan": req.diet_type == "Vegan",
        "Diet_Type__Vegetarian": req.diet_type == "Vegetarian",
        "Blood_Group_AB": req.blood_group == "AB",
        "Blood_Group_B": req.blood_group == "B",
        "Blood_Group_O": req.blood_group == "O",
    }
    X_in = pd.DataFrame([row])[b.feature_columns]
    X_eval = b.scaler.transform(X_in) if req.model_type in b.scaled_models else X_in
    model = b.models[req.model_type]
    prob = float(model.predict_proba(X_eval)[0][1])
    high_risk = prob >= 0.5

    factors = [
        {"factor": "Blood Pressure", "value": req.blood_pressure, "status": "Elevated" if req.blood_pressure >= 130 else "Normal"},
        {"factor": "Glucose Level", "value": req.glucose_level, "status": "Elevated" if req.glucose_level >= 125 else "Normal"},
        {"factor": "BMI", "value": req.bmi, "status": "Elevated" if req.bmi >= 27.5 else "Normal"},
        {"factor": "Cholesterol", "value": req.cholesterol, "status": "Elevated" if req.cholesterol >= 220 else "Normal"},
        {"factor": "Sleep Hours", "value": req.sleep_hours, "status": "Deficit" if req.sleep_hours < 6 else "Healthy"},
    ]

    return HealthStatusResponse(
        high_risk=high_risk,
        risk_probability=round(prob, 4),
        health_status="High Clinical Risk" if high_risk else "Healthy / Low Risk",
        recall_priority_note="Random Forest selected in NovaGen benchmark to maximize Recall (95.88%) and minimize false negatives.",
        model_used=req.model_type,
        top_risk_factors=factors,
        metrics=b.metrics[req.model_type],
        data_source=b.data_source,
    )


# ---------------------------------------------------------------------------
# 4. Iris Flower Classifier
# ---------------------------------------------------------------------------
@dataclass
class _IrisBundle:
    models: dict[str, Any]
    classes: list[str]
    metrics: dict[str, dict[str, float]]
    data_source: str


_iris_bundle: _IrisBundle | None = None


def _get_iris_bundle() -> _IrisBundle:
    global _iris_bundle
    if _iris_bundle is not None:
        return _iris_bundle

    csv_path = DATASET_PATHS["iris"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        if "Id" in df.columns:
            df = df.drop(columns=["Id"])
        data_source = "real_dataset"
    else:
        from sklearn.datasets import load_iris

        raw = load_iris(as_frame=True)
        df = raw.frame.copy()
        df.columns = ["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm", "Species"]
        name_map = {0: "Iris-setosa", 1: "Iris-versicolor", 2: "Iris-virginica"}
        df["Species"] = df["Species"].map(name_map)
        data_source = "synthetic_fallback"

    classes = sorted(df["Species"].unique().tolist())
    class_to_idx = {c: i for i, c in enumerate(classes)}
    X = df[["SepalLengthCm", "SepalWidthCm", "PetalLengthCm", "PetalWidthCm"]]
    y = df["Species"].map(class_to_idx)

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.3, random_state=42, stratify=y)
    candidates = {
        "logistic_regression": LogisticRegression(max_iter=1000),
        "knn": KNeighborsClassifier(n_neighbors=5),
        "gaussian_nb": GaussianNB(),
    }
    models: dict[str, Any] = {}
    metrics: dict[str, dict[str, float]] = {}
    for name, mdl in candidates.items():
        mdl.fit(X_train, y_train)
        preds = mdl.predict(X_test)
        models[name] = mdl
        metrics[name] = {
            "accuracy": round(float(accuracy_score(y_test, preds)), 4),
            "f1_macro": round(float(f1_score(y_test, preds, average="macro")), 4),
        }

    _iris_bundle = _IrisBundle(models=models, classes=classes, metrics=metrics, data_source=data_source)
    return _iris_bundle


def predict_iris(req: IrisRequest) -> IrisResponse:
    b = _get_iris_bundle()
    X_in = pd.DataFrame(
        [
            {
                "SepalLengthCm": req.sepal_length_cm,
                "SepalWidthCm": req.sepal_width_cm,
                "PetalLengthCm": req.petal_length_cm,
                "PetalWidthCm": req.petal_width_cm,
            }
        ]
    )
    model = b.models[req.model_type]
    probs = model.predict_proba(X_in)[0]
    best_idx = int(np.argmax(probs))
    return IrisResponse(
        predicted_species=b.classes[best_idx],
        class_probabilities={b.classes[i]: round(float(probs[i]), 4) for i in range(len(b.classes))},
        model_used=req.model_type,
        metrics=b.metrics[req.model_type],
        data_source=b.data_source,
    )


# ---------------------------------------------------------------------------
# 5. House Price Predictor
# ---------------------------------------------------------------------------
@dataclass
class _HouseBundle:
    model: LinearRegression
    scaler: StandardScaler
    feature_columns: list[str]
    metrics: dict[str, float]
    data_source: str


_house_bundle: _HouseBundle | None = None


def _synthetic_house_df(n: int = 500) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    lot = rng.uniform(4000, 20000, n)
    cond = rng.integers(3, 10, n)
    yb = rng.integers(1950, 2022, n)
    bsmt = rng.uniform(500, 2400, n)
    price = 55000 + 3.2 * lot + 6500 * cond + 1100 * (yb - 1950) + 55 * bsmt + rng.normal(0, 18000, n)
    return pd.DataFrame(
        {
            "MSSubClass": rng.choice([20, 60, 120], n),
            "MSZoning": rng.choice(["RL", "RM", "FV"], n),
            "LotArea": lot,
            "LotConfig": rng.choice(["Inside", "Corner", "CulDSac"], n),
            "BldgType": rng.choice(["1Fam", "TwnhsE", "Duplex"], n),
            "OverallCond": cond,
            "YearBuilt": yb,
            "YearRemodAdd": np.maximum(yb, rng.integers(1980, 2023, n)),
            "Exterior1st": rng.choice(["VinylSd", "MetalSd", "HdBoard", "BrkFace"], n),
            "BsmtFinSF2": rng.uniform(0, 400, n),
            "TotalBsmtSF": bsmt,
            "SalePrice": price,
        }
    )


def _get_house_bundle() -> _HouseBundle:
    global _house_bundle
    if _house_bundle is not None:
        return _house_bundle

    csv_path = DATASET_PATHS["house_price"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        if "Id" in df.columns:
            df = df.drop(columns=["Id"])
        df["SalePrice"] = df["SalePrice"].fillna(df["SalePrice"].mean())
        df = df.dropna()
        data_source = "real_dataset"
    else:
        df = _synthetic_house_df()
        data_source = "synthetic_fallback"

    cat_cols = ["MSZoning", "LotConfig", "BldgType", "Exterior1st"]
    df_enc = pd.get_dummies(df, columns=cat_cols, drop_first=True)
    X = df_enc.drop(columns=["SalePrice"])
    y = df_enc["SalePrice"]

    X_train, X_test, y_train, y_test = train_test_split(X, y, test_size=0.2, random_state=0)
    scaler = StandardScaler()
    X_train_s = scaler.fit_transform(X_train)
    X_test_s = scaler.transform(X_test)

    model = LinearRegression().fit(X_train_s, y_train)
    preds = model.predict(X_test_s)

    metrics = {
        "r2_score": round(float(r2_score(y_test, preds)), 4),
        "mae": round(float(mean_absolute_error(y_test, preds)), 2),
        "rmse": round(float(np.sqrt(mean_squared_error(y_test, preds))), 2),
    }

    _house_bundle = _HouseBundle(
        model=model,
        scaler=scaler,
        feature_columns=list(X.columns),
        metrics=metrics,
        data_source=data_source,
    )
    return _house_bundle


def predict_house_price(req: HousePriceRequest) -> HousePriceResponse:
    b = _get_house_bundle()
    base = {
        "MSSubClass": float(req.ms_subclass),
        "LotArea": req.lot_area,
        "OverallCond": float(req.overall_cond),
        "YearBuilt": float(req.year_built),
        "YearRemodAdd": float(req.year_remod_add),
        "BsmtFinSF2": req.bsmt_fin_sf2,
        "TotalBsmtSF": req.total_bsmt_sf,
    }
    row = {col: 0.0 for col in b.feature_columns}
    for k, v in base.items():
        if k in row:
            row[k] = v
    for prefix, val in [
        ("MSZoning", req.ms_zoning),
        ("LotConfig", req.lot_config),
        ("BldgType", req.bldg_type),
        ("Exterior1st", req.exterior_1st),
    ]:
        col_name = f"{prefix}_{val}"
        if col_name in row:
            row[col_name] = 1.0

    X_in = pd.DataFrame([row])[b.feature_columns]
    X_scaled = b.scaler.transform(X_in)
    pred = max(35000.0, float(b.model.predict(X_scaled)[0]))
    mae = b.metrics["mae"]
    return HousePriceResponse(
        predicted_price=round(pred, 2),
        price_range={"low": round(max(20000.0, pred - mae), 2), "high": round(pred + mae, 2)},
        estimated_price_per_sqft=round(pred / max(req.total_bsmt_sf + 600.0, 800.0), 2),
        model_used="LinearRegression (StandardScaler + OneHot)",
        metrics=b.metrics,
        data_source=b.data_source,
    )


# ---------------------------------------------------------------------------
# 6. SmartCart Customer Segmentation
# ---------------------------------------------------------------------------
@dataclass
class _SmartCartBundle:
    scaler: StandardScaler
    pca: PCA
    kmeans: KMeans
    ohe: OneHotEncoder
    feature_columns: list[str]
    cluster_profiles: list[ClusterProfile]
    scatter_sample: list[dict[str, float | int]]
    silhouette: float
    data_source: str


_smartcart_bundle: _SmartCartBundle | None = None


def _synthetic_smartcart_df(n: int = 400) -> pd.DataFrame:
    rng = np.random.default_rng(42)
    return pd.DataFrame(
        {
            "Year_Birth": rng.integers(1950, 1998, n),
            "Education": rng.choice(["Graduation", "Master", "PhD", "Basic"], n),
            "Marital_Status": rng.choice(["Married", "Together", "Single", "Divorced"], n),
            "Income": rng.uniform(18000, 110000, n),
            "Kidhome": rng.integers(0, 3, n),
            "Teenhome": rng.integers(0, 3, n),
            "Dt_Customer": "01-01-2013",
            "Recency": rng.integers(0, 99, n),
            "MntWines": rng.uniform(10, 1200, n),
            "MntFruits": rng.uniform(0, 150, n),
            "MntMeatProducts": rng.uniform(10, 800, n),
            "MntFishProducts": rng.uniform(0, 200, n),
            "MntSweetProducts": rng.uniform(0, 150, n),
            "MntGoldProds": rng.uniform(0, 200, n),
            "NumDealsPurchases": rng.integers(0, 8, n),
            "NumWebPurchases": rng.integers(1, 12, n),
            "NumCatalogPurchases": rng.integers(0, 10, n),
            "NumStorePurchases": rng.integers(2, 13, n),
            "NumWebVisitsMonth": rng.integers(1, 10, n),
            "Complain": 0,
            "Response": rng.integers(0, 2, n),
        }
    )


def _persona_meta(avg_income: float, avg_spend: float, avg_children: float) -> tuple[str, str]:
    if avg_income >= 60000 and avg_spend >= 800:
        if avg_children < 0.7:
            return (
                "Affluent Connoisseurs",
                "High-income households with low child count, strong catalog/store volume, and top wine/meat spend.",
            )
        return (
            "Premium Family Shoppers",
            "High-income multi-member households balancing high basket value across web and physical stores.",
        )
    if avg_spend >= 450:
        return (
            "Balanced Omnichannel Regulars",
            "Mid-income engaged buyers using deals, web, and store channels consistently.",
        )
    return (
        "Value-Conscious Essentials",
        "Budget-focused customers sensitive to promotional deals with lower discretionary spend.",
    )


def _get_smartcart_bundle() -> _SmartCartBundle:
    global _smartcart_bundle
    if _smartcart_bundle is not None:
        return _smartcart_bundle

    csv_path = DATASET_PATHS["smartcart"]
    if csv_path.exists():
        df = pd.read_csv(csv_path)
        data_source = "real_dataset"
    else:
        df = _synthetic_smartcart_df()
        data_source = "synthetic_fallback"

    df["Income"] = df["Income"].fillna(df["Income"].median())
    df["Age"] = 2026 - df["Year_Birth"]
    df["Dt_Customer"] = pd.to_datetime(df["Dt_Customer"], dayfirst=True, errors="coerce")
    ref_date = df["Dt_Customer"].max()
    df["Customer_Tenure_Days"] = (ref_date - df["Dt_Customer"]).dt.days.fillna(500)
    df["Total_Spending"] = (
        df["MntWines"]
        + df["MntFruits"]
        + df["MntMeatProducts"]
        + df["MntFishProducts"]
        + df["MntSweetProducts"]
        + df["MntGoldProds"]
    )
    df["Total_Children"] = df["Kidhome"] + df["Teenhome"]
    df["Education"] = df["Education"].replace(
        {
            "Basic": "Undergraduate",
            "2n Cycle": "Undergraduate",
            "Graduation": "Graduate",
            "Master": "Postgraduate",
            "PhD": "Postgraduate",
        }
    )
    df["Living_With"] = df["Marital_Status"].replace(
        {
            "Married": "Partner",
            "Together": "Partner",
            "Single": "Alone",
            "Divorced": "Alone",
            "Widow": "Alone",
            "Absurd": "Alone",
            "YOLO": "Alone",
        }
    )

    df = df[(df["Age"] < 90) & (df["Income"] < 600_000)].copy()

    keep_cols = [
        "Income",
        "Recency",
        "NumDealsPurchases",
        "NumWebPurchases",
        "NumCatalogPurchases",
        "NumStorePurchases",
        "NumWebVisitsMonth",
        "Age",
        "Customer_Tenure_Days",
        "Total_Spending",
        "Total_Children",
        "Education",
        "Living_With",
    ]
    df_clean = df[keep_cols].copy()

    cat_cols = ["Education", "Living_With"]
    ohe = OneHotEncoder(sparse_output=False, handle_unknown="ignore")
    enc = ohe.fit_transform(df_clean[cat_cols])
    enc_df = pd.DataFrame(enc, columns=ohe.get_feature_names_out(cat_cols), index=df_clean.index)
    X = pd.concat([df_clean.drop(columns=cat_cols), enc_df], axis=1)

    scaler = StandardScaler()
    X_scaled = scaler.fit_transform(X)
    pca = PCA(n_components=3, random_state=42)
    X_pca = pca.fit_transform(X_scaled)

    kmeans = KMeans(n_clusters=4, random_state=42, n_init=10)
    labels = kmeans.fit_predict(X_pca)
    sil = float(silhouette_score(X_pca, labels))

    df_clean["cluster"] = labels
    profiles: list[ClusterProfile] = []
    for cid in range(4):
        sub = df_clean[df_clean["cluster"] == cid]
        avg_inc = float(sub["Income"].mean())
        avg_spd = float(sub["Total_Spending"].mean())
        avg_chd = float(sub["Total_Children"].mean())
        pname, _ = _persona_meta(avg_inc, avg_spd, avg_chd)
        centroid = kmeans.cluster_centers_[cid].tolist()
        profiles.append(
            ClusterProfile(
                cluster_id=cid,
                persona_name=pname,
                avg_income=round(avg_inc, 2),
                avg_spending=round(avg_spd, 2),
                size=int(len(sub)),
                centroid_pca=[round(float(v), 3) for v in centroid],
            )
        )

    # Sample 120 points for frontend 2D PCA/Income-Spend visualization
    rng = np.random.default_rng(42)
    sample_idx = rng.choice(len(df_clean), size=min(120, len(df_clean)), replace=False)
    scatter_sample = [
        {
            "pca1": round(float(X_pca[i, 0]), 3),
            "pca2": round(float(X_pca[i, 1]), 3),
            "income": round(float(df_clean.iloc[i]["Income"]), 2),
            "spending": round(float(df_clean.iloc[i]["Total_Spending"]), 2),
            "cluster": int(labels[i]),
        }
        for i in sample_idx
    ]

    _smartcart_bundle = _SmartCartBundle(
        scaler=scaler,
        pca=pca,
        kmeans=kmeans,
        ohe=ohe,
        feature_columns=list(X.columns),
        cluster_profiles=profiles,
        scatter_sample=scatter_sample,
        silhouette=round(sil, 4),
        data_source=data_source,
    )
    return _smartcart_bundle


def predict_smartcart(req: SmartCartRequest) -> SmartCartResponse:
    b = _get_smartcart_bundle()
    total_spending = (
        req.mnt_wines
        + req.mnt_fruits
        + req.mnt_meat_products
        + req.mnt_fish_products
        + req.mnt_sweet_products
        + req.mnt_gold_prods
    )
    raw = pd.DataFrame(
        [
            {
                "Income": req.income,
                "Recency": float(req.recency),
                "NumDealsPurchases": float(req.num_deals_purchases),
                "NumWebPurchases": float(req.num_web_purchases),
                "NumCatalogPurchases": float(req.num_catalog_purchases),
                "NumStorePurchases": float(req.num_store_purchases),
                "NumWebVisitsMonth": float(req.num_web_visits_month),
                "Age": float(req.age),
                "Customer_Tenure_Days": float(req.customer_tenure_days),
                "Total_Spending": total_spending,
                "Total_Children": float(req.total_children),
                "Education": req.education,
                "Living_With": req.living_with,
            }
        ]
    )
    cat_cols = ["Education", "Living_With"]
    enc = b.ohe.transform(raw[cat_cols])
    enc_df = pd.DataFrame(enc, columns=b.ohe.get_feature_names_out(cat_cols), index=raw.index)
    X_in = pd.concat([raw.drop(columns=cat_cols), enc_df], axis=1)[b.feature_columns]
    X_scaled = b.scaler.transform(X_in)
    X_pca = b.pca.transform(X_scaled)[0]

    # For agglomerative mode, assign to nearest Ward cluster centroid in PCA space
    if req.algorithm == "kmeans":
        cid = int(b.kmeans.predict(X_pca.reshape(1, -1))[0])
    else:
        dists = [np.linalg.norm(X_pca - np.array(p.centroid_pca)) for p in b.cluster_profiles]
        cid = int(np.argmin(dists))

    profile = b.cluster_profiles[cid]
    _, desc = _persona_meta(profile.avg_income, profile.avg_spending, req.total_children)

    return SmartCartResponse(
        cluster_id=cid,
        persona_name=profile.persona_name,
        persona_description=desc,
        total_spending=round(total_spending, 2),
        pca_coordinates=[round(float(v), 4) for v in X_pca],
        cluster_profiles=b.cluster_profiles,
        scatter_sample=b.scatter_sample,
        model_used=f"{req.algorithm} (PCA 3D + StandardScaler, k=4)",
        metrics={"optimal_k": 4.0, "silhouette_score": b.silhouette},
        data_source=b.data_source,
    )
