"use client";

import React, { useState } from "react";
import { AlertCircle, AlertTriangle, CheckCircle2, Play, Sparkles } from "lucide-react";
import { callMlApi } from "@/lib/api";
import type { SandboxType } from "@/data/projects";
import type { ApiTraceCallback } from "./types";

interface MlSandboxProps extends ApiTraceCallback {
  sandboxType: SandboxType;
}

const inputCls =
  "w-full rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-sm text-slate-900 outline-none focus:border-emerald-500 dark:border-slate-700 dark:bg-slate-950 dark:text-slate-100";
const labelCls = "block text-xs font-medium text-slate-600 dark:text-slate-400 mb-1";

function ErrorBanner({ message }: { message: string | null }) {
  if (!message) return null;
  return (
    <div className="flex items-start gap-2 rounded-lg border border-amber-500/40 bg-amber-500/10 px-3.5 py-2.5 text-xs text-amber-800 dark:text-amber-300">
      <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
      <span>{message}</span>
    </div>
  );
}

function formatBackendError(err: unknown): string {
  const msg = err instanceof Error ? err.message : "Request failed";
  return `Backend inference unavailable (${msg}). Start the FastAPI server on port 8000 or run Docker Compose.`;
}

export function MlSandbox({ sandboxType, onApiTrace }: MlSandboxProps) {
  switch (sandboxType) {
    case "creditwise":
      return <CreditWiseSandbox onApiTrace={onApiTrace} />;
    case "turnover":
      return <TurnoverSandbox onApiTrace={onApiTrace} />;
    case "iris":
      return <IrisSandbox onApiTrace={onApiTrace} />;
    case "house-price":
      return <HousePriceSandbox onApiTrace={onApiTrace} />;
    case "smartcart":
      return <SmartCartSandbox onApiTrace={onApiTrace} />;
    default:
      return null;
  }
}

async function runTraced<T>(
  endpoint: string,
  payload: unknown,
  onApiTrace?: ApiTraceCallback["onApiTrace"]
): Promise<T> {
  const t0 = performance.now();
  const data = await callMlApi<T>(endpoint, "POST", payload);
  const latencyMs = Math.round(performance.now() - t0);
  onApiTrace?.({
    endpoint,
    method: "POST",
    request: payload,
    response: data,
    status: 200,
    latencyMs,
  });
  return data;
}

