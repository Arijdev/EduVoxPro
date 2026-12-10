import type { ModulePracticeExtras } from "./frontendExtras";

export const TECH_LEAD_MODULE_EXTRAS: Record<string, ModulePracticeExtras> = {
  "mod-track-technical-lead-1": {
    resources: [
      {
        title: "Technical Lead Onboarding & Cadence Playbook",
        filename: "tl-module-1-cadence-playbook.md",
        description: "Weekly operating cadence, delegation matrix, and stakeholder translation template.",
        mimeType: "text/markdown",
        content: `# Technical Lead Onboarding Playbook\n- Weekly architecture & PR review blocks\n- Stakeholder translation: Tech Debt -> User Latency / Outage Risk\n- Delegation rule: Assign outcomes, not keystrokes\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 1: Stakeholder Technical Risk Brief",
      instructions:
        "Draft a 5-line risk brief translating a technical bottleneck (e.g. unindexed checkout query) into business impact and a proposed sprint plan.",
      starterCode: `## Risk Brief\n- Problem:\n- Business Impact:\n- Proposed Fix & Effort:\n- Rollback Plan:`,
      checklist: [
        "Avoids low-level jargon when explaining business impact",
        "Quantifies latency/reliability or delivery risk",
        "Defines clear ownership and next step",
      ],
    },
  },
  "mod-track-technical-lead-2": {
    resources: [
      {
        title: "SOLID & Clean Refactoring Checklist",
        filename: "tl-module-2-solid-refactoring.md",
        description: "Code smell catalog, characterization testing steps, and Strategy/Adapter examples.",
        mimeType: "text/markdown",
        content: `# SOLID & Refactoring Guide\n1. Add characterization tests before modifying legacy modules.\n2. Wrap third-party SDKs behind Adapter interfaces.\n3. Replace growing switch/if-else chains with Strategy maps.\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 2: Refactor Conditional Logic to Strategy Map",
      instructions:
        "Refactor a multi-branch if/else pricing calculator into a typed Strategy map obeying Open/Closed and Dependency Inversion.",
      starterCode: `type DiscountStrategy = (amount: number) => number;\nconst strategies: Record<string, DiscountStrategy> = {\n  student: (a) => a * 0.8,\n  standard: (a) => a,\n};`,
      checklist: [
        "Zero switch/if-else chains for strategy selection",
        "Pure, unit-testable discount functions",
        "Handles unknown strategy keys safely",
      ],
    },
  },
  "mod-track-technical-lead-3": {
    resources: [
      {
        title: "Architecture Decision Record (ADR) Template",
        filename: "tl-module-3-adr-template.md",
        description: "Standard ADR Markdown template used by engineering teams to document key decisions.",
        mimeType: "text/markdown",
        content: `# ADR-XXX: [Decision Title]\n- Status: Proposed | Accepted | Superseded\n- Context: What constraints & problem exist?\n- Decision: What are we doing?\n- Alternatives Considered: What else did we evaluate?\n- Consequences: Pros, trade-offs, and migration path.\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 3: Author an Architecture Decision Record",
      instructions:
        "Write an ADR choosing between a Modular Monolith and Microservices for a 6-engineer SaaS team, listing at least 2 alternatives and trade-offs.",
      starterCode: `# ADR-001: Adopt Modular Monolith\n- Status: Accepted\n- Context:\n- Decision:\n- Consequences:`,
      checklist: [
        "Captures business and team-size constraints",
        "Documents rejected alternatives and why",
        "Lists both benefits and operational trade-offs",
      ],
    },
    assignmentPrompt:
      "Assignment (Module 3): Write an Architecture Decision Record (ADR) analyzing an existing system architecture and submit your GitHub Gist/Repo link.",
  },
  "mod-track-technical-lead-4": {
    resources: [
      {
        title: "System Design Interview & HLD Blueprint",
        filename: "tl-module-4-system-design-guide.md",
        description: "Step-by-step HLD/LLD checklist covering URL Shortener, E-commerce, Notifications, and Chat.",
        mimeType: "text/markdown",
        content: `# System Design Checklist\n1. Functional & Non-Functional Requirements (QPS, p99, availability)\n2. High-Level Architecture (CDN, LB, Stateless App, Redis, Queue, DB)\n3. Data Model & Caching Strategy (TTL + jitter)\n4. Bottlenecks, SPOFs, and Fault Tolerance (DLQ, Replicas)\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 4: Design a Scalable Notification or URL Shortener Service",
      instructions:
        "Draft the HLD components, database schema, and queue/caching strategy for a URL Shortener or multi-channel Notification System.",
      starterCode: `// Components: Ingestion API -> Priority Queue -> Worker Pool -> Redis Cache + Postgres`,
      checklist: [
        "Separates high-priority vs bulk queues (or hot-key Redis cache)",
        "Includes retry + Dead Letter Queue handling",
        "Eliminates single points of failure",
      ],
    },
    assignmentPrompt:
      "Assignment (Module 4): Submit your System Design document (URL Shortener, E-commerce, Notification, or Chat) via GitHub/Notion/Docs URL.",
  },
  "mod-track-technical-lead-5": {
    resources: [
      {
        title: "REST API Security & Contract Specification",
        filename: "tl-module-5-api-security-spec.md",
        description: "Checklist for auth, RBAC, rate limiting, timeouts, and webhook verification.",
        mimeType: "text/markdown",
        content: `# REST API Security Checklist\n- Derive userId from verified JWT/session only\n- Enforce resource ownership / enrollment (403 Forbidden)\n- Rate limit public & mutation endpoints (429 + Retry-After)\n- Verify webhooks with crypto.timingSafeEqual\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 5: Design a Versioned REST API Contract",
      instructions:
        "Define request/response JSON schemas and status codes for `/api/v1/projects` including pagination, validation errors (400), auth (401/403), and rate limits (429).",
      starterCode: `// GET /api/v1/projects?cursor=...&limit=20 -> { items: [], nextCursor: string | null }`,
      checklist: [
        "Uses cursor pagination instead of deep OFFSET",
        "Returns uniform `{ error, code }` envelope",
        "Enforces authentication and ownership checks",
      ],
    },
  },
  "mod-track-technical-lead-6": {
    resources: [
      {
        title: "Frontend Architecture & Core Web Vitals Audit",
        filename: "tl-module-6-frontend-arch.md",
        description: "State boundaries, code splitting, accessibility, and mobile overflow checklist.",
        mimeType: "text/markdown",
        content: `# Frontend Architecture Audit\n- Local UI state vs Server data vs Global Auth Context\n- Lazy-load heavy widgets via React.lazy / next/dynamic\n- Use min-w-0 & overflow-x-clip to prevent mobile overflow\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 6: Audit & Fix a Component State Boundary",
      instructions:
        "Identify prop-drilling or unverified localStorage auth bugs in a sample React tree and refactor using Context + server-verified auth.",
      starterCode: `// Separate AuthContext (verified via getUser) from DataContext and local UI state`,
      checklist: [
        "No unverified localStorage trust for auth UI",
        "Heavy components wrapped in Suspense",
        "Accessible buttons and mobile-safe layout",
      ],
    },
  },
  "mod-track-technical-lead-7": {
    resources: [
      {
        title: "PostgreSQL Indexing, RLS & Migration Playbook",
        filename: "tl-module-7-db-architecture.md",
        description: "SQL vs NoSQL guide, N+1 prevention, ACID transactions, and Expand-and-Contract migrations.",
        mimeType: "text/markdown",
        content: `# Database Architecture Playbook\n- Run EXPLAIN ANALYZE before & after adding composite indexes\n- Wrap multi-table state transitions in ACID transactions\n- Route immediate read-after-write queries to Primary DB\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 7: Design a Normalized Schema with Indexes & RLS",
      instructions:
        "Write SQL defining `orders` and `order_items` tables with foreign keys, a composite index, and an RLS policy restricting access to `auth.uid() = user_id`.",
      starterCode: `CREATE INDEX idx_orders_user_created ON public.orders (user_id, created_at DESC);`,
      checklist: [
        "Proper foreign keys and CHECK constraints",
        "Composite index aligned with query filters",
        "Row Level Security enabled and scoped to owner",
      ],
    },
  },
  "mod-track-technical-lead-8": {
    resources: [
      {
        title: "CI/CD & Zero-Downtime Rollback Guide",
        filename: "tl-module-8-cicd-rollbacks.md",
        description: "GitHub Actions CI gates, Canary rollouts, and Expand-and-Contract DB migration steps.",
        mimeType: "text/markdown",
        content: `# CI/CD & Rollback Guide\n- PR Gates: tsc --noEmit, lint, tests, build\n- Canary: 5% traffic -> monitor 5xx & p99 -> 100%\n- Migrations: Always backward-compatible for safe rollback\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 8: Plan an Expand-and-Contract Column Rename",
      instructions:
        "Outline the 3 safe deployment phases to rename a live database column without downtime or breaking rollbacks.",
      starterCode: `// Phase 1: Add new column + dual-write\n// Phase 2: Backfill + switch reads\n// Phase 3: Drop old column`,
      checklist: [
        "Old app version stays compatible during Phase 1 & 2",
        "Backfill runs in batches to avoid table locks",
        "Rollback remains safe until Phase 3",
      ],
    },
  },
  "mod-track-technical-lead-9": {
    resources: [
      {
        title: "Tech Lead Pull Request Review Checklist",
        filename: "tl-module-9-pr-review-checklist.md",
        description: "High-signal review rubric for security, correctness, performance, and tests.",
        mimeType: "text/markdown",
        content: `# PR Review Rubric\n- [Blocker] Auth/AuthZ, validation, race conditions, data loss\n- [Suggestion] Readability, helper extraction\n- [Nit] Naming preferences\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 9: Review a Vulnerable Pull Request",
      instructions:
        "Identify 3 defects in a hypothetical PR (missing auth check, N+1 loop, missing timeout) and write constructive review comments.",
      starterCode: `// [Blocker - Security]: Derive userId from verified JWT instead of req.body.userId.`,
      checklist: [
        "Labels blocking vs non-blocking feedback clearly",
        "Explains impact and provides concrete fix",
        "Keeps tone respectful and collaborative",
      ],
    },
  },
  "mod-track-technical-lead-10": {
    resources: [
      {
        title: "Engineering Leadership & 1:1 Coaching Guide",
        filename: "tl-module-10-leadership-guide.md",
        description: "SBI feedback templates, delegation framework, and technical conflict resolution steps.",
        mimeType: "text/markdown",
        content: `# Leadership Coaching Guide\n- Use Situation-Behavior-Impact (SBI) for feedback\n- Time-box architectural debates with objective criteria\n- Delegate outcomes with clear guardrails\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 10: Draft an SBI Feedback & Tie-Breaker Note",
      instructions:
        "Write an SBI coaching note for a missed edge-case test and a short tie-breaker summary for a library choice.",
      starterCode: `- Situation:\n- Behavior:\n- Impact:\n- Agreed Next Step:`,
      checklist: [
        "Focuses on observable behavior and system impact",
        "Avoids personal blame",
        "Includes clear follow-up action",
      ],
    },
  },
  "mod-track-technical-lead-11": {
    resources: [
      {
        title: "Vertical-Slice Sprint & Risk Planning Template",
        filename: "tl-module-11-sprint-plan.md",
        description: "Milestone breakdown, API contract freeze, and stakeholder risk communication template.",
        mimeType: "text/markdown",
        content: `# Sprint & Risk Template\n- Vertical Slices (end-to-end deliverable increments)\n- Contract Freeze Date\n- Capacity Reserve: 25% for PR reviews, bugs, ops\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 11: Break an Epic into Vertical Slices",
      instructions:
        "Split a 'Course Certificate Verification' epic into 3 vertical slices with clear Definition of Done.",
      starterCode: `Slice 1: Generate & persist certificate on final quiz pass\nSlice 2: Public /certificate/[id] verification view\nSlice 3: Print/PDF + LinkedIn share`,
      checklist: [
        "Each slice delivers testable end-to-end value",
        "Identifies API/DB dependencies upfront",
        "Includes testing and build gates in DoD",
      ],
    },
  },
  "mod-track-technical-lead-12": {
    resources: [
      {
        title: "Build vs Buy & Tech Debt Strategy Matrix",
        filename: "tl-module-12-strategy-matrix.md",
        description: "TCO calculator criteria and deliberate vs reckless tech debt framework.",
        mimeType: "text/markdown",
        content: `# Strategy Matrix\n- Build only core differentiators; adopt managed services for commodity infra\n- Reserve 15–20% capacity for high-interest tech debt\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 12: Evaluate Build vs Buy for Observability",
      instructions:
        "Compare self-hosting Prometheus/Grafana vs a managed observability stack across TCO, SRE hours, and lock-in.",
      starterCode: `| Criterion | Self-Hosted | Managed |\n|---|---|---|\n| Setup Time | ... | ... |`,
      checklist: [
        "Accounts for ongoing SRE maintenance hours",
        "Identifies exit/migration strategy",
        "Aligns with team size and stage",
      ],
    },
  },
  "mod-track-technical-lead-13": {
    resources: [
      {
        title: "Blameless Incident RCA & Runbook Template",
        filename: "tl-module-13-incident-rca.md",
        description: "Incident command checklist, 5 Whys RCA template, and production triage guide.",
        mimeType: "text/markdown",
        content: `# Blameless RCA Template\n- Severity & User Impact\n- Timeline (Detect -> Mitigate -> Resolve)\n- 5 Whys Root Cause\n- Tracked Prevention Action Items\n`,
      },
    ],
    codingExercise: {
      title: "Practical Exercise 13: Solve a Production Connection-Pool Outage",
      instructions:
        "Outline immediate mitigation steps and permanent architectural fixes for a serverless PostgreSQL connection exhaustion incident.",
      starterCode: `// Immediate: Rollback or throttle traffic\n// Permanent: Route via PgBouncer + add timeouts + alert on pool saturation`,
      checklist: [
        "Prioritizes rapid mitigation before deep debugging",
        "Fixes root cause with pooling and timeouts",
        "Captures systemic action items without blame",
      ],
    },
    assignmentPrompt:
      "Assignment (Module 13): Submit a Blameless Postmortem (RCA) for one of the 5 production case studies via GitHub/Docs URL.",
  },
  "mod-track-technical-lead-14": {
    resources: [
      {
        title: "Technical Lead Capstone 14-Point Rubric & Interview Pack",
        filename: "tl-module-14-capstone-rubric.md",
        description: "Complete 14-deliverable Capstone specification and STAR/System Design interview prep.",
        mimeType: "text/markdown",
        content: `# Technical Lead Capstone Rubric\n1. Requirements & SLOs\n2. HLD/LLD Diagrams\n3. DB Schema, Indexes & RLS\n4. API Contracts & Security\n5. Testing, CI/CD, Canary & Rollback\n6. ADRs & Incident Runbook\n`,
      },
    ],
    codingExercise: {
      title: "Capstone Challenge: Complete Technical Lead Architecture Package",
      instructions:
        "Assemble your 14-point Technical Lead Capstone repository (Architecture doc, DB SQL, API spec, ADRs, CI/CD & RCA runbook) and submit it below.",
      starterCode: `// Submit your Capstone repository or architecture doc URL below, then complete the Final Assessment!`,
      checklist: [
        "Includes HLD, DB schema with indexes/RLS, and API contracts",
        "Includes security, testing, and rollback plans",
        "Includes at least 2 Architecture Decision Records (ADRs)",
      ],
    },
    assignmentPrompt:
      "Final Capstone Submission: Submit the GitHub repository or architecture document URL for your 14-point Technical Lead Capstone Project.",
  },
};
