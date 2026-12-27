-- ==========================================================
-- EduVoxPro — Seed All Tracks (Safe & Idempotent)
-- Uses INSERT ... ON CONFLICT (id) DO UPDATE to add missing tracks
-- and update existing ones to match the codebase completely.
-- Run this in Supabase SQL Editor without resetting existing tables.
-- ==========================================================

-- 1. SEED ALL 11 CERTIFICATION + CONTENT TRACKS
INSERT INTO public.tracks (
  id, slug, title, role_badge, difficulty, estimated_hours,
  price_inr, is_free, tagline, description, skills_covered,
  modules_count, target_audience
)
VALUES
-- Track 1: Foundations of Modern Web Technologies (FREE)
(
  'track-web-foundations',
  'foundations-of-modern-web-technologies',
  'Foundations of Modern Web Technologies',
  'Junior Web Systems Engineer',
  'Beginner',
  42,
  0,
  TRUE,
  'Master semantic HTML5, modern responsive CSS layouts, Git version control, and browser runtime mechanics.',
  'A comprehensive, 100% free certification track covering foundational internet protocols, the DOM tree, accessible semantic HTML5, Flexbox & CSS Grid, Git branching models, and HTTP caching mechanics.',
  '["Semantic HTML5 & WAI-ARIA Accessibility","Modern CSS (Flexbox, Grid & Custom Properties)","Git CLI & Trunk-Based Team Workflows","Browser Critical Rendering Path & DOM","HTTP/2 & HTTP/3 Request Lifecycle","Responsive Layouts & Mobile-First Principles"]'::jsonb,
  8,
  'Aspiring software engineers, self-taught developers, and computer science students building a rock-solid web baseline.'
),
-- Track 2: AI Prompt Engineering & Ethics (FREE)
(
  'track-prompt-engineering',
  'ai-prompt-engineering-ethics',
  'AI Prompt Engineering & Ethics Certification',
  'Prompt Systems Specialist',
  'Beginner',
  38,
  0,
  TRUE,
  'Harness LLM token mechanics, chain-of-thought prompting, system guardrails, and ethical AI stewardship.',
  'Learn how large language models tokenize and predict tokens, how to apply few-shot and decomposition patterns, and how to detect bias, hallucination vectors, and security vulnerabilities like jailbreaks.',
  '["Tokenization & Probability Distributions","Chain-of-Thought (CoT) & Few-Shot Prompting","System Instructions & Persona Calibration","Jailbreak Defense & Prompt Injection Defense","AI Bias Mitigation & Fairness Auditing","Structured Output Formatting (JSON Schemas)"]'::jsonb,
  7,
  'Developers, product managers, technical writers, and AI operators seeking rigorous prompt engineering skills.'
),
-- Track 3: Agentic AI Developer (PAID)
(
  'track-agentic-ai',
  'agentic-ai-developer',
  'Agentic AI Developer Certification',
  'Autonomous Agent Engineer',
  'Advanced',
  54,
  99,
  FALSE,
  'Architect production autonomous agent loops, tool-calling graphs, LangGraph state machines, and multi-agent swarms.',
  'A deep dive into stateful agent orchestration, dynamic tool selection, structured JSON outputs, human-in-the-loop approval gates, episodic memory, vector stores, and automated LLM-as-a-judge trajectory testing.',
  '["ReAct Pattern & Reflection Loops","Function Calling & Tool JSON Schemas","Stateful Graphs (LangGraph & AutoGen)","Long-term Semantic Memory & Vector Stores","Human-in-the-Loop (HITL) Safety Gates","Autonomous Multi-Agent Swarms & Supervisors"]'::jsonb,
  10,
  'Senior backend engineers, AI engineers, and system architects building autonomous agent systems.'
),
-- Track 4: Generative AI Specialist (PAID)
(
  'track-generative-ai',
  'generative-ai-specialist',
  'Generative AI Solutions Specialist',
  'GenAI Architect',
  'Intermediate',
  48,
  89,
  FALSE,
  'Build enterprise Retrieval-Augmented Generation (RAG) pipelines, fine-tuned embeddings, and semantic vector caches.',
  'Master document chunking strategies, hybrid vector + BM25 keyword retrieval, cross-encoder reranking, semantic caching with Redis, diffusion architectures, and automated evaluation metrics with Ragas.',
  '["Hybrid Vector & Keyword Retrieval (RAG)","Cross-Encoder Re-ranking & Precision Tuning","Semantic Caching & Token Cost Optimization","Embedding Models & Fine-Tuning Principles","Diffusion Models & Multimodal Pipelines","Automated CI/CD RAG Evaluation with Ragas"]'::jsonb,
  9,
  'Full-stack developers, ML engineers, and data engineers operationalizing LLM pipelines in production.'
),
-- Track 5: Modern Full-Stack Systems Architect (PAID)
(
  'track-fullstack-architect',
  'modern-fullstack-architect',
  'Modern Full-Stack Systems Architect',
  'Principal Systems Architect',
  'Advanced',
  58,
  79,
  FALSE,
  'Design hyper-scalable, edge-first distributed apps with Next.js App Router, Supabase RLS, and Event Microservices.',
  'Master React Server Components, streaming SSR, multi-tenant Supabase PostgreSQL Row Level Security (RLS), edge caching, resilient payment webhooks, database connection pooling, and message broker queues.',
  '["Next.js App Router & Server Actions","Supabase Row Level Security (RLS) Policies","Edge Middleware & Multi-Region Caching","Idempotent Payment Webhooks & UPI Gateways","Microservices & Event-Driven Message Brokers","Database Pooling & Connection Multiplexing"]'::jsonb,
  10,
  'Senior software engineers looking to step up into Staff Engineer or Principal Cloud Architect roles.'
),
-- Track 6: Data Science Mastery (PAID)
(
  'track-data-science',
  'data-science-mastery',
  'Data Science Mastery Certification',
  'Data Science Engineer',
  'Intermediate',
  52,
  79,
  FALSE,
  'Master statistical analysis, machine learning, data wrangling with Pandas, and production model deployment.',
  'A comprehensive data science certification covering Python for data analysis, Pandas & NumPy, exploratory data analysis, statistical inference, supervised & unsupervised machine learning with scikit-learn, feature engineering, model evaluation, data visualization with Matplotlib & Seaborn, and deploying ML models as REST APIs.',
  '["Python for Data Analysis (Pandas & NumPy)","Exploratory Data Analysis & Statistical Inference","Supervised ML: Regression & Classification","Unsupervised ML: Clustering & Dimensionality Reduction","Feature Engineering & Model Evaluation Metrics","Data Visualization (Matplotlib, Seaborn & Plotly)","SQL for Data Science & Big Data Querying","ML Model Deployment as REST APIs with FastAPI"]'::jsonb,
  10,
  'Aspiring data scientists, analysts, and ML engineers who want to build, evaluate, and ship real-world predictive models.'
),
-- Track 7: Python Developer Certification (PAID)
(
  'track-python-developer',
  'python-developer-certification',
  'Python Developer Certification',
  'Professional Python Developer',
  'Beginner',
  56,
  99,
  FALSE,
  'Go from Python basics to building real-world applications, APIs, automation scripts, and databases.',
  'A complete Python developer curriculum from first principles to professional-grade projects. Covers core Python syntax, object-oriented programming, file I/O, exception handling, decorators & generators, working with APIs, database integration with SQLite & PostgreSQL, test-driven development, async programming, and building web APIs with FastAPI.',
  '["Core Python Syntax, Data Types & Control Flow","Object-Oriented Programming (Classes, Inheritance & Polymorphism)","File I/O, Exception Handling & Context Managers","Functional Python: Decorators, Generators & Comprehensions","Working with APIs: requests, JSON & REST Clients","Database Integration: SQLite, PostgreSQL & SQLAlchemy ORM","Testing with pytest & Test-Driven Development (TDD)","Async Python: asyncio, aiohttp & Concurrent Programming","Building Web APIs with FastAPI & Pydantic","Automation, Scripting & Deployment Best Practices"]'::jsonb,
  10,
  'Beginners and junior developers who want a thorough, project-based Python foundation for careers in web development, data science, or automation.'
),
-- Track 8: Cloud DevOps & Kubernetes Engineer Certification (PAID)
(
  'track-devops-kubernetes',
  'cloud-devops-kubernetes-engineer',
  'Cloud DevOps & Kubernetes Engineer Certification',
  'Cloud DevOps & SRE Specialist',
  'Intermediate',
  50,
  79,
  FALSE,
  'Master Docker containerization, Kubernetes orchestration, CI/CD with GitHub Actions, Terraform IaC, and Cloud Observability.',
  'An end-to-end, industry-standard Cloud DevOps curriculum. Master Linux systems engineering, multi-stage Docker containerization, GitHub Actions automated CI/CD pipelines, Infrastructure as Code with Terraform, production Kubernetes (Pods, Deployments, Services, Ingress, Helm, StatefulSets), Prometheus & Grafana observability, Trivy security scanning, and GitOps with ArgoCD.',
  '["Linux Systems Engineering, Shell Scripting & Networking Protocols","Containerization with Docker & Multi-Stage Builds","Continuous Integration & Continuous Deployment (CI/CD) with GitHub Actions","Infrastructure as Code (IaC) with HashiCorp Terraform","Kubernetes Orchestration: Pods, Services, Deployments & Namespaces","Kubernetes Advanced: Ingress Controllers, ConfigMaps, Secrets & Helm Charts","Stateful Workloads, StorageClasses & Persistent Volumes","Cloud Native Observability (Prometheus, Grafana & Metrics)","Container Security Scanning (Trivy) & GitOps with ArgoCD","Cloud High Availability, Disaster Recovery & SRE Best Practices"]'::jsonb,
  10,
  'Software developers, systems administrators, cloud engineers, and technical leads transitioning into modern DevOps, SRE, and Cloud Platform roles.'
),
-- Track 9: Complete Frontend Web Development (PAID)
(
  'track-complete-frontend',
  'complete-frontend-web-development',
  'Complete Frontend Web Development',
  'Frontend Web Developer',
  'Beginner',
  64,
  89,
  FALSE,
  'Go from zero to job-ready Frontend Developer: HTML5, CSS3, Modern JavaScript, React.js, APIs, real-world projects, and interview mastery.',
  'A complete, industry-oriented frontend engineering certification taking you from how the web works to shipping production React.js applications. Master semantic HTML5, CSS3 Flexbox & Grid, JavaScript ES6+ & async Fetch, Git/GitHub, DevTools, React Hooks & Context API, 6 real-world projects, and technical interview preparation.',
  '["Web Architecture, HTTP & Browser DevTools","Semantic HTML5, Forms & Accessibility (ARIA)","CSS3: Box Model, Flexbox, Grid & Responsive Design","JavaScript ES6+, DOM Manipulation & Async Fetch","APIs, JSON, Web Storage & Performance/SEO","React.js: Components, Hooks, Router & Context API","Clean Code, Git Branching & Vercel/Netlify Deployment","6 Real-World Projects & Frontend Interview Readiness"]'::jsonb,
  9,
  'Beginners, students, aspiring frontend developers, and individuals preparing for software development careers.'
),
-- Track 10: Technical Lead Development Program (PAID)
(
  'track-technical-lead',
  'technical-lead-development-program',
  'Technical Lead Development Program',
  'Technical Lead & Systems Architect',
  'Advanced',
  84,
  99,
  FALSE,
  'Master software architecture, system design, engineering decision-making, code quality, DevOps, team leadership, and production reliability.',
  'A comprehensive 14-module leadership and architecture program preparing software engineers to step into Technical Lead roles. Cover SOLID & design patterns, distributed system design, backend/frontend/database architecture, CI/CD & cloud rollbacks, code review & QA, agile delivery, incident response, and a full Technical Lead capstone.',
  '["Technical Leadership & Architectural Ownership","SOLID, Design Patterns & Clean Refactoring","Distributed System Design & Scalability","Backend API Security, Auth & Rate Limiting","Frontend & Database Architecture (SQL/NoSQL)","DevOps, CI/CD, Docker & Rollback Strategies","Code Reviews, Testing & Technical Debt Strategy","Agile Delivery, Incident RCA & Capstone Execution"]'::jsonb,
  14,
  'Software Developers, Full-Stack Developers, Frontend/Backend Engineers, and Senior Engineers transitioning into Technical Lead and Architecture roles.'
),
-- Track 11: Professional Content Writing Masterclass (PAID)
(
  'track-professional-content-writing',
  'professional-content-writing-masterclass',
  'Professional Content Writing Masterclass',
  'Professional Content Writer',
  'Intermediate',
  68,
  99,
  FALSE,
  'Research, write, optimize, edit, and publish content that serves audiences and business goals.',
  'A complete, portfolio-driven content writing certification covering grammar, research, SEO, web and landing page copy, persuasion, social media, email, storytelling, AI-assisted workflows, freelancing, and a real-world capstone.',
  '["Audience Research & Search Intent","SEO Articles & On-Page Optimization","Website, Landing Page & Product Copy","Persuasive Marketing & Brand Storytelling","Social, Email & Professional Writing","Editing, Portfolio & Freelance Project Management"]'::jsonb,
  12,
  'Beginners, students, aspiring freelance writers, bloggers, marketers, entrepreneurs, and professionals who want practical writing skills.'
)
ON CONFLICT (id) DO UPDATE SET
  slug = EXCLUDED.slug,
  title = EXCLUDED.title,
  role_badge = EXCLUDED.role_badge,
  difficulty = EXCLUDED.difficulty,
  estimated_hours = EXCLUDED.estimated_hours,
  price_inr = EXCLUDED.price_inr,
  is_free = EXCLUDED.is_free,
  tagline = EXCLUDED.tagline,
  description = EXCLUDED.description,
  skills_covered = EXCLUDED.skills_covered,
  modules_count = EXCLUDED.modules_count,
  target_audience = EXCLUDED.target_audience;