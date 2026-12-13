# Jayraj Rathod — Full-Stack & AI/ML Developer Portfolio

A modern, responsive developer portfolio built with **Next.js (App Router)**, **TypeScript**, and **Tailwind CSS**, paired with a **Python FastAPI** inference backend serving live Machine Learning and Deep Learning demos.

---

## Overview & Features

- **Recruiter-Ready Snapshot:** Highlights MSc.IT qualification, 1.5+ years of combined experience and training, quick-glance metrics, resume download, and direct contact links.
- **9 Featured Projects:**
  - **Full-Stack Web:** ChatterBox (Socket.IO + MongoDB real-time chat), NewsDaily (React 19 + Express 5 news aggregator), Coder-Blog (developer tech blog).
  - **Machine Learning:** CreditWise Loan Approval, SmartCart Customer Segmentation (PCA + K-Means/Ward), Employee Turnover Prediction (L1 Lasso / L2 Ridge), House Price Predictor (OLS Baseline), Iris Species Classifier.
  - **Deep Learning:** Handwritten Digit Classification with an interactive 28×28 drawing canvas comparing PyTorch CNN (99.09% MNIST test accuracy) and RNN architectures.
- **Interactive Tech Stack Matrix:** Searchable and category-filterable breakdown across Frontend, Backend & APIs, AI Agents & ML/DL, Databases, and DevOps.
- **Dark & Light Theme:** Default dark theme with persistent light-mode toggle and accessible mobile navigation.
- **Docker & CI/CD Ready:** Multi-stage Dockerfiles, Nginx reverse proxy, Docker Compose orchestration, and GitHub Actions workflow.

---

## Technology Stack

- **Frontend:** Next.js 15 (App Router), React 19, TypeScript, Tailwind CSS, Lucide Icons
- **Backend & ML API:** Python 3.12, FastAPI, Pydantic v2, Scikit-Learn, Pandas, NumPy
- **Infrastructure:** Docker, Docker Compose, Nginx, GitHub Actions

---

## Project Structure 

```text
my-portfolio/
├── frontend/                 # Next.js App Router + TypeScript + Tailwind CSS
│   ├── public/               # Static assets (resume.pdf)
│   ├── src/
│   │   ├── app/              # Layout, global styles, home page
│   │   ├── components/       # UI sections, modal, interactive ML/DL sandboxes
│   │   ├── data/             # Developer profile & project registry
│   │   └── lib/              # FastAPI client helper
│   └── Dockerfile
├── backend/                  # FastAPI ML/DL inference service (with synthetic fallback)
│   ├── app/                  # Routers, schemas, ML & DL pipelines
│   ├── tests/                # Pytest endpoint suite
│   ├── requirements.txt
│   └── Dockerfile
├── nginx/                    # Reverse proxy configuration
├── .github/workflows/        # CI/CD pipeline (lint, typecheck, build, pytest, Docker)
├── docker-compose.yml
├── .env.example
├── .gitignore
└── README.md
```

---

## Local Development

### 1. Frontend (Next.js)
```bash
cd frontend
npm install
npm run dev
```
Open [http://localhost:3000](http://localhost:3000).

Build & verification commands:
```bash
npm run lint
npm run typecheck
npm run build
```

### 2. Backend (Optional — enables live ML/DL sandbox inference)
```bash
cd backend
python -m venv .venv
# Windows PowerShell: .\.venv\Scripts\Activate.ps1
# macOS/Linux: source .venv/bin/activate
pip install -r requirements.txt
python -m pytest -v tests/test_api.py
uvicorn app.main:app --reload --port 8000
```
*(If external dataset CSVs are not mounted via `PROJECTS_ROOT`, the backend automatically uses deterministic synthetic fallback datasets so all endpoints remain functional.)*

### 3. Docker Compose
```bash
cp .env.example .env
docker compose up -d --build
```
Access the portfolio at [http://localhost](http://localhost).