/* 1. CreditWise Loan Approval */
function CreditWiseSandbox({ onApiTrace }: ApiTraceCallback) {
  const [form, setForm] = useState({
    applicant_income: 17795,
    coapplicant_income: 2400,
    employment_status: "Salaried",
    credit_score: 745,
    dti_ratio: 0.24,
    savings: 24000,
    collateral_value: 45000,
    loan_amount: 18500,
    existing_loans: 1,
    loan_purpose: "Home",
    education_level: "Graduate",
    model_type: "logistic_regression",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    approved: boolean;
    approval_probability: number;
    decision_label: string;
    risk_band: string;
    engineered_features: Record<string, number>;
    feature_highlights: { feature: string; value: number; impact: string }[];
    data_source: string;
  } | null>(null);

  const submit = async (override?: typeof form) => {
    const payload = override || form;
    setLoading(true);
    setError(null);
    try {
      const res = await runTraced<typeof result>("/api/ml/creditwise/predict", payload, onApiTrace);
      setResult(res);
    } catch (e) {
      setError(formatBackendError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const p = { ...form, applicant_income: 22500, credit_score: 790, dti_ratio: 0.18, savings: 42000, loan_amount: 16000 };
            setForm(p);
            void submit(p);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          <Sparkles className="h-3 w-3" /> Preset: Prime Applicant
        </button>
        <button
          type="button"
          onClick={() => {
            const p = { ...form, applicant_income: 4200, credit_score: 540, dti_ratio: 0.62, savings: 1500, loan_amount: 38000 };
            setForm(p);
            void submit(p);
          }}
          className="inline-flex items-center gap-1.5 rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300"
        >
          <AlertTriangle className="h-3 w-3" /> Preset: High-DTI Risk
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Applicant Income ($)</label>
          <input type="number" className={inputCls} value={form.applicant_income} onChange={(e) => setForm({ ...form, applicant_income: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Credit Score ({form.credit_score})</label>
          <input type="range" min={350} max={850} className="w-full accent-emerald-500" value={form.credit_score} onChange={(e) => setForm({ ...form, credit_score: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>DTI Ratio ({form.dti_ratio.toFixed(2)})</label>
          <input type="range" min={0.05} max={0.85} step={0.01} className="w-full accent-emerald-500" value={form.dti_ratio} onChange={(e) => setForm({ ...form, dti_ratio: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Loan Amount ($)</label>
          <input type="number" className={inputCls} value={form.loan_amount} onChange={(e) => setForm({ ...form, loan_amount: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Employment</label>
          <select className={inputCls} value={form.employment_status} onChange={(e) => setForm({ ...form, employment_status: e.target.value })}>
            <option>Salaried</option>
            <option>Self-employed</option>
            <option>Contract</option>
            <option>Unemployed</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Model</label>
          <select className={inputCls} value={form.model_type} onChange={(e) => setForm({ ...form, model_type: e.target.value })}>
            <option value="logistic_regression">Logistic Regression (88%)</option>
            <option value="gaussian_nb">Gaussian Naive Bayes (81% Prec)</option>
            <option value="knn">KNN (k=5)</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={() => void submit()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 transition hover:bg-emerald-400 disabled:opacity-50">
        <Play className="h-3.5 w-3.5" /> {loading ? "Predicting..." : "Run Underwriting Prediction"}
      </button>

      <ErrorBanner message={error} />

      {result && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex flex-wrap items-center justify-between gap-2">
            <div className="flex items-center gap-2">
              {result.approved ? <CheckCircle2 className="h-5 w-5 text-emerald-500" /> : <AlertTriangle className="h-5 w-5 text-rose-500" />}
              <span className="text-base font-bold text-slate-900 dark:text-white">{result.decision_label}</span>
              <span className="rounded-full bg-slate-200 px-2.5 py-0.5 text-xs font-medium text-slate-700 dark:bg-slate-800 dark:text-slate-300">{result.risk_band}</span>
            </div>
            <span className="font-mono text-sm font-bold text-cyan-600 dark:text-cyan-400">
              {(result.approval_probability * 100).toFixed(1)}% Approval Prob
            </span>
          </div>
          <div className="mt-3 h-2 w-full overflow-hidden rounded-full bg-slate-200 dark:bg-slate-800">
            <div className={`h-full transition-all ${result.approved ? "bg-emerald-500" : "bg-rose-500"}`} style={{ width: `${Math.round(result.approval_probability * 100)}%` }} />
          </div>
          <div className="mt-3 grid grid-cols-2 gap-2 sm:grid-cols-4">
            {result.feature_highlights.map((h) => (
              <div key={h.feature} className="rounded-lg border border-slate-200 bg-white p-2 text-xs dark:border-slate-800 dark:bg-slate-900">
                <div className="text-slate-500">{h.feature}</div>
                <div className="font-mono font-semibold text-slate-900 dark:text-white">{h.value}</div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 2. Employee Turnover */
function TurnoverSandbox({ onApiTrace }: ApiTraceCallback) {
  const [form, setForm] = useState({
    job_satisfaction: 0.35,
    work_life_balance: 0.35,
    monthly_income: 0.4,
    distance_from_home: 0.72,
    annual_bonus: 0.3,
    training_hours: 0.35,
    years_at_company: 0.25,
    model_type: "lasso",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    turnover_risk: boolean;
    turnover_probability: number;
    retention_probability: number;
    risk_tier: string;
    key_drivers: { feature: string; contribution: number }[];
  } | null>(null);

  const submit = async (override?: typeof form) => {
    const payload = override || form;
    setLoading(true);
    setError(null);
    try {
      const res = await runTraced<typeof result>("/api/ml/turnover/predict", payload, onApiTrace);
      setResult(res);
    } catch (e) {
      setError(formatBackendError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const p = { ...form, job_satisfaction: 0.85, work_life_balance: 0.82, monthly_income: 0.78, distance_from_home: 0.15, annual_bonus: 0.75 };
            setForm(p);
            void submit(p);
          }}
          className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          Preset: Engaged Senior
        </button>
        <button
          type="button"
          onClick={() => {
            const p = { ...form, job_satisfaction: 0.14, work_life_balance: 0.18, monthly_income: 0.22, distance_from_home: 0.88, annual_bonus: 0.15 };
            setForm(p);
            void submit(p);
          }}
          className="rounded-md border border-rose-500/40 bg-rose-500/10 px-3 py-1 text-xs font-medium text-rose-700 dark:text-rose-300"
        >
          Preset: Burnout Risk
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        {[
          { key: "job_satisfaction", label: "Job Satisfaction" },
          { key: "work_life_balance", label: "Work-Life Balance" },
          { key: "monthly_income", label: "Monthly Income (Norm)" },
          { key: "distance_from_home", label: "Commute Distance" },
          { key: "annual_bonus", label: "Annual Bonus (Norm)" },
        ].map(({ key, label }) => (
          <div key={key}>
            <label className={labelCls}>
              {label} ({(form[key as keyof typeof form] as number).toFixed(2)})
            </label>
            <input
              type="range"
              min={0}
              max={1}
              step={0.02}
              className="w-full accent-emerald-500"
              value={form[key as keyof typeof form] as number}
              onChange={(e) => setForm({ ...form, [key]: Number(e.target.value) })}
            />
          </div>
        ))}
        <div>
          <label className={labelCls}>Regularization</label>
          <select className={inputCls} value={form.model_type} onChange={(e) => setForm({ ...form, model_type: e.target.value })}>
            <option value="lasso">L1 Lasso (87.04%)</option>
            <option value="ridge">L2 Ridge</option>
            <option value="baseline">Baseline LogReg</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={() => void submit()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
        <Play className="h-3.5 w-3.5" /> {loading ? "Scoring..." : "Predict Attrition Risk"}
      </button>

      <ErrorBanner message={error} />

      {result && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="flex items-center justify-between">
            <span className="font-bold text-slate-900 dark:text-white">{result.risk_tier}</span>
            <span className="font-mono text-sm font-bold text-cyan-600 dark:text-cyan-400">
              Turnover: {(result.turnover_probability * 100).toFixed(1)}%
            </span>
          </div>
          <div className="mt-3 space-y-1.5">
            {result.key_drivers.map((d) => (
              <div key={d.feature} className="flex items-center justify-between text-xs">
                <span className="text-slate-600 dark:text-slate-400">{d.feature}</span>
                <span className={`font-mono font-semibold ${d.contribution > 0 ? "text-rose-500" : "text-emerald-500"}`}>
                  {d.contribution > 0 ? "+" : ""}{d.contribution}
                </span>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 3. Iris Flower Classifier */
function IrisSandbox({ onApiTrace }: ApiTraceCallback) {
  const [form, setForm] = useState({
    sepal_length_cm: 5.1,
    sepal_width_cm: 3.5,
    petal_length_cm: 1.4,
    petal_width_cm: 0.2,
    model_type: "logistic_regression",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    predicted_species: string;
    class_probabilities: Record<string, number>;
  } | null>(null);

  const submit = async (override?: typeof form) => {
    setLoading(true);
    setError(null);
    try {
      const res = await runTraced<typeof result>("/api/ml/iris/predict", override || form, onApiTrace);
      setResult(res);
    } catch (e) {
      setError(formatBackendError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        {[
          { label: "Setosa", vals: { sepal_length_cm: 5.0, sepal_width_cm: 3.4, petal_length_cm: 1.5, petal_width_cm: 0.2 } },
          { label: "Versicolor", vals: { sepal_length_cm: 6.0, sepal_width_cm: 2.9, petal_length_cm: 4.5, petal_width_cm: 1.5 } },
          { label: "Virginica", vals: { sepal_length_cm: 6.9, sepal_width_cm: 3.1, petal_length_cm: 5.8, petal_width_cm: 2.2 } },
        ].map((p) => (
          <button
            key={p.label}
            type="button"
            onClick={() => {
              const next = { ...form, ...p.vals };
              setForm(next);
              void submit(next);
            }}
            className="rounded-md border border-cyan-500/40 bg-cyan-500/10 px-3 py-1 text-xs font-medium text-cyan-700 dark:text-cyan-300"
          >
            Preset: {p.label}
          </button>
        ))}
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-5">
        {[
          { key: "sepal_length_cm", label: "Sepal Len", min: 4.0, max: 8.0 },
          { key: "sepal_width_cm", label: "Sepal Wid", min: 2.0, max: 4.5 },
          { key: "petal_length_cm", label: "Petal Len", min: 1.0, max: 7.0 },
          { key: "petal_width_cm", label: "Petal Wid", min: 0.1, max: 2.6 },
        ].map((s) => (
          <div key={s.key}>
            <label className={labelCls}>
              {s.label} ({(form[s.key as keyof typeof form] as number).toFixed(1)}cm)
            </label>
            <input
              type="range"
              min={s.min}
              max={s.max}
              step={0.1}
              className="w-full accent-emerald-500"
              value={form[s.key as keyof typeof form] as number}
              onChange={(e) => setForm({ ...form, [s.key]: Number(e.target.value) })}
            />
          </div>
        ))}
        <div>
          <label className={labelCls}>Classifier</label>
          <select className={inputCls} value={form.model_type} onChange={(e) => setForm({ ...form, model_type: e.target.value })}>
            <option value="logistic_regression">Logistic Regression</option>
            <option value="knn">KNN (k=5)</option>
            <option value="gaussian_nb">Gaussian NB</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={() => void submit()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
        <Play className="h-3.5 w-3.5" /> {loading ? "Classifying..." : "Classify Species"}
      </button>

      <ErrorBanner message={error} />

      {result && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="font-bold text-emerald-600 dark:text-emerald-400">Predicted: {result.predicted_species}</div>
          <div className="mt-3 space-y-2">
            {Object.entries(result.class_probabilities).map(([sp, p]) => (
              <div key={sp} className="space-y-1">
                <div className="flex justify-between text-xs">
                  <span className="text-slate-700 dark:text-slate-300">{sp}</span>
                  <span className="font-mono text-slate-900 dark:text-white">{(p * 100).toFixed(1)}%</span>
                </div>
                <div className="h-1.5 w-full rounded-full bg-slate-200 dark:bg-slate-800">
                  <div className="h-full rounded-full bg-cyan-500" style={{ width: `${Math.round(p * 100)}%` }} />
                </div>
              </div>
            ))}
          </div>
        </div>
      )}
    </div>
  );
}

/* 4. House Price Predictor */
function HousePriceSandbox({ onApiTrace }: ApiTraceCallback) {
  const [form, setForm] = useState({
    ms_zoning: "RL",
    lot_area: 9600,
    bldg_type: "1Fam",
    overall_cond: 7,
    year_built: 2004,
    year_remod_add: 2008,
    total_bsmt_sf: 1260,
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    predicted_price: number;
    price_range: { low: number; high: number };
    estimated_price_per_sqft: number;
  } | null>(null);

  const submit = async () => {
    setLoading(true);
    setError(null);
    try {
      const res = await runTraced<typeof result>("/api/ml/house-price/predict", form, onApiTrace);
      setResult(res);
    } catch (e) {
      setError(formatBackendError(e));
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Lot Area (sqft)</label>
          <input type="number" className={inputCls} value={form.lot_area} onChange={(e) => setForm({ ...form, lot_area: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Basement Area (sqft)</label>
          <input type="number" className={inputCls} value={form.total_bsmt_sf} onChange={(e) => setForm({ ...form, total_bsmt_sf: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Year Built ({form.year_built})</label>
          <input type="range" min={1920} max={2024} className="w-full accent-emerald-500" value={form.year_built} onChange={(e) => setForm({ ...form, year_built: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Overall Condition ({form.overall_cond}/10)</label>
          <input type="range" min={1} max={10} className="w-full accent-emerald-500" value={form.overall_cond} onChange={(e) => setForm({ ...form, overall_cond: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Zoning</label>
          <select className={inputCls} value={form.ms_zoning} onChange={(e) => setForm({ ...form, ms_zoning: e.target.value })}>
            <option value="RL">RL (Residential Low)</option>
            <option value="RM">RM (Residential Med)</option>
            <option value="FV">FV (Floating Village)</option>
            <option value="RH">RH (Residential High)</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Building Type</label>
          <select className={inputCls} value={form.bldg_type} onChange={(e) => setForm({ ...form, bldg_type: e.target.value })}>
            <option value="1Fam">1Fam</option>
            <option value="TwnhsE">TwnhsE</option>
            <option value="Duplex">Duplex</option>
            <option value="Twnhs">Twnhs</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={() => void submit()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
        <Play className="h-3.5 w-3.5" /> {loading ? "Estimating..." : "Estimate SalePrice"}
      </button>

      <ErrorBanner message={error} />

      {result && (
        <div className="rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80">
          <div className="text-xs text-slate-500">Estimated Market Valuation</div>
          <div className="mt-1 font-mono text-2xl font-bold text-emerald-500">
            ${result.predicted_price.toLocaleString()}
          </div>
          <div className="mt-1 text-xs text-slate-500 dark:text-slate-400">
            MAE Band: ${result.price_range.low.toLocaleString()} – ${result.price_range.high.toLocaleString()} · ~${result.estimated_price_per_sqft}/sqft
          </div>
        </div>
      )}
    </div>
  );
}

/* 5. SmartCart Customer Segmentation */
function SmartCartSandbox({ onApiTrace }: ApiTraceCallback) {
  const [form, setForm] = useState({
    age: 42,
    education: "Graduate",
    living_with: "Partner",
    income: 74000,
    total_children: 0,
    mnt_wines: 580,
    mnt_meat_products: 420,
    num_web_purchases: 6,
    num_store_purchases: 8,
    algorithm: "kmeans",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [result, setResult] = useState<{
    cluster_id: number;
    persona_name: string;
    persona_description: string;
    total_spending: number;
    pca_coordinates: number[];
    scatter_sample: { pca1: number; pca2: number; cluster: number }[];
  } | null>(null);

  const submit = async (override?: typeof form) => {
    setLoading(true);
    setError(null);
    try {
      const res = await runTraced<typeof result>("/api/ml/smartcart/predict", override || form, onApiTrace);
      setResult(res);
    } catch (e) {
      setError(formatBackendError(e));
    } finally {
      setLoading(false);
    }
  };

  const clusterColors = ["#10b981", "#06b6d4", "#f59e0b", "#ec4899"];

  return (
    <div className="space-y-4">
      <div className="flex flex-wrap gap-2">
        <button
          type="button"
          onClick={() => {
            const p = { ...form, income: 82000, mnt_wines: 780, mnt_meat_products: 520, total_children: 0 };
            setForm(p);
            void submit(p);
          }}
          className="rounded-md border border-emerald-500/40 bg-emerald-500/10 px-3 py-1 text-xs font-medium text-emerald-700 dark:text-emerald-300"
        >
          Preset: Affluent Spender
        </button>
        <button
          type="button"
          onClick={() => {
            const p = { ...form, income: 31000, mnt_wines: 35, mnt_meat_products: 40, total_children: 2 };
            setForm(p);
            void submit(p);
          }}
          className="rounded-md border border-amber-500/40 bg-amber-500/10 px-3 py-1 text-xs font-medium text-amber-700 dark:text-amber-300"
        >
          Preset: Value Household
        </button>
      </div>

      <div className="grid grid-cols-2 gap-3 sm:grid-cols-3">
        <div>
          <label className={labelCls}>Annual Income (${form.income.toLocaleString()})</label>
          <input type="range" min={15000} max={130000} step={2000} className="w-full accent-emerald-500" value={form.income} onChange={(e) => setForm({ ...form, income: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Wine Spend (${form.mnt_wines})</label>
          <input type="range" min={0} max={1200} step={20} className="w-full accent-emerald-500" value={form.mnt_wines} onChange={(e) => setForm({ ...form, mnt_wines: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Meat Spend (${form.mnt_meat_products})</label>
          <input type="range" min={0} max={1000} step={20} className="w-full accent-emerald-500" value={form.mnt_meat_products} onChange={(e) => setForm({ ...form, mnt_meat_products: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Children</label>
          <input type="number" min={0} max={5} className={inputCls} value={form.total_children} onChange={(e) => setForm({ ...form, total_children: Number(e.target.value) })} />
        </div>
        <div>
          <label className={labelCls}>Education</label>
          <select className={inputCls} value={form.education} onChange={(e) => setForm({ ...form, education: e.target.value })}>
            <option>Undergraduate</option>
            <option>Graduate</option>
            <option>Postgraduate</option>
          </select>
        </div>
        <div>
          <label className={labelCls}>Algorithm</label>
          <select className={inputCls} value={form.algorithm} onChange={(e) => setForm({ ...form, algorithm: e.target.value })}>
            <option value="kmeans">K-Means (k=4)</option>
            <option value="agglomerative">Agglomerative (Ward)</option>
          </select>
        </div>
      </div>

      <button type="button" onClick={() => void submit()} disabled={loading} className="inline-flex items-center gap-2 rounded-lg bg-emerald-500 px-4 py-2 text-xs font-semibold text-slate-950 hover:bg-emerald-400 disabled:opacity-50">
        <Play className="h-3.5 w-3.5" /> {loading ? "Clustering..." : "Assign PCA Customer Cluster"}
      </button>

      <ErrorBanner message={error} />

      {result && (
        <div className="grid grid-cols-1 gap-4 rounded-xl border border-slate-200 bg-slate-50 p-4 dark:border-slate-800 dark:bg-slate-950/80 md:grid-cols-2">
          <div>
            <div className="inline-flex items-center gap-2 rounded-full bg-slate-200 px-2.5 py-0.5 font-mono text-xs font-semibold dark:bg-slate-800">
              <span className="h-2.5 w-2.5 rounded-full" style={{ backgroundColor: clusterColors[result.cluster_id % 4] }} />
              Cluster #{result.cluster_id}
            </div>
            <h4 className="mt-2 text-base font-bold text-slate-900 dark:text-white">{result.persona_name}</h4>
            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">{result.persona_description}</p>
            <div className="mt-3 font-mono text-xs text-cyan-600 dark:text-cyan-400">
              PCA: [{result.pca_coordinates.join(", ")}]
            </div>
          </div>

          <svg viewBox="-6 -5 12 10" role="img" aria-label="2D PCA customer cluster scatter plot" className="h-40 w-full rounded-lg border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900">
            <line x1="-6" y1="0" x2="6" y2="0" stroke="#475569" strokeWidth="0.04" strokeDasharray="0.2" />
            <line x1="0" y1="-5" x2="0" y2="5" stroke="#475569" strokeWidth="0.04" strokeDasharray="0.2" />
            {result.scatter_sample.map((pt, i) => (
              <circle key={i} cx={pt.pca1} cy={-pt.pca2} r="0.14" fill={clusterColors[pt.cluster % 4]} opacity={0.65} />
            ))}
            <circle cx={result.pca_coordinates[0]} cy={-result.pca_coordinates[1]} r="0.34" fill="#ffffff" stroke={clusterColors[result.cluster_id % 4]} strokeWidth="0.16" />
          </svg>
        </div>
      )}
    </div>
  );
}
