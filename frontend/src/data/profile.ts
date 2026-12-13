export interface SkillCategory {
  id: string;
  label: string;
  description: string;
  items: {
    name: string;
    level: "Production" | "Applied ML/AI" | "Core Stack";
    highlight?: string;
  }[];
}

export interface ExperienceItem {
  period: string;
  role: string;
  organization: string;
  type: "Industry Experience" | "Intensive Training" | "Education";
  summary: string;
  highlights: string[];
  stack: string[];
}

export const DEVELOPER_PROFILE = {
  name: "Jayraj Rathod",
  degree: "MSc.IT",
  degreeFull: "MSc.IT (Master of Science in Information Technology)",
  title: "Full-Stack Developer & AI/ML Engineer",
  headline: "Shipping End-to-End Web Applications & FastAPI-Backed ML Systems",
  subheadline:
    "MSc.IT graduate with 1+ year of industry experience and 6 months of intensive full-stack training — building production React & Next.js interfaces, Express/Nest.js/FastAPI APIs, MongoDB & MySQL data layers, and applied Machine Learning & Deep Learning solutions.",
  experienceBadge: "1.5+ Years Combined Experience & Training",
  email: "jayrajrathod2214@gmail.com",
  phone: "+91 XXXXX XXXXX",
  location: "India (Open to Remote / Hybrid)",
  githubUrl: "https://github.com/Jayraj747",
  linkedinUrl: "https://www.linkedin.com/in/jayraj-rathod-94604623b/",
  resumeUrl: "/resume.pdf",
  metrics: [
    { label: "Projects Built", value: "9", detail: "5 ML • 1 DL (CNN+RNN) • 3 Web Apps" },
    { label: "Experience", value: "1.5+ Yrs", detail: "1+ Yr Industry + 6 Mo Training" },
    { label: "Qualification", value: "MSc.IT", detail: "Master of Science in IT" },
    { label: "Peak Model Accuracy", value: "99.09%", detail: "PyTorch MNIST CNN & 88% CreditWise" },
  ],
};

export const SKILL_CATEGORIES: SkillCategory[] = [
  {
    id: "frontend",
    label: "Frontend",
    description: "Responsive, component-driven interfaces and interactive data visualizations.",
    items: [
      { name: "React", level: "Production", highlight: "Hooks, SPA routing, infinite scroll" },
      { name: "Next.js (App Router)", level: "Production", highlight: "SSR, standalone builds, API proxies" },
      { name: "TypeScript", level: "Production", highlight: "Strict end-to-end type safety" },
      { name: "Tailwind CSS", level: "Production", highlight: "Responsive design & dark/light themes" },
      { name: "JavaScript (ES6+)", level: "Production" },
      { name: "HTML5 & CSS3", level: "Core Stack" },
      { name: "Bootstrap", level: "Core Stack" },
      { name: "jQuery", level: "Core Stack" },
    ],
  },
  {
    id: "backend",
    label: "Backend & APIs",
    description: "RESTful services, real-time WebSocket servers, and Python ML inference APIs.",
    items: [
      { name: "Python (FastAPI)", level: "Production", highlight: "Pydantic v2 ML/DL inference endpoints" },
      { name: "Node.js & Express.js", level: "Production", highlight: "REST proxies, sessions & middleware" },
      { name: "Socket.IO", level: "Production", highlight: "Real-time bidirectional messaging" },
      { name: "Nest.js", level: "Production", highlight: "Modular enterprise backend services" },
      { name: "PHP", level: "Core Stack", highlight: "Server-side web applications" },
      { name: "RESTful APIs", level: "Production", highlight: "Validation, auth & OpenAPI docs" },
    ],
  },
  {
    id: "ai-ml",
    label: "AI Agents & ML / DL",
    description: "Agentic LLM workflows, supervised/unsupervised ML, and PyTorch neural networks.",
    items: [
      { name: "LangChain", level: "Production", highlight: "LLM chains, tool calling & RAG" },
      { name: "LangGraph", level: "Production", highlight: "Stateful multi-step agent graphs" },
      { name: "LangSmith", level: "Production", highlight: "Tracing, evals & observability" },
      { name: "MCP (Model Context Protocol)", level: "Production", highlight: "Structured tool integrations" },
      { name: "PyTorch", level: "Applied ML/AI", highlight: "CNN & RNN image/sequence models" },
      { name: "Scikit-Learn", level: "Applied ML/AI", highlight: "Classification, Regression & Clustering" },
      { name: "NumPy & Pandas", level: "Applied ML/AI", highlight: "Feature engineering & data pipelines" },
      { name: "Matplotlib & Seaborn", level: "Applied ML/AI", highlight: "EDA & diagnostic visualizations" },
    ],
  },
  {
    id: "databases",
    label: "Databases",
    description: "Relational schema modeling and document-oriented persistence.",
    items: [
      { name: "MySQL", level: "Production", highlight: "Relational schemas, indexing & joins" },
      { name: "MongoDB", level: "Production", highlight: "Mongoose schemas & session stores" },
    ],
  },
  {
    id: "devops",
    label: "DevOps & Tools",
    description: "Containerized deployments, CI/CD automation, and API verification.",
    items: [
      { name: "Docker", level: "Production", highlight: "Multi-stage Compose services" },
      { name: "CI/CD (GitHub Actions)", level: "Production", highlight: "Automated lint, pytest & builds" },
      { name: "Git & GitHub", level: "Production" },
      { name: "Postman", level: "Production", highlight: "API testing & contract checks" },
      { name: "Nginx", level: "Production", highlight: "Reverse proxy routing" },
    ],
  },
];

