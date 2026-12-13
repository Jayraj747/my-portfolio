export type ProjectCategory =
  | "Machine Learning"
  | "Deep Learning"
  | "Full-Stack Web";

export type SandboxType =
  | "creditwise"
  | "turnover"
  | "iris"
  | "house-price"
  | "smartcart"
  | "digit"
  | "architecture-only";

export interface PortfolioProject {
  id: string;
  title: string;
  category: ProjectCategory;
  sandboxType: SandboxType;
  tagline: string;
  problemStatement: string;
  algorithmSummary: string;
  architectureDetails: string[];
  techStack: string[];
  metrics: { label: string; value: string }[];
  endpoint: string;
  method: "POST" | "GET" | "ARCH";
  notebookPath: string;
  repoUrl?: string;
  samplePayload: Record<string, unknown>;
}

export const PORTFOLIO_PROJECTS: PortfolioProject[] = [
  {
    id: "chatterbox",
    title: "ChatterBox — Real-Time Socket.IO Chat App",
    category: "Full-Stack Web",
    sandboxType: "architecture-only",
    tagline: "Authenticated real-time messaging app powered by Socket.IO, Express sessions, and MongoDB.",
    problemStatement:
      "Deliver persistent multi-user real-time chat with user registration and login, session-protected chat rooms, message history replay, and emoji support.",
    algorithmSummary:
      "Built an Express 5 + HTTP + Socket.IO 4.8 server backed by MongoDB (Mongoose User & Message models and connect-mongo session store), enforcing session authentication middleware on /chatapp and broadcasting real-time events.",
    architectureDetails: [
      "MongoDB Mongoose schemas for User accounts, Messages, and persistent connect-mongo sessions",
      "Session-authenticated /register, /login, /logout, and /current-user Express routes",
      "Socket.IO connection handler replaying the latest 20 persisted messages on join",
      "Client chat UI with color-coded user avatars, auto-scroll, and integrated emoji picker",
    ],
    techStack: ["Node.js", "Express.js", "Socket.IO", "MongoDB", "Mongoose", "Express Session", "HTML5/CSS3"],
    metrics: [
      { label: "Realtime", value: "Socket.IO 4.8" },
      { label: "Database", value: "MongoDB" },
      { label: "Auth", value: "Session Store" },
      { label: "History", value: "Last 20 Msgs" },
    ],
    endpoint: "ws://localhost:3000",
    method: "ARCH",
    notebookPath: "ChatterBox/index.js",
    samplePayload: {
      events: ["load messages", "chat message"],
      authRoutes: ["POST /register", "POST /login", "GET /current-user"],
    },
  },
  {
    id: "newsdaily",
    title: "NewsDaily — Real-Time News Aggregator",
    category: "Full-Stack Web",
    sandboxType: "architecture-only",
    tagline: "Multi-category React 19 news platform with infinite scroll and an Express API proxy.",
    problemStatement:
      "Provide fast, categorized live news headlines across 7 topics (General, Business, Entertainment, Health, Science, Sports, Technology) without full-page reloads.",
    algorithmSummary:
      "Built a React 19 Single-Page Application using React Router v7 for category routes, react-infinite-scroll-component for incremental pagination, react-top-loading-bar for UX feedback, and a Node/Express 5 CORS-enabled /api/news backend proxy.",
    architectureDetails: [
      "7 dedicated category routes powered by React Router v7",
      "Incremental page-by-page infinite scroll feeding responsive NewsItem cards",
      "Express 5 + node-fetch backend proxy serving /api/news with CORS support",
      "Top loading progress bar & Spinner feedback during async API fetches",
    ],
    techStack: ["React", "React Router", "Express.js", "Node.js", "Infinite Scroll", "NewsAPI", "JavaScript"],
    metrics: [
      { label: "Frontend", value: "React 19" },
      { label: "Backend", value: "Express 5" },
      { label: "Categories", value: "7 Topics" },
      { label: "Pagination", value: "Infinite" },
    ],
    endpoint: "/api/news",
    method: "GET",
    notebookPath: "NewsDaily/src/App.js",
    samplePayload: {
      route: "GET /api/news",
      query: { country: "us", category: "business", pageSize: 5 },
    },
  },
  {
    id: "coder-blog",
    title: "Coder-Blog — Developer Tech Blog",
    category: "Full-Stack Web",
    sandboxType: "architecture-only",
    tagline: "Developer blogging initiative for sharing tutorials, project updates, and coding insights.",
    problemStatement:
      "Create a dedicated platform for developers to document their learning journey, publish technical tutorials, showcase projects, and connect with the programming community.",
    algorithmSummary:
      "Community-oriented developer blog project tracked on GitHub (Jayraj747/Coder-Blog), structured around technical articles, project updates, and developer knowledge sharing.",
    architectureDetails: [
      "Focused on publishing coding tutorials, project updates, and engineering insights",
      "Designed to document learning milestones and showcase developer projects",
      "Public GitHub repository linked below for code & project history",
    ],
    techStack: ["Web Development", "Technical Writing", "Git", "GitHub"],
    metrics: [
      { label: "Domain", value: "Tech Blog" },
      { label: "Focus", value: "Tutorials" },
      { label: "Audience", value: "Developers" },
      { label: "Source", value: "GitHub Repo" },
    ],
    endpoint: "https://github.com/Jayraj747/Coder-Blog",
    method: "ARCH",
    notebookPath: "Coder-Blog/README.md",
    repoUrl: "https://github.com/Jayraj747/Coder-Blog",
    samplePayload: {
      repository: "https://github.com/Jayraj747/Coder-Blog",
    },
  },
  {
    id: "creditwise",
    title: "CreditWise Loan Approval System",
    category: "Machine Learning",
    sandboxType: "creditwise",
    tagline: "End-to-end credit underwriting classifier with quadratic risk feature engineering.",
    problemStatement:
      "Predict loan approval outcomes (Yes/No) from applicant income, credit score, debt-to-income ratio, collateral value, and demographic attributes while handling missing data and categorical encodings.",
    algorithmSummary:
      "Trained Logistic Regression, KNN (k=5), and Gaussian Naive Bayes over SimpleImputer + OneHotEncoder + StandardScaler pipelines with engineered polynomial risk features (DTI_Ratio², Credit_Score²).",
    architectureDetails: [
      "Mean/mode SimpleImputer across 1,000 applicant records & 20 columns",
      "LabelEncoder for Education_Level + drop-first OneHotEncoder for 6 categorical dimensions",
      "Polynomial feature engineering: DTI_Ratio_sq & Credit_Score_sq replacing raw linear terms",
      "Model comparison: Logistic Regression (88.0% acc) vs. Gaussian NB (81.1% precision) vs. KNN",
    ],
    techStack: ["Python", "Scikit-Learn", "Pandas", "NumPy", "Matplotlib", "Seaborn", "FastAPI"],
    metrics: [
      { label: "LogReg Accuracy", value: "88.0%" },
      { label: "Recall", value: "83.6%" },
      { label: "F1 Score", value: "0.810" },
      { label: "NB Precision", value: "81.1%" },
    ],
    endpoint: "/api/ml/creditwise/predict",
    method: "POST",
    notebookPath: "CraeditWise Loan System/credit_wise.ipynb",
    samplePayload: {
      applicant_income: 17795,
      coapplicant_income: 2400,
      employment_status: "Salaried",
      credit_score: 745,
      dti_ratio: 0.24,
      loan_amount: 18500,
      model_type: "logistic_regression",
    },
  },
  {
    id: "mnist-digit",
    title: "Handwritten Digit Classification (CNN & RNN)",
    category: "Deep Learning",
    sandboxType: "digit",
    tagline: "Interactive 28×28 canvas inference comparing PyTorch 3-block CNN (99.09%) and Sequence RNN.",
    problemStatement:
      "Classify 28×28 grayscale handwritten digits (0–9) from the MNIST dataset using both spatial convolutional layers and sequential row-by-row recurrent processing.",
    algorithmSummary:
      "Implemented a 3-block PyTorch CNN (Conv2d 1→32→64→128 + MaxPool2d + FC 1152→256→10) achieving 99.09% test accuracy over 10 Adam epochs, alongside a 28-step nn.RNN(28→128→10) sequence classifier.",
    architectureDetails: [
      "CNN: 3× (Conv2d k=3, pad=1 + ReLU + MaxPool2d(2,2)) → Linear(1152→256→10)",
      "RNN: Processes 28×28 image as 28 sequential row vectors via nn.RNN(28, 128) → Linear(128→10)",
      "Freehand HTML5 drawing canvas + one-click MNIST test image loader",
      "Real-time probability distribution chart across digits 0–9",
    ],
    techStack: ["PyTorch", "Torchvision", "CNN", "RNN", "NumPy", "HTML5 Canvas", "FastAPI"],
    metrics: [
      { label: "CNN Test Acc", value: "99.09%" },
      { label: "Final Loss", value: "0.0079" },
      { label: "Input Grid", value: "28 × 28" },
      { label: "Epochs", value: "10" },
    ],
    endpoint: "/api/ml/digit/predict",
    method: "POST",
    notebookPath: "HandwrittenDigitClassification/CNN.ipynb",
    samplePayload: {
      pixels: ["<784 normalized grayscale floats from 28x28 canvas>"],
      architecture: "cnn",
    },
  },
  {
    id: "smartcart",
    title: "SmartCart Customer Segmentation",
    category: "Machine Learning",
    sandboxType: "smartcart",
    tagline: "PCA dimensionality reduction + K-Means & Ward Agglomerative buyer persona clustering.",
    problemStatement:
      "Segment 2,240 retail customers into actionable behavioral personas using demographics, tenure, multi-category spending, and omnichannel purchase frequency.",
    algorithmSummary:
      "Engineered Age, Customer_Tenure_Days, Total_Spending, Total_Children, and Living_With features; filtered outliers (Age < 90, Income < 600k); projected standardized features via 3D PCA and clustered with K-Means (k=4 via KneeLocator + Silhouette) and Ward Agglomerative Clustering.",
    architectureDetails: [
      "Domain feature engineering across 6 spending categories & 4 purchase channels",
      "3-component PCA projection capturing primary variance axes for clustering",
      "Automated k=4 selection verified via Elbow KneeLocator & Silhouette Score",
      "Live 2D PCA cluster scatter projection inside the interactive sandbox",
    ],
    techStack: ["Python", "Scikit-Learn", "PCA", "K-Means", "Agglomerative", "Pandas", "FastAPI"],
    metrics: [
      { label: "Optimal Clusters", value: "k = 4" },
      { label: "Customers", value: "2,236" },
      { label: "PCA Components", value: "3D" },
      { label: "Linkage", value: "Ward" },
    ],
    endpoint: "/api/ml/smartcart/predict",
    method: "POST",
    notebookPath: "SmartCart Clustering System/smartcart.ipynb",
    samplePayload: {
      age: 42,
      education: "Graduate",
      living_with: "Partner",
      income: 74000,
      total_children: 0,
      mnt_wines: 580,
      mnt_meat_products: 420,
      algorithm: "kmeans",
    },
  },
  {
    id: "employee-turnover",
    title: "Employee Turnover Prediction",
    category: "Machine Learning",
    sandboxType: "turnover",
    tagline: "L1 Lasso & L2 Ridge regularized attrition risk modeling with interaction terms.",
    problemStatement:
      "Predict voluntary employee turnover from workplace satisfaction, tenure, compensation, commute distance, and bonus-training interaction features.",
    algorithmSummary:
      "Compared Baseline Logistic Regression against L1 (Lasso, C=0.5) and L2 (Ridge, C=1.0) regularized classifiers across 1,350 records including engineered quadratic and interaction features.",
    architectureDetails: [
      "15 normalized HR & compensation features including Annual_Bonus_Squared",
      "Interaction feature: Annual_Bonus × Training_Hours",
      "L1 Lasso regularization drives sparse feature selection, improving test accuracy to 87.04%",
      "Live driver contribution breakdown explaining per-employee attrition drivers",
    ],
    techStack: ["Python", "Scikit-Learn", "Logistic Regression", "Lasso L1", "Ridge L2", "Pandas"],
    metrics: [
      { label: "Lasso Accuracy", value: "87.04%" },
      { label: "Baseline Acc", value: "85.93%" },
      { label: "Macro F1", value: "0.86" },
      { label: "Records", value: "1,350" },
    ],
    endpoint: "/api/ml/turnover/predict",
    method: "POST",
    notebookPath: "Employee Turnover/employee_turnover_project.ipynb",
    samplePayload: {
      job_satisfaction: 0.25,
      work_life_balance: 0.3,
      monthly_income: 0.35,
      distance_from_home: 0.8,
      annual_bonus: 0.25,
      training_hours: 0.3,
      model_type: "lasso",
    },
  },
  {
    id: "house-price",
    title: "House Price Predictor",
    category: "Machine Learning",
    sandboxType: "house-price",
    tagline: "Residential real-estate valuation baseline using one-hot encoded linear regression.",
    problemStatement:
      "Estimate residential SalePrice from zoning, lot area, building type, condition, construction/remodel years, exterior siding, and basement square footage across 2,919 property records.",
    algorithmSummary:
      "Cleaned missing entries, applied drop-first dummy encoding on MSZoning, LotConfig, BldgType, and Exterior1st, standardized numeric predictors, and trained an OLS Linear Regression baseline (R² = 0.374 due to linear assumptions over 11 structural features).",
    architectureDetails: [
      "Missing-value imputation and cleanup across 2,919 housing records",
      "One-hot encoding across 4 categorical property attributes",
      "StandardScaler + LinearRegression benchmarked with R² (0.374), MAE ($30.8k), RMSE ($41.1k), and MAPE (18.74%)",
    ],
    techStack: ["Python", "Scikit-Learn", "Linear Regression", "Pandas", "NumPy", "FastAPI"],
    metrics: [
      { label: "Model", value: "OLS Baseline" },
      { label: "MAE", value: "$30,830" },
      { label: "RMSE", value: "$41,139" },
      { label: "Dataset", value: "2,919 Homes" },
    ],
    endpoint: "/api/ml/house-price/predict",
    method: "POST",
    notebookPath: "Predict_House_Price/house_price_predictor.ipynb",
    samplePayload: {
      ms_zoning: "RL",
      lot_area: 9600,
      overall_cond: 7,
      year_built: 2004,
      year_remod_add: 2008,
      total_bsmt_sf: 1260,
    },
  },
  {
    id: "iris",
    title: "Iris Flower Species Classifier",
    category: "Machine Learning",
    sandboxType: "iris",
    tagline: "Multi-class botanical classification comparing Logistic Regression, KNN & Naive Bayes.",
    problemStatement:
      "Classify Iris specimens into Iris-setosa, Iris-versicolor, and Iris-virginica from four continuous sepal and petal measurements.",
    algorithmSummary:
      "Trained and evaluated Logistic Regression, K-Nearest Neighbors (k=5), and Gaussian Naive Bayes on 150 botanical records with class probability outputs.",
    architectureDetails: [
      "4 continuous inputs: SepalLengthCm, SepalWidthCm, PetalLengthCm, PetalWidthCm",
      "Multi-model switcher comparing linear, distance-based, and probabilistic classifiers",
      "Real-time class probability distribution bar chart",
    ],
    techStack: ["Python", "Scikit-Learn", "Pandas", "FastAPI"],
    metrics: [
      { label: "Notebook Acc", value: "100%" },
      { label: "Classes", value: "3 Species" },
      { label: "Models", value: "3 Classifiers" },
      { label: "Samples", value: "150" },
    ],
    endpoint: "/api/ml/iris/predict",
    method: "POST",
    notebookPath: "Iris/iris_flower.ipynb",
    samplePayload: {
      sepal_length_cm: 5.1,
      sepal_width_cm: 3.5,
      petal_length_cm: 1.4,
      petal_width_cm: 0.2,
      model_type: "logistic_regression",
    },
  },
];
