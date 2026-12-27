export interface CareerRole {
  id:
    | "frontend-web-development"
    | "agentic-ai-development"
    | "content-writer"
    | "technical-lead"
    | "project-manager";
  title: string;
  department: string;
  location: string;
  employmentType: string;
  experienceLevel: string;
  compensationRange: string;
  preferredCertification: string;
  summary: string;
  missionImpact: string;
  responsibilities: string[];
  requirements: string[];
  niceToHave: string[];
  techStack: string[];
}

export const CAREER_ROLES: CareerRole[] = [
  {
    id: "frontend-web-development",
    title: "Frontend Web Development",
    department: "Product Engineering",
    location: "Remote",
    employmentType: "Full-Time",
    experienceLevel: "Fresher – 2 Years",
    compensationRange: "₹6L – ₹9L LPA",
    preferredCertification: "Complete Frontend Web Development",
    summary:
      "Build responsive, accessible learning interfaces using Next.js App Router, React 18, TypeScript, and Tailwind CSS for interactive code walkthroughs and verifiable credentials.",
    missionImpact:
      "Directly shape the daily study environment for thousands of engineers mastering production software and AI systems.",
    responsibilities: [
      "Build responsive, accessible (WCAG 2.1 AA) UI components and multi-step interactive learning modules in Next.js App Router and TypeScript.",
      "Optimize Core Web Vitals (LCP, INP, CLS) across curriculum pages, syntax-highlighted code blocks, and SVG architecture visualizers.",
      "Collaborate with backend and curriculum teams to integrate Supabase progress sync, Razorpay checkout flows, and print-ready certificates.",
      "Maintain EduVoxPro's 60-30-10 design system, ensuring crisp typography, keyboard navigation, and mobile responsiveness.",
      "Write clean, modular React components and fix UI regressions across progression gates and authentication flows.",
    ],
    requirements: [
      "0–2 years of experience (freshers with strong portfolio projects welcome) with React, Next.js, and TypeScript.",
      "Solid grasp of semantic HTML5, modern CSS (Grid, Flexbox, CSS custom properties), and Tailwind CSS.",
      "Experience integrating REST/JSON APIs, client-side form validation, and authentication flows.",
      "Attention to typographic hierarchy, spacing, accessibility (ARIA, focus management), and cross-browser fidelity.",
      "Understanding of web security basics (XSS prevention, safe form handling, bot protection).",
    ],
    niceToHave: [
      "Experience with interactive SVG/Canvas diagrams or custom syntax highlighting.",
      "Contributions to open-source projects, developer documentation tools, or personal edtech apps.",
    ],
    techStack: ["Next.js 14", "React 18", "TypeScript", "Tailwind CSS", "Supabase", "Cloudflare Turnstile"],
  },
  {
    id: "agentic-ai-development",
    title: "Agentic AI Development",
    department: "AI Systems & Automation",
    location: "Remote",
    employmentType: "Full-Time",
    experienceLevel: "Fresher – 2 Years",
    compensationRange: "₹7L – ₹10L LPA",
    preferredCertification: "Agentic AI Developer Certification",
    summary:
      "Develop autonomous agent workflows, structured tool-calling pipelines, RAG retrieval services, and AI-assisted learner feedback systems for EduVoxPro's engineering tracks.",
    missionImpact:
      "Turn modern agentic patterns (ReAct, LangGraph state machines, HITL safety gates) into reliable systems and hands-on student labs.",
    responsibilities: [
      "Build stateful agent graphs, structured JSON tool-calling pipelines, and hybrid retrieval (vector + keyword) services.",
      "Write automated evaluation scripts and regression checks to keep hallucination and latency within target thresholds.",
      "Implement prompt-injection defenses, output schema validation, and Human-in-the-Loop (HITL) approval checkpoints.",
      "Co-design real-world agentic architecture blueprints and runnable code examples for EduVoxPro's Agentic AI & GenAI tracks.",
      "Monitor token usage, caching layers, and inference reliability across model providers.",
    ],
    requirements: [
      "0–2 years of experience (freshers with deployed AI/LLM projects welcome) in Python and/or TypeScript.",
      "Practical familiarity with agent orchestration (LangGraph, AutoGen, or custom loops) and structured function calling.",
      "Understanding of embeddings, vector databases (pgvector, Pinecone, Qdrant), chunking strategies, and reranking.",
      "Solid software engineering fundamentals: async I/O, retries with backoff, and API input validation.",
    ],
    niceToHave: [
      "Experience with MCP (Model Context Protocol) servers or multi-agent workflows.",
      "Published open-source agent tooling, technical blogs, or hackathon demos.",
    ],
    techStack: ["Python", "TypeScript", "LangGraph", "pgvector", "FastAPI", "OpenTelemetry"],
  },
  {
    id: "content-writer",
    title: "Content Writer",
    department: "Curriculum & Technical Pedagogy",
    location: "Remote",
    employmentType: "Full-Time",
    experienceLevel: "Fresher – 2 Years",
    compensationRange: "₹6L – ₹8L LPA",
    preferredCertification: "Professional Content Writing Masterclass",
    summary:
      "Author deeply researched, fluff-free technical modules, runnable code walkthroughs, architectural callouts, and 80%-gate mastery assessments from first principles.",
    missionImpact:
      "Be the voice of EduVoxPro's education-first mission — replacing shallow video summaries with crystal-clear technical prose.",
    responsibilities: [
      "Author structured multi-module technical courses across Web Engineering, Python, Data Science, Cloud DevOps, and AI.",
      "Translate complex systems and programming concepts into clear narratives with mental models, callouts, and key takeaways.",
      "Write and test runnable, idiomatic code examples (TypeScript, Python, SQL, YAML, Bash) with line-by-line explanations.",
      "Design scenario-based multiple-choice mastery quizzes with unambiguous distractors and clear answer explanations.",
      "Review and update existing curriculum tracks to match current framework releases and best practices.",
    ],
    requirements: [
      "0–2 years of technical writing, developer advocacy, or software engineering experience with writing samples.",
      "Ability to read, write, and test code in at least one or two languages (e.g., TypeScript/JavaScript, Python, SQL).",
      "Strong command of English grammar, technical accuracy, and structured Markdown authoring.",
      "Empathy for learners: ability to anticipate misconceptions and explain 'why' before 'how'.",
    ],
    niceToHave: [
      "Experience writing developer tutorials, documentation, or bootcamp curricula.",
      "Familiarity with Git/GitHub workflows, JSON schemas, and technical diagrams.",
    ],
    techStack: ["Markdown", "TypeScript", "Python", "Git", "Pedagogical Design", "Technical Docs"],
  },
  {
    id: "technical-lead",
    title: "Technical Lead",
    department: "Platform Architecture & Engineering",
    location: "Remote",
    employmentType: "Full-Time",
    experienceLevel: "Fresher – 2 Years",
    compensationRange: "₹8L – ₹10L LPA",
    preferredCertification: "Technical Lead Development Program",
    summary:
      "Coordinate feature architecture, code reviews, security hardening, and full-stack delivery across EduVoxPro's Next.js, Supabase, Cloudflare, and payment systems.",
    missionImpact:
      "Set the engineering bar for reliability, security, and architectural clarity across the EduVoxPro platform.",
    responsibilities: [
      "Guide technical implementation across our Next.js App Router frontend, API routes, Supabase PostgreSQL (RLS, Storage, Auth), and Cloudflare edge security.",
      "Conduct thorough code reviews, pair debugging sessions, and pragmatic sprint planning with junior and peer engineers.",
      "Maintain platform security and reliability: rate limiting, Turnstile bot mitigation, idempotent Razorpay webhooks, and clean deployments.",
      "Design clean database schemas, query optimizations, and error tracking across core user journeys.",
      "Collaborate with founders on product roadmap feasibility and technical curriculum quality.",
    ],
    requirements: [
      "Up to 2 years of hands-on full-stack engineering experience (or exceptional freshers/fellows who have shipped end-to-end production systems).",
      "Strong command of TypeScript, React/Next.js, PostgreSQL/Supabase (RLS, migrations), and REST APIs.",
      "Practical knowledge of web application security (OWASP Top 10, Cloudflare Turnstile, rate limiting, input validation).",
      "Experience integrating payment gateways or third-party webhooks and debugging production issues.",
      "Clear, decisive communication and ownership mindset.",
    ],
    niceToHave: [
      "Experience with Docker, CI/CD pipelines, and edge-first architectures.",
      "Prior ownership of a live SaaS, edtech, or open-source project.",
    ],
    techStack: ["Next.js", "TypeScript", "PostgreSQL / Supabase", "Cloudflare", "Docker", "Razorpay"],
  },
  {
    id: "project-manager",
    title: "Project Manager",
    department: "Operations & Project Delivery",
    location: "Remote",
    employmentType: "Full-Time",
    experienceLevel: "Fresher – 2 Years",
    compensationRange: "10% of every approved project",
    preferredCertification: "Technical Lead Development Program",
    summary:
      "Lead planning, client coordination, execution tracking, and on-time delivery for both external client projects and internal EduVoxPro company initiatives.",
    missionImpact:
      "Turn ideas and client briefs into clearly scoped, approved, and shipped projects — keeping teams aligned, deadlines met, and quality high.",
    responsibilities: [
      "Manage end-to-end delivery of both outside (client) projects and internal EduVoxPro company projects from kickoff to final approval.",
      "Translate project requirements into clear scopes, milestones, task breakdowns, timelines, and deliverables.",
      "Coordinate across engineering, AI, design, and content teams to remove blockers and keep progress transparent.",
      "Act as the primary point of contact for external clients — running status updates, gathering feedback, and driving sign-off and approval.",
      "Track project budgets, risks, scope changes, and post-delivery documentation to ensure repeat quality.",
    ],
    requirements: [
      "0–2 years of experience (organized freshers with strong project coordination examples welcome) managing software, web, AI, or content projects.",
      "Clear written and verbal communication skills for both internal team collaboration and external client management.",
      "Strong sense of ownership, prioritization, deadline discipline, and structured documentation.",
      "Familiarity with modern project tracking workflows (Notion, Linear, Jira, Trello, or spreadsheets).",
      "Ability to manage multiple concurrent projects across different stakeholders without losing detail.",
    ],
    niceToHave: [
      "Experience handling client-facing proposals, scopes, or approvals.",
      "Basic understanding of web development, AI workflows, or SaaS product delivery cycles.",
    ],
    techStack: ["Notion", "Linear / Jira", "Agile / Scrum", "Client Management", "Roadmapping", "Google Workspace"],
  },
];

export const VALID_CAREER_ROLE_IDS = new Set<string>(CAREER_ROLES.map((r) => r.id));