export const EXPERIENCE_TIMELINE: ExperienceItem[] = [
  {
    period: "1+ Year • Industry Experience",
    role: "Full-Stack Developer (with AI Integration)",
    organization: "Production Web & AI Systems",
    type: "Industry Experience",
    summary:
      "Developed and shipped full-stack web applications combining modern JavaScript/TypeScript frontends, RESTful & real-time backends, SQL/NoSQL persistence, and AI-powered workflows.",
    highlights: [
      "Built Next.js (App Router) and React interfaces integrated with Express.js, Nest.js, PHP, and Python FastAPI APIs.",
      "Designed MySQL relational schemas and MongoDB collections (Mongoose + session persistence) for application data.",
      "Integrated LangChain, LangGraph, LangSmith tracing, and Model Context Protocol (MCP) tooling into web workflows.",
      "Configured Docker Compose stacks, Nginx reverse proxying, and GitHub Actions CI/CD pipelines.",
    ],
    stack: ["React", "Next.js", "TypeScript", "Nest.js", "Express.js", "Python", "LangGraph", "MySQL", "MongoDB", "Docker"],
  },
  {
    period: "6 Months • Intensive Training",
    role: "Full-Stack Development Trainee & Applied ML Builder",
    organization: "Full-Stack Engineering & Applied ML/DL Track",
    type: "Intensive Training",
    summary:
      "Completed 6 months of structured full-stack engineering training while building end-to-end web apps and applied Machine Learning and Deep Learning projects.",
    highlights: [
      "Built full-stack web apps including ChatterBox (Socket.IO + MongoDB) and NewsDaily (React 19 + Express 5).",
      "Implemented 5 tabular ML pipelines (CreditWise Loan, Employee Turnover, House Price, Iris, SmartCart PCA+KMeans).",
      "Trained PyTorch CNN (99.09% MNIST test accuracy) and RNN sequence classifiers for handwritten digit recognition.",
    ],
    stack: ["HTML5", "CSS3", "JavaScript", "React", "Express.js", "Socket.IO", "PHP", "Python", "PyTorch", "Scikit-Learn"],
  },
  {
    period: "Postgraduate Degree",
    role: "Master of Science in Information Technology (MSc.IT)",
    organization: "Information Technology & Software Engineering",
    type: "Education",
    summary:
      "Postgraduate degree in Information Technology establishing strong foundations in software architecture, database management systems, web engineering, and applied machine learning.",
    highlights: [
      "Core focus on software engineering, web technologies, relational & NoSQL DBMS, and data structures.",
      "Applied academic projects spanning full-stack web development, supervised/unsupervised ML, and deep learning.",
    ],
    stack: ["MSc.IT", "Software Engineering", "DBMS", "Web Technologies", "Machine Learning"],
  },
];
